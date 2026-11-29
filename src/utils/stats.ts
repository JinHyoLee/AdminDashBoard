import { orderTotal, type Order } from '../types/order';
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

/* ---------- 집계 ---------- */

/** 기간 안의 월별 매출. 예: [{ label: '9월', revenue: 178000 }, ...] */
export function revenueByMonth(orders: Order[], range: DateRange) {
  const buckets = monthBuckets(range).map((b) => ({ ...b, revenue: 0 }));
  for (const o of orders) {
    if (!isRevenueOrder(o) || !inRange(o.createdAt, range)) continue;
    const bucket = buckets.find((b) => o.createdAt.startsWith(b.key));
    if (bucket) bucket.revenue += orderTotal(o);
  }
  return buckets.map(({ label, revenue }) => ({ label, revenue }));
}

/**
 * 기간 안의 월별 사용자 수.
 * - newUsers: 그 달에 가입한 사용자 수
 * - totalUsers: 그 달 말까지 누적 사용자 수 (기간 이전 가입자도 포함)
 */
export function signupsByMonth(users: User[], range: DateRange) {
  let total = users.filter((u) => u.joinedAt < range.start).length; // 기간 시작 전 가입자
  return monthBuckets(range).map((b) => {
    const newUsers = users.filter((u) => inRange(u.joinedAt, range) && u.joinedAt.startsWith(b.key)).length;
    total += newUsers;
    return { label: b.label, newUsers, totalUsers: total };
  });
}

/** Dashboard용: 올해 1월부터 이번 달까지 월별 매출 */
export const monthlyRevenue = (orders: Order[], today = new Date()) =>
  revenueByMonth(orders, periodRange('year', today));
