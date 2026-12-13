import { useNavStore, type PageKey } from '../../stores/navStore';

/** 알림 종류 하나 (예: 처리 대기 주문 3건) */
export interface AlertGroup {
  key: string;
  title: string; // '처리 대기 주문'
  unit: string; // '건', '명', '개'
  items: { id: string; main: string; sub: string }[];
  page: PageKey; // '보기 →'를 누르면 이동할 메뉴
  linkLabel: string; // '주문 보기'
}

interface Props {
  groups: AlertGroup[]; // 알림 설정에서 켜 둔 종류만 들어옴
  onClose: () => void;
}

const MAX_ITEMS = 3; // 종류마다 보여줄 최대 개수

/** 헤더의 🔔를 누르면 아래로 열리는 알림 창 */
export default function NotificationPanel({ groups, onClose }: Props) {
  const setPage = useNavStore((s) => s.setPage);
  const total = groups.reduce((sum, g) => sum + g.items.length, 0);

  // 메뉴로 이동하면서 창을 닫음
  const go = (page: PageKey) => {
    setPage(page);
    onClose();
  };

  return (
    <div className="noti-panel" role="dialog" aria-label="알림">
      <div className="noti-header">
        <h2>알림</h2>
        {total > 0 && <span className="muted">총 {total}건</span>}
      </div>

      {groups.length === 0 ? (
        <p className="noti-empty">켜 둔 알림이 없어요.</p>
      ) : (
        groups.map((g) => (
          <section key={g.key} className="noti-group">
            <p className="noti-title">
              {g.title} <strong>{g.items.length}{g.unit}</strong>
            </p>

            {g.items.length === 0 ? (
              <p className="noti-none">해당 없음</p>
            ) : (
              <>
                <ul className="noti-list">
                  {g.items.slice(0, MAX_ITEMS).map((item) => (
                    <li key={item.id}>
                      <span>{item.main}</span>
                      <span className="muted">{item.sub}</span>
                    </li>
                  ))}
                </ul>
                <div className="noti-footer">
                  {g.items.length > MAX_ITEMS && (
                    <span className="muted">외 {g.items.length - MAX_ITEMS}{g.unit}</span>
                  )}
                  <button className="noti-link" onClick={() => go(g.page)}>
                    {g.linkLabel} →
                  </button>
                </div>
              </>
            )}
          </section>
        ))
      )}

      <button className="noti-settings" onClick={() => go('settings')}>
        알림 설정 ⚙
      </button>
    </div>
  );
}
