import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useChartTheme } from './chartTheme';

interface Props {
  data: { label: string; newUsers: number; totalUsers: number }[];
  /** 'new' = 월별 신규 가입자, 'total' = 누적 사용자 */
  mode: 'new' | 'total';
  height?: number;
}

/** 사용자 증가 선 차트 */
export default function UserGrowthChart({ data, mode, height = 260 }: Props) {
  const t = useChartTheme();
  const key = mode === 'new' ? 'newUsers' : 'totalUsers';
  const name = mode === 'new' ? '신규 가입자' : '누적 사용자';

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={t.grid} />
        <XAxis dataKey="label" tick={{ fill: t.tick, fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis
          allowDecimals={false}
          tick={{ fill: t.tick, fontSize: 12 }}
          axisLine={false}
          tickLine={false}
          width={36}
        />
        <Tooltip
          formatter={(value) => [`${value}명`, name]}
          contentStyle={t.tooltip.contentStyle}
          labelStyle={t.tooltip.labelStyle}
          itemStyle={{ color: t.green }}
        />
        <Line
          type="monotone"
          dataKey={key}
          name={name}
          stroke={t.green}
          strokeWidth={2}
          dot={{ r: 3, fill: t.green }}
          activeDot={{ r: 5 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
