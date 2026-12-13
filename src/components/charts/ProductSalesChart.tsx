import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useChartTheme } from './chartTheme';

interface Props {
  data: { name: string; quantity: number }[];
}

/** 상품별 판매량 가로 막대 차트 (많이 팔린 순) */
export default function ProductSalesChart({ data }: Props) {
  const t = useChartTheme();
  // 상품 수에 맞춰 높이를 정함 (막대 하나당 32px)
  const height = Math.max(160, data.length * 32 + 40);

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid horizontal={false} stroke={t.grid} />
        <XAxis
          type="number"
          allowDecimals={false}
          tick={{ fill: t.tick, fontSize: 12 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          type="category"
          dataKey="name"
          width={120}
          tick={{ fill: t.tickStrong, fontSize: 12 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          formatter={(value) => [`${value}개`, '판매량']}
          cursor={{ fill: t.cursor }}
          contentStyle={t.tooltip.contentStyle}
          labelStyle={t.tooltip.labelStyle}
          itemStyle={{ color: t.purple }}
        />
        <Bar dataKey="quantity" fill={t.purple} radius={[0, 4, 4, 0]} maxBarSize={18} />
      </BarChart>
    </ResponsiveContainer>
  );
}
