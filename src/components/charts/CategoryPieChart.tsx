import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { won } from '../../utils/format';

interface Props {
  data: { name: string; value: number }[];
}

// 카테고리 순서대로 돌려 쓰는 색 ('기타'는 회색)
const COLORS = ['#4c8dff', '#4cd471', '#ffc53d', '#b794ff', '#ff7b7b'];
const colorOf = (name: string, i: number) => (name === '기타' ? '#6b6b76' : COLORS[i % COLORS.length]);

/** 카테고리별 매출 비율 도넛 차트 + 오른쪽 범례(비율·금액) */
export default function CategoryPieChart({ data }: Props) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const percent = (v: number) => `${((v / total) * 100).toFixed(1)}%`;

  return (
    <div className="pie-wrap">
      <div className="pie-chart">
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={55}
              outerRadius={85}
              paddingAngle={2}
              stroke="none"
            >
              {data.map((d, i) => (
                <Cell key={d.name} fill={colorOf(d.name, i)} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value, name) => [`${won(Number(value))} (${percent(Number(value))})`, name]}
              contentStyle={{ background: '#1c1c22', border: '1px solid #2a2a32', borderRadius: 8 }}
              itemStyle={{ color: '#f1f1f4' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <ul className="pie-legend">
        {data.map((d, i) => (
          <li key={d.name}>
            <span className="legend-dot" style={{ background: colorOf(d.name, i) }} />
            <span className="legend-name">{d.name}</span>
            <span className="legend-percent">{percent(d.value)}</span>
            <span className="legend-value">{won(d.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
