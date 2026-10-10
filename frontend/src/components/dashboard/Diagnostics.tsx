import { MODEL_INFO } from '../../lib/modelInfo';
import { EMOTION_VISUALS } from '../../lib/emotionMapping';
import type { StabilizerDiagnostics } from '../../lib/stabilizer';
import type { FeedbackStats } from '../../types/emotion';
import { Panel, StatTile } from '../ui/primitives';
import { Icon } from '../ui/Icon';

export function Diagnostics({
  diagnostics,
  feedback,
}: {
  diagnostics: StabilizerDiagnostics | null;
  feedback: FeedbackStats;
}) {
  const totalFeedback = feedback.correct + feedback.incorrect + feedback.uncertain;
  const agreement = totalFeedback > 0 ? Math.round((feedback.correct / totalFeedback) * 100) : null;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Panel title="Model" subtitle="Exact pipeline in use" icon={<Icon name="info" size={18} />}>
        <dl className="space-y-2 text-sm">
          <Row k="Library" v={`${MODEL_INFO.library} v${MODEL_INFO.version}`} />
          <Row k="Classifier" v={MODEL_INFO.classifier} />
          <Row k="Detector" v={MODEL_INFO.detector} />
          <Row k="Aligner" v={MODEL_INFO.aligner} />
          <Row k="Runtime" v={MODEL_INFO.runtime} />
          <Row k="License" v={MODEL_INFO.license} />
        </dl>
        <div className="mt-3">
          <div className="label mb-1.5">Supported expression classes ({MODEL_INFO.classes.length})</div>
          <div className="flex flex-wrap gap-1.5">
            {MODEL_INFO.classes.map((c) => (
              <span key={c} className="pill capitalize">
                {EMOTION_VISUALS[c].emoji} {c}
              </span>
            ))}
          </div>
          <p className="mt-2 text-xs text-slate-500">
            The emoji picker has hundreds of decorative emojis, but the model only
            predicts these {MODEL_INFO.classes.length} expression classes.
          </p>
        </div>
      </Panel>

      <Panel title="Live metrics & feedback" subtitle="This session only" icon={<Icon name="chart" size={18} />}>
        <div className="grid grid-cols-2 gap-3">
          <StatTile
            label="Avg latency"
            value={diagnostics && diagnostics.avgLatencyMs > 0 ? `${Math.round(diagnostics.avgLatencyMs)} ms` : '—'}
            hint="per analyzed frame"
            accent="#5aa0ff"
          />
          <StatTile
            label="Low-confidence"
            value={diagnostics && diagnostics.framesAnalyzed > 0 ? `${Math.round(diagnostics.lowConfidenceRate * 100)}%` : '—'}
            hint="of analyzed frames"
            accent="#f5c451"
          />
          <StatTile
            label="Label switches"
            value={diagnostics ? diagnostics.switches : '—'}
            hint="committed changes"
          />
          <StatTile
            label="Feedback agreement"
            value={agreement !== null ? `${agreement}%` : '—'}
            hint={`${totalFeedback} responses`}
            accent="#7bd88f"
          />
        </div>

        <div className="mt-4 space-y-1.5 text-sm text-slate-300">
          <div className="flex justify-between">
            <span>Marked correct</span>
            <span className="tabular-nums">{feedback.correct}</span>
          </div>
          <div className="flex justify-between">
            <span>Marked incorrect</span>
            <span className="tabular-nums">{feedback.incorrect}</span>
          </div>
          <div className="flex justify-between">
            <span>Marked unclear</span>
            <span className="tabular-nums">{feedback.uncertain}</span>
          </div>
        </div>

        <p className="mt-3 text-xs text-slate-500">
          “Feedback agreement” reflects your own responses this session — it is not
          a validated accuracy score. A real accuracy figure requires evaluating
          the model against a separately labeled test dataset.
        </p>
      </Panel>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-slate-400">{k}</dt>
      <dd className="text-right font-medium text-slate-200">{v}</dd>
    </div>
  );
}
