import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { EMOTION_VISUALS } from '../../lib/emotionMapping';
import { EMOTION_LABELS, type EmotionLabel } from '../../types/emotion';

export function ExpressionDistribution({
  byLabel,
}: {
  byLabel: Record<EmotionLabel, number>;
}) {
  const data = EMOTION_LABELS.map((label) => ({
    label,
    emoji: EMOTION_VISUALS[label].emoji,
    count: byLabel[label],
    color: EMOTION_VISUALS[label].color,
  }))
    .filter((d) => d.count > 0)
    .sort((a, b) => b.count - a.count);

  if (data.length === 0) {
    return <EmptyHint text="No confident predictions recorded yet." />;
  }

  return (
    <ResponsiveContainer width="100%" height={Math.max(160, data.length * 42)}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 4, right: 16, bottom: 4, left: 8 }}
      >
        <XAxis type="number" hide />
        <YAxis
          type="category"
          dataKey="emoji"
          width={34}
          tick={{ fontSize: 18 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          cursor={{ fill: 'rgba(255,255,255,0.04)' }}
          contentStyle={tooltipStyle}
          labelStyle={{ display: 'none' }}
          formatter={(value: number, _n, item) => [
            `${value} sample${value === 1 ? '' : 's'}`,
            item?.payload?.label,
          ]}
        />
        <Bar dataKey="count" radius={[6, 6, 6, 6]} barSize={18}>
          {data.map((d) => (
            <Cell key={d.label} fill={d.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export const tooltipStyle = {
  background: '#0f1733',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: 12,
  color: '#e2e8f0',
  fontSize: 12,
  textTransform: 'capitalize' as const,
};

export function EmptyHint({ text }: { text: string }) {
  return (
    <div className="grid h-40 place-items-center rounded-xl border border-dashed border-white/10 text-sm text-slate-500">
      {text}
    </div>
  );
}
