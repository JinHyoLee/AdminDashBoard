import { useSettingsStore } from '../../stores/settingsStore';

/**
 * 차트 색. Recharts는 색을 CSS가 아니라 값으로 받기 때문에
 * 현재 테마에 맞는 색을 골라서 넘겨줌.
 */
export function useChartTheme() {
  const light = useSettingsStore((s) => s.theme) === 'light';

  return {
    grid: light ? '#e5e7eb' : '#2a2a32',
    tick: light ? '#6b7280' : '#8b8b96', // 축 숫자
    tickStrong: light ? '#374151' : '#c8c8d0', // 상품명처럼 읽어야 하는 축 글자
    cursor: light ? 'rgba(0, 0, 0, 0.04)' : 'rgba(255, 255, 255, 0.04)',
    tooltip: {
      contentStyle: {
        background: light ? '#ffffff' : '#1c1c22',
        border: `1px solid ${light ? '#dfe2e8' : '#2a2a32'}`,
        borderRadius: 8,
      },
      labelStyle: { color: light ? '#1b1d22' : '#f1f1f4' },
    },
    // 데이터 색
    blue: light ? '#2f6fe0' : '#4c8dff',
    green: light ? '#1f9d55' : '#4cd471',
    purple: light ? '#7c4dce' : '#b794ff',
    yellow: light ? '#d69e2e' : '#ffc53d',
    red: light ? '#d64545' : '#ff7b7b',
    gray: light ? '#9ca3af' : '#6b6b76',
  };
}
