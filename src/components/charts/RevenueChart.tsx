import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { won } from '../../utils/format';
import { useChartTheme } from './chartTheme';

interface Props {
  data: { label: string; revenue: number }[];
  height?: number;
}

/** 210000 → '21만' (세로축 눈금용) */
const toMan = (v: number) => (v === 0 ? '0' : `${Math.round(v / 10000)}만`);

/** 월별 매출 막대 차트 (Dashboard, Statistics에서 함께 사용) */
export default function RevenueChart({ data, height = 260 }: Props) {
  const t = useChartTheme();
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={t.grid} />
        <XAxis dataKey="label" tick={{ fill: t.tick, fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis
          tickFormatter={toMan}
          tick={{ fill: t.tick, fontSize: 12 }}
          axisLine={false}
          tickLine={false}
          width={48}
        />
        <Tooltip
          formatter={(value) => [won(Number(value)), '매출']}
          cursor={{ fill: t.cursor }}
          contentStyle={t.tooltip.contentStyle}
          labelStyle={t.tooltip.labelStyle}
          itemStyle={{ color: t.blue }}
        />
        <Bar dataKey="revenue" fill={t.blue} radius={[4, 4, 0, 0]} maxBarSize={36} />
      </BarChart>
    </ResponsiveContainer>
  );
}
