import { useMemo } from 'react';
import { useAppState } from '../context/AppStateContext';
import { computeSessionStats } from '../lib/sessionStats';
import { EMOTION_VISUALS } from '../lib/emotionMapping';
import { PageHeader } from '../components/layout/PageHeader';
import { Panel, StatTile, Disclaimer } from '../components/ui/primitives';
import { Icon } from '../components/ui/Icon';
import { ExpressionDistribution } from '../components/dashboard/ExpressionDistribution';
import { ConfidenceTimeline } from '../components/dashboard/ConfidenceTimeline';
import { Diagnostics } from '../components/dashboard/Diagnostics';

function formatDuration(ms: number): string {
  const s = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

export default function Insights() {
  const { samples, resetSession, clearAllData, settings, liveDiagnostics, feedback } =
    useAppState();
  const stats = useMemo(() => computeSessionStats(samples), [samples]);

  const empty = samples.length === 0;
  const duration =
    stats.startedAt && stats.endedAt ? stats.endedAt - stats.startedAt : 0;
  const dominantVisual = stats.dominant ? EMOTION_VISUALS[stats.dominant] : null;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Insights"
        title="Session Insights"
        description="A summary of this session’s expression predictions. These are model outputs, not a validated measure of mood."
        actions={
          <div className="flex gap-2">
            <button className="btn-ghost" onClick={resetSession} disabled={empty}>
              <Icon name="refresh" size={16} /> Reset session
            </button>
            <button className="btn-danger" onClick={clearAllData}>
              <Icon name="trash" size={16} /> Clear data
            </button>
          </div>
        }
      />

      {empty ? (
        <Panel>
          <div className="grid place-items-center py-16 text-center">
            <div className="text-4xl">📊</div>
            <h3 className="mt-3 text-lg font-semibold text-white">No session data yet</h3>
            <p className="mt-1 max-w-sm text-sm text-slate-400">
              Head to <strong>Live Emotion</strong> and start your camera. As the
              model makes predictions, this dashboard fills in with your real
              session data — nothing is pre-populated.
            </p>
          </div>
        </Panel>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatTile label="Samples" value={stats.total} hint={`${settings.fps} fps analysis`} />
            <StatTile
              label="Confident"
              value={stats.confidentCount}
              hint={`${stats.uncertainCount} uncertain`}
              accent="#7bd88f"
            />
            <StatTile
              label="Avg confidence"
              value={`${Math.round(stats.averageConfidence * 100)}%`}
              hint="confident samples only"
              accent="#5aa0ff"
            />
            <StatTile
              label="Most frequent"
              value={dominantVisual ? dominantVisual.emoji : '—'}
              hint={dominantVisual ? dominantVisual.title : 'n/a'}
              accent={dominantVisual?.color}
            />
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <Panel title="Expression distribution" icon={<Icon name="chart" size={18} />}>
              <ExpressionDistribution byLabel={stats.byLabel} />
            </Panel>
            <Panel title="Confidence over time" icon={<Icon name="chart" size={18} />}>
              <ConfidenceTimeline samples={samples} />
              <p className="mt-2 text-xs text-slate-500">
                Session length so far: {formatDuration(duration)}
              </p>
            </Panel>
          </div>
        </>
      )}

      <div className="pt-1">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-400">
          Diagnostics
        </h2>
        <Diagnostics diagnostics={liveDiagnostics} feedback={feedback} />
      </div>

      <Disclaimer>
        This dashboard reflects <strong>facial-expression predictions</strong> only.
        It is not a scientifically validated measurement of mood or wellbeing, and
        should never be used to draw conclusions about anyone’s mental health.
        {settings.persistLocally
          ? ' Your session is being saved to this browser (you enabled this in Settings).'
          : ' Nothing is being saved — this data clears when you refresh.'}
      </Disclaimer>
    </div>
  );
}
