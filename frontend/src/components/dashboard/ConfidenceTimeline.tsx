import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { SessionSample } from '../../types/emotion';
import { EMOTION_VISUALS } from '../../lib/emotionMapping';
import { EmptyHint, tooltipStyle } from './ExpressionDistribution';

function fmtTime(ts: number): string {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

/** Confidence of confident predictions over the session timeline. */
export function ConfidenceTimeline({ samples }: { samples: SessionSample[] }) {
  const data = samples
    .filter((s) => !s.uncertain)
    .map((s) => ({
      t: s.at,
      time: fmtTime(s.at),
      confidence: Math.round(s.confidence * 100),
      label: s.label,
      emoji: EMOTION_VISUALS[s.label].emoji,
    }));

  if (data.length < 2) {
    return <EmptyHint text="Not enough confident samples yet to draw a timeline." />;
  }

  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={data} margin={{ top: 8, right: 12, bottom: 4, left: -16 }}>
        <defs>
          <linearGradient id="confFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8b7bff" stopOpacity={0.5} />
            <stop offset="100%" stopColor="#8b7bff" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
        <XAxis
          dataKey="time"
          tick={{ fontSize: 10, fill: '#64748b' }}
          axisLine={false}
          tickLine={false}
          minTickGap={40}
        />
        <YAxis
          domain={[0, 100]}
          tick={{ fontSize: 10, fill: '#64748b' }}
          axisLine={false}
          tickLine={false}
          width={40}
          unit="%"
        />
        <Tooltip
          contentStyle={tooltipStyle}
          formatter={(value: number) => [`${value}%`, 'confidence']}
          labelFormatter={(_l, p) => {
            const row = p?.[0]?.payload;
            return row ? `${row.emoji} ${row.label} · ${row.time}` : '';
          }}
        />
        <Area
          type="monotone"
          dataKey="confidence"
          stroke="#8b7bff"
          strokeWidth={2}
          fill="url(#confFill)"
          isAnimationActive={false}
          dot={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
