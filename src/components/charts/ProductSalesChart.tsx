import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

interface Props {
  data: { name: string; quantity: number }[];
}

/** 상품별 판매량 가로 막대 차트 (많이 팔린 순) */
export default function ProductSalesChart({ data }: Props) {
  // 상품 수에 맞춰 높이를 정함 (막대 하나당 32px)
  const height = Math.max(160, data.length * 32 + 40);

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid horizontal={false} stroke="#2a2a32" />
        <XAxis
          type="number"
          allowDecimals={false}
          tick={{ fill: '#8b8b96', fontSize: 12 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          type="category"
          dataKey="name"
          width={120}
          tick={{ fill: '#c8c8d0', fontSize: 12 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          formatter={(value) => [`${value}개`, '판매량']}
          cursor={{ fill: 'rgba(255, 255, 255, 0.04)' }}
          contentStyle={{ background: '#1c1c22', border: '1px solid #2a2a32', borderRadius: 8 }}
          labelStyle={{ color: '#f1f1f4' }}
          itemStyle={{ color: '#b794ff' }}
        />
        <Bar dataKey="quantity" fill="#b794ff" radius={[0, 4, 4, 0]} maxBarSize={18} />
      </BarChart>
    </ResponsiveContainer>
  );
}
