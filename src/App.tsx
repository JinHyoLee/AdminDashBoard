import { useEffect, type ComponentType } from 'react';
import Header from './components/layout/Header';
import Sidebar from './components/layout/Sidebar';
import { useNavStore, type PageKey } from './stores/navStore';
import { useSettingsStore } from './stores/settingsStore';
import DashboardPage from './pages/DashboardPage';
import UsersPage from './pages/UsersPage';
import ProductsPage from './pages/ProductsPage';
import OrdersPage from './pages/OrdersPage';
import StatisticsPage from './pages/StatisticsPage';
import SettingsPage from './pages/SettingsPage';

const PAGES: Record<PageKey, ComponentType> = {
  dashboard: DashboardPage,
  users: UsersPage,
  products: ProductsPage,
  orders: OrdersPage,
  statistics: StatisticsPage,
  settings: SettingsPage,
};

export default function App() {
  const current = useNavStore((s) => s.current);
  const Page = PAGES[current];
  const theme = useSettingsStore((s) => s.theme);

  // <html data-theme="light">로 바꾸면 index.css의 라이트 색 변수가 적용됨
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <div className="app">
      <Header />
      <div className="app-body">
        <Sidebar />
        <main className="content">
          <Page />
        </main>
      </div>
    </div>
  );
}
