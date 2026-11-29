import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

interface Props {
  data: { label: string; newUsers: number; totalUsers: number }[];
  /** 'new' = 월별 신규 가입자, 'total' = 누적 사용자 */
  mode: 'new' | 'total';
  height?: number;
}

/** 사용자 증가 선 차트 */
export default function UserGrowthChart({ data, mode, height = 260 }: Props) {
  const key = mode === 'new' ? 'newUsers' : 'totalUsers';
  const name = mode === 'new' ? '신규 가입자' : '누적 사용자';

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="#2a2a32" />
        <XAxis dataKey="label" tick={{ fill: '#8b8b96', fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis
          allowDecimals={false}
          tick={{ fill: '#8b8b96', fontSize: 12 }}
          axisLine={false}
          tickLine={false}
          width={36}
        />
        <Tooltip
          formatter={(value) => [`${value}명`, name]}
          contentStyle={{ background: '#1c1c22', border: '1px solid #2a2a32', borderRadius: 8 }}
          labelStyle={{ color: '#f1f1f4' }}
          itemStyle={{ color: '#4cd471' }}
        />
        <Line
          type="monotone"
          dataKey={key}
          name={name}
          stroke="#4cd471"
          strokeWidth={2}
          dot={{ r: 3, fill: '#4cd471' }}
          activeDot={{ r: 5 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
