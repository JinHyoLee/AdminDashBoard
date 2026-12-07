import { orderTotal, type Order } from '../types/order';
import type { Product } from '../types/product';
import type { User } from '../types/user';

/* ---------- 기본 ---------- */

/** 매출에 포함되는 주문: 결제 이후 단계(결제·배송·완료). '대기'는 아직 결제 전이라 제외 */
export const isRevenueOrder = (order: Order) => order.status !== 'pending';

/** 총매출 */
export const totalRevenue = (orders: Order[]) =>
  orders.filter(isRevenueOrder).reduce((sum, o) => sum + orderTotal(o), 0);

/** Date → 'YYYY-MM-DD' (로컬 시간 기준) */
export function toDateStr(d: Date) {
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

/* ---------- 기간 ---------- */

export type Period = '7d' | '30d' | '3m' | 'year';

export const PERIOD_LABEL: Record<Period, string> = {
  '7d': '7일',
  '30d': '30일',
  '3m': '3개월',
  year: '올해',
};

/** 시작일~종료일 (둘 다 포함, 'YYYY-MM-DD') */
export interface DateRange {
  start: string;
  end: string;
}

/** 선택한 기간을 날짜 범위로 바꿈. 종료일은 항상 오늘 */
export function periodRange(period: Period, today = new Date()): DateRange {
  const start = new Date(today);
  if (period === '7d') start.setDate(start.getDate() - 6); // 오늘 포함 7일
  if (period === '30d') start.setDate(start.getDate() - 29); // 오늘 포함 30일
  if (period === '3m') start.setMonth(start.getMonth() - 3);
  if (period === 'year') start.setMonth(0, 1); // 올해 1월 1일
  return { start: toDateStr(start), end: toDateStr(today) };
}

/** 날짜가 범위 안에 있는지 ('YYYY-MM-DD'는 글자 비교만으로 날짜 순서 비교가 됨) */
export const inRange = (date: string, range: DateRange) => date >= range.start && date <= range.end;

/**
 * 범위에 걸치는 달 목록. 예: 8/29 ~ 11/29 → 8월, 9월, 10월, 11월
 * key는 'YYYY-MM', label은 화면 표시용 (해가 바뀌는 범위면 '25년 12월'처럼 연도를 붙임)
 */
function monthBuckets(range: DateRange) {
  const [sy, sm] = range.start.split('-').map(Number);
  const [ey, em] = range.end.split('-').map(Number);
  const showYear = sy !== ey;
  const buckets: { key: string; label: string }[] = [];

  let y = sy;
  let m = sm;
  while (y < ey || (y === ey && m <= em)) {
    buckets.push({
      key: `${y}-${String(m).padStart(2, '0')}`,
      label: showYear ? `${y % 100}년 ${m}월` : `${m}월`,
    });
    // 다음 달로 (12월 다음은 다음 해 1월)
    m++;
    if (m > 12) {
      m = 1;
      y++;
    }
  }
  return buckets;
}

/** 범위 안의 날짜 목록. key는 'YYYY-MM-DD', label은 '11/29' */
function dayBuckets(range: DateRange) {
  const buckets: { key: string; label: string }[] = [];
  const d = new Date(`${range.start}T00:00:00`); // 로컬 시간 자정
  while (toDateStr(d) <= range.end) {
    buckets.push({ key: toDateStr(d), label: `${d.getMonth() + 1}/${d.getDate()}` });
    d.setDate(d.getDate() + 1);
  }
  return buckets;
}

/** 집계 단위: 7일·30일은 일별, 3개월·올해는 월별 */
export type Unit = 'day' | 'month';
export const unitOf = (period: Period): Unit => (period === '7d' || period === '30d' ? 'day' : 'month');

/** 단위에 맞는 구간 목록. 주문일·가입일이 key로 시작하면 그 구간에 속함 */
const bucketsOf = (range: DateRange, unit: Unit) =>
  unit === 'day' ? dayBuckets(range) : monthBuckets(range);

/* ---------- 집계 ---------- */

/** 기간 안의 구간별 매출. 예: [{ label: '9월', revenue: 178000 }, ...] */
export function revenueSeries(orders: Order[], range: DateRange, unit: Unit = 'month') {
  const buckets = bucketsOf(range, unit).map((b) => ({ ...b, revenue: 0 }));
  for (const o of orders) {
    if (!isRevenueOrder(o) || !inRange(o.createdAt, range)) continue;
    const bucket = buckets.find((b) => o.createdAt.startsWith(b.key));
    if (bucket) bucket.revenue += orderTotal(o);
  }
  return buckets.map(({ label, revenue }) => ({ label, revenue }));
}

/**
 * 기간 안의 구간별 사용자 수.
 * - newUsers: 그 구간에 가입한 사용자 수
 * - totalUsers: 그 구간 끝까지 누적 사용자 수 (기간 이전 가입자도 포함)
 */
export function signupSeries(users: User[], range: DateRange, unit: Unit = 'month') {
  let total = users.filter((u) => u.joinedAt < range.start).length; // 기간 시작 전 가입자
  return bucketsOf(range, unit).map((b) => {
    const newUsers = users.filter((u) => inRange(u.joinedAt, range) && u.joinedAt.startsWith(b.key)).length;
    total += newUsers;
    return { label: b.label, newUsers, totalUsers: total };
  });
}

/**
 * 상품별 판매 수량 상위 N개 (결제 이후 주문만).
 * 상품명은 주문에 복사된 이름을 사용하므로 삭제된 상품도 그대로 집계됨.
 */
export function productSales(orders: Order[], range: DateRange, limit = 10) {
  const map = new Map<string, { name: string; quantity: number }>();
  for (const o of orders) {
    if (!isRevenueOrder(o) || !inRange(o.createdAt, range)) continue;
    for (const item of o.items) {
      const row = map.get(item.productId) ?? { name: item.productName, quantity: 0 };
      row.quantity += item.quantity;
      map.set(item.productId, row);
    }
  }
  return [...map.values()].sort((a, b) => b.quantity - a.quantity).slice(0, limit);
}

/**
 * 카테고리별 매출 (결제 이후 주문만).
 * 주문에는 카테고리가 없어서 상품 목록에서 찾아옴. 삭제된 상품은 '기타'로 묶음.
 */
export function categoryRevenue(orders: Order[], products: Product[], range: DateRange) {
  const map = new Map<string, number>();
  for (const o of orders) {
    if (!isRevenueOrder(o) || !inRange(o.createdAt, range)) continue;
    for (const item of o.items) {
      const category = products.find((p) => p.id === item.productId)?.category ?? '기타';
      map.set(category, (map.get(category) ?? 0) + item.price * item.quantity);
    }
  }
  return [...map.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

/** Dashboard용: 올해 1월부터 이번 달까지 월별 매출 */
export const monthlyRevenue = (orders: Order[], today = new Date()) =>
  revenueSeries(orders, periodRange('year', today), 'month');
