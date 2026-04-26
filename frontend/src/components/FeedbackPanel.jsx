import React from 'react'

function ScoreRing({ label, value, color = '#6366f1', size = 72 }) {
  const radius = 28
  const circumference = 2 * Math.PI * radius
  const pct = Math.max(0, Math.min(10, value)) / 10
  const offset = circumference * (1 - pct)

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={size} height={size} viewBox="0 0 64 64">
        <circle cx="32" cy="32" r={radius} fill="none" stroke="#1e293b" strokeWidth="5" />
        <circle
          cx="32" cy="32" r={radius}
          fill="none"
          stroke={color}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 32 32)"
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
        <text x="32" y="37" textAnchor="middle" fill="white" fontSize="14" fontFamily="IBM Plex Mono" fontWeight="600">
          {value}
        </text>
      </svg>
      <span className="text-xs text-slate-500">{label}</span>
    </div>
  )
}

function Tag({ text, type }) {
  const styles = {
    strength: 'bg-emerald-900/40 text-emerald-400 border-emerald-800',
    weakness: 'bg-red-900/40 text-red-400 border-red-800',
    suggestion: 'bg-blue-900/40 text-blue-400 border-blue-800',
  }
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full border ${styles[type]} inline-block mb-1 mr-1`}>
      {text}
    </span>
  )
}

export default function FeedbackPanel({ evaluation }) {
  if (!evaluation) {
    return (
      <div className="w-80 bg-slate-900 border-l border-slate-800 flex flex-col items-center justify-center p-6 shrink-0">
        <div className="text-slate-700 text-4xl mb-3">◎</div>
        <p className="text-slate-600 text-xs text-center">
          Answer a question to see<br />live feedback here
        </p>
      </div>
    )
  }

  const { correctness, clarity, approach, overall, strengths, weaknesses, suggestions, feedback_summary } = evaluation

  return (
    <div className="w-80 bg-slate-900 border-l border-slate-800 flex flex-col shrink-0 overflow-y-auto">
      <div className="p-4 border-b border-slate-800">
        <div className="text-xs uppercase tracking-widest text-slate-500 mb-1">Live Feedback</div>
        <div className="text-white text-sm font-semibold">Q{evaluation.question_index + 1} Evaluation</div>
      </div>

      {/* Score rings */}
      <div className="p-4 border-b border-slate-800">
        <div className="grid grid-cols-2 gap-4 justify-items-center">
          <ScoreRing label="Overall" value={overall} color="#6366f1" size={80} />
          <ScoreRing label="Correctness" value={correctness} color="#10b981" size={80} />
          <ScoreRing label="Clarity" value={clarity} color="#f59e0b" size={80} />
          <ScoreRing label="Approach" value={approach} color="#8b5cf6" size={80} />
        </div>
      </div>

      {/* Summary */}
      {feedback_summary && (
        <div className="p-4 border-b border-slate-800">
          <div className="text-xs uppercase tracking-widest text-slate-500 mb-2">Summary</div>
          <p className="text-slate-300 text-xs leading-relaxed">{feedback_summary}</p>
        </div>
      )}

      {/* Tags */}
      <div className="p-4">
        {strengths?.length > 0 && (
          <div className="mb-3">
            <div className="text-xs uppercase tracking-widest text-emerald-600 mb-1.5">Strengths</div>
            {strengths.map((s, i) => <Tag key={i} text={s} type="strength" />)}
          </div>
        )}
        {weaknesses?.length > 0 && (
          <div className="mb-3">
            <div className="text-xs uppercase tracking-widest text-red-600 mb-1.5">Weaknesses</div>
            {weaknesses.map((w, i) => <Tag key={i} text={w} type="weakness" />)}
          </div>
        )}
        {suggestions?.length > 0 && (
          <div>
            <div className="text-xs uppercase tracking-widest text-blue-600 mb-1.5">Suggestions</div>
            {suggestions.map((s, i) => <Tag key={i} text={s} type="suggestion" />)}
          </div>
        )}
      </div>
    </div>
  )
}
