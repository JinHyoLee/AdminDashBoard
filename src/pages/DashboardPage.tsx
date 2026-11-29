import PageHeader from '../components/common/PageHeader';
import RevenueChart from '../components/charts/RevenueChart';
import { useUserStore } from '../stores/userStore';
import { useProductStore } from '../stores/productStore';
import { useOrderStore } from '../stores/orderStore';
import { useNavStore } from '../stores/navStore';
import { isSoldOut } from '../types/product';
import { STATUS_LABEL, orderTotal } from '../types/order';
import { monthlyRevenue, totalRevenue } from '../utils/stats';
import { won } from '../utils/format';

/** 전체 현황: 다른 메뉴의 데이터를 집계만 해서 보여줌 (여기서 데이터를 바꾸지 않음) */
export default function DashboardPage() {
  const users = useUserStore((s) => s.users);
  const products = useProductStore((s) => s.products);
  const orders = useOrderStore((s) => s.orders);
  const setPage = useNavStore((s) => s.setPage);

  const stats = [
    {
      label: 'Users',
      value: users.length.toLocaleString('ko-KR'),
      sub: `활성 ${users.filter((u) => u.status === 'active').length}명`,
    },
    {
      label: 'Products',
      value: products.length.toLocaleString('ko-KR'),
      sub: `품절 ${products.filter(isSoldOut).length}개`,
    },
    {
      label: 'Orders',
      value: orders.length.toLocaleString('ko-KR'),
      sub: `처리 대기 ${orders.filter((o) => o.status === 'pending').length}건`,
    },
    {
      label: 'Revenue',
      value: won(totalRevenue(orders)),
      sub: '결제 이후 주문 기준',
    },
  ];

  // 최근 주문 5건 (주문일 → 주문번호 순으로 최신부터)
  const recent = [...orders]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id))
    .slice(0, 5);

  const year = new Date().getFullYear();

  return (
    <section>
      <PageHeader title="Dashboard" />

      <div className="stat-grid">
        {stats.map((s) => (
          <div key={s.label} className="stat-card">
            <p className="stat-label">{s.label}</p>
            <p className="stat-value">{s.value}</p>
            <p className="stat-sub">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header">
          <h2>월별 매출 ({year}년)</h2>
        </div>
        <RevenueChart data={monthlyRevenue(orders)} />
      </div>

      <div className="card">
        <div className="card-header">
          <h2>최근 주문</h2>
          <button className="btn-sm" onClick={() => setPage('orders')}>
            전체 보기 →
          </button>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>주문번호</th>
              <th>고객명</th>
              <th>주문일</th>
              <th className="num">결제금액</th>
              <th>상태</th>
            </tr>
          </thead>
          <tbody>
            {recent.map((o) => (
              <tr key={o.id}>
                <td>{o.id}</td>
                <td>{o.customerName}</td>
                <td className="muted-cell">{o.createdAt}</td>
                <td className="num">{won(orderTotal(o))}</td>
                <td>
                  <span className={`badge status-${o.status}`}>{STATUS_LABEL[o.status]}</span>
                </td>
              </tr>
            ))}
            {recent.length === 0 && (
              <tr>
                <td colSpan={5} className="empty">아직 주문이 없어요.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
