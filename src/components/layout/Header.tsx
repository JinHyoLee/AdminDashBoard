import { useSettingsStore } from '../../stores/settingsStore';
import { useOrderStore } from '../../stores/orderStore';
import { useUserStore } from '../../stores/userStore';
import { useProductStore } from '../../stores/productStore';
import { toDateStr } from '../../utils/stats';

const LOW_STOCK = 5; // 재고가 이 수 이하면 '재고 부족' 알림

export default function Header() {
  const { profile, company, notifications } = useSettingsStore();
  const orders = useOrderStore((s) => s.orders);
  const users = useUserStore((s) => s.users);
  const products = useProductStore((s) => s.products);

  // 알림 설정에서 켜 둔 항목만 셈
  const today = toDateStr(new Date());
  const alerts = [
    notifications.newOrder && { label: '처리 대기 주문', count: orders.filter((o) => o.status === 'pending').length },
    notifications.newUser && { label: '오늘 가입', count: users.filter((u) => u.joinedAt === today).length },
    notifications.lowStock && { label: '재고 부족', count: products.filter((p) => p.stock <= LOW_STOCK).length },
  ].filter((a): a is { label: string; count: number } => Boolean(a));
  const alertCount = alerts.reduce((sum, a) => sum + a.count, 0);
  const alertText = alerts.length ? alerts.map((a) => `${a.label} ${a.count}`).join(', ') : '켜 둔 알림이 없어요';

  return (
    <header className="header">
      <span className="logo">
        {company.logo && <img className="logo-img" src={company.logo} alt="" />}
        {company.name}
      </span>
      <div className="header-right">
        <button className="icon-btn bell" aria-label={`알림: ${alertText}`} title={alertText}>
          🔔
          {alertCount > 0 && <span className="bell-count">{alertCount}</span>}
        </button>
        <span className="profile">
          {profile.photo ? (
            <img className="avatar" src={profile.photo} alt="" />
          ) : (
            <span className="avatar avatar-empty">{profile.name.slice(0, 1)}</span>
          )}
          {profile.name}
        </span>
      </div>
    </header>
  );
}
