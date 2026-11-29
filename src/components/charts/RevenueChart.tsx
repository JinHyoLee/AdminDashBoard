import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { won } from '../../utils/format';

interface Props {
  data: { label: string; revenue: number }[];
  height?: number;
}

/** 210000 → '21만' (세로축 눈금용) */
const toMan = (v: number) => (v === 0 ? '0' : `${Math.round(v / 10000)}만`);

/** 월별 매출 막대 차트 (Dashboard, Statistics에서 함께 사용) */
export default function RevenueChart({ data, height = 260 }: Props) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="#2a2a32" />
        <XAxis dataKey="label" tick={{ fill: '#8b8b96', fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis
          tickFormatter={toMan}
          tick={{ fill: '#8b8b96', fontSize: 12 }}
          axisLine={false}
          tickLine={false}
          width={48}
        />
        <Tooltip
          formatter={(value) => [won(Number(value)), '매출']}
          cursor={{ fill: 'rgba(255, 255, 255, 0.04)' }}
          contentStyle={{ background: '#1c1c22', border: '1px solid #2a2a32', borderRadius: 8 }}
          labelStyle={{ color: '#f1f1f4' }}
          itemStyle={{ color: '#4c8dff' }}
        />
        <Bar dataKey="revenue" fill="#4c8dff" radius={[4, 4, 0, 0]} maxBarSize={36} />
      </BarChart>
    </ResponsiveContainer>
  );
}
