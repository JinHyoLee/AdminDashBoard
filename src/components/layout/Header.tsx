import { useEffect, useRef, useState } from 'react';
import { useSettingsStore } from '../../stores/settingsStore';
import { useOrderStore } from '../../stores/orderStore';
import { useUserStore } from '../../stores/userStore';
import { useProductStore } from '../../stores/productStore';
import { toDateStr } from '../../utils/stats';
import NotificationPanel, { type AlertGroup } from './NotificationPanel';

const LOW_STOCK = 5; // 재고가 이 수 이하면 '재고 부족' 알림

export default function Header() {
  const { profile, company, notifications, theme, toggleTheme } = useSettingsStore();
  const orders = useOrderStore((s) => s.orders);
  const users = useUserStore((s) => s.users);
  const products = useProductStore((s) => s.products);
  const [open, setOpen] = useState(false);
  const bellRef = useRef<HTMLDivElement>(null);

  // 알림 창이 열려 있을 때: 창 바깥 클릭이나 ESC로 닫기
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!bellRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onClick);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // 알림 설정에서 켜 둔 종류만 모음
  const today = toDateStr(new Date());
  const groups: AlertGroup[] = [];
  if (notifications.newOrder) {
    groups.push({
      key: 'newOrder',
      title: '처리 대기 주문',
      unit: '건',
      page: 'orders',
      linkLabel: '주문 보기',
      items: orders
        .filter((o) => o.status === 'pending')
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)) // 최근 주문부터
        .map((o) => ({ id: o.id, main: `${o.id} · ${o.customerName}`, sub: o.createdAt.slice(5) })),
    });
  }
  if (notifications.newUser) {
    groups.push({
      key: 'newUser',
      title: '오늘 가입',
      unit: '명',
      page: 'users',
      linkLabel: '사용자 보기',
      items: users
        .filter((u) => u.joinedAt === today)
        .map((u) => ({ id: u.id, main: u.name, sub: u.email })),
    });
  }
  if (notifications.lowStock) {
    groups.push({
      key: 'lowStock',
      title: '재고 부족',
      unit: '개',
      page: 'products',
      linkLabel: '상품 보기',
      items: products
        .filter((p) => p.stock <= LOW_STOCK)
        .sort((a, b) => a.stock - b.stock) // 재고 적은 순
        .map((p) => ({ id: p.id, main: p.name, sub: p.stock === 0 ? '품절' : `재고 ${p.stock}` })),
    });
  }
  const alertCount = groups.reduce((sum, g) => sum + g.items.length, 0);

  return (
    <header className="header">
      <span className="logo">
        {company.logo && <img className="logo-img" src={company.logo} alt="" />}
        {company.name}
      </span>
      <div className="header-right">
        <button
          className="icon-btn theme-btn"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환'}
          title={theme === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환'}
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
        <div className="bell-wrap" ref={bellRef}>
          <button
            className={`icon-btn bell ${open ? 'active' : ''}`}
            aria-label={`알림 ${alertCount}건`}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            🔔
            {alertCount > 0 && <span className="bell-count">{alertCount}</span>}
          </button>
          {open && <NotificationPanel groups={groups} onClose={() => setOpen(false)} />}
        </div>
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
