import { useState } from 'react';
import PageHeader from '../components/common/PageHeader';
import Placeholder from '../components/common/Placeholder';
import RevenueChart from '../components/charts/RevenueChart';
import UserGrowthChart from '../components/charts/UserGrowthChart';
import { useUserStore } from '../stores/userStore';
import { useOrderStore } from '../stores/orderStore';
import {
  PERIOD_LABEL,
  inRange,
  periodRange,
  revenueByMonth,
  signupsByMonth,
  totalRevenue,
  type Period,
} from '../utils/stats';
import { won } from '../utils/format';

const PERIODS = Object.keys(PERIOD_LABEL) as Period[];

/** 통계 분석: 선택한 기간에 맞춰 모든 숫자와 차트가 함께 바뀜 */
export default function StatisticsPage() {
  const users = useUserStore((s) => s.users);
  const orders = useOrderStore((s) => s.orders);

  const [period, setPeriod] = useState<Period>('year');
  const [userMode, setUserMode] = useState<'new' | 'total'>('new');

  const range = periodRange(period);
  const ordersInRange = orders.filter((o) => inRange(o.createdAt, range));
  const newUsers = users.filter((u) => inRange(u.joinedAt, range)).length;

  const summary = [
    { label: '매출', value: won(totalRevenue(ordersInRange)), sub: '결제 이후 주문 기준' },
    { label: '주문 수', value: `${ordersInRange.length}건`, sub: '대기 주문 포함' },
    { label: '신규 가입자', value: `${newUsers}명`, sub: '가입일 기준' },
  ];

  return (
    <section>
      <PageHeader
        title="Statistics"
        actions={
          <div className="tabs compact">
            {PERIODS.map((p) => (
              <button
                key={p}
                className={`tab ${period === p ? 'active' : ''}`}
                onClick={() => setPeriod(p)}
              >
                {PERIOD_LABEL[p]}
              </button>
            ))}
          </div>
        }
      />

      <p className="muted period-range">
        {range.start} ~ {range.end}
      </p>

      <div className="stat-grid stat-grid-3">
        {summary.map((s) => (
          <div key={s.label} className="stat-card">
            <p className="stat-label">{s.label}</p>
            <p className="stat-value">{s.value}</p>
            <p className="stat-sub">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="chart-grid">
        <div className="card">
          <div className="card-header">
            <h2>월별 매출</h2>
          </div>
          <RevenueChart data={revenueByMonth(orders, range)} height={240} />
        </div>

        <div className="card">
          <div className="card-header">
            <h2>사용자 증가</h2>
            <div className="tabs compact">
              <button
                className={`tab ${userMode === 'new' ? 'active' : ''}`}
                onClick={() => setUserMode('new')}
              >
                신규
              </button>
              <button
                className={`tab ${userMode === 'total' ? 'active' : ''}`}
                onClick={() => setUserMode('total')}
              >
                누적
              </button>
            </div>
          </div>
          <UserGrowthChart data={signupsByMonth(users, range)} mode={userMode} height={240} />
        </div>

        {/* 5단계 후반부에서 구현 */}
        <Placeholder label="상품별 판매량" height={300} />
        <Placeholder label="카테고리별 매출 비율" height={300} />
      </div>
    </section>
  );
}
