import React from 'react'

const GRADE_COLORS = {
  S: 'text-yellow-300',
  A: 'text-emerald-400',
  B: 'text-blue-400',
  C: 'text-amber-400',
  D: 'text-orange-400',
  F: 'text-red-400',
}

const TOPIC_LABELS = {
  general: 'General CS',
  dsa: 'DSA',
  os: 'Operating Systems',
  dbms: 'Databases',
  oop: 'OOP & Design',
}

function ScoreBar({ label, value, max = 10, color = 'bg-indigo-500' }) {
  const pct = Math.round((value / max) * 100)
  return (
    <div className="mb-1.5">
      <div className="flex justify-between text-xs text-slate-400 mb-0.5">
        <span>{label}</span>
        <span>{value}/{max}</span>
      </div>
      <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

export default function SummaryScreen({ summary, candidateName, onRestart }) {
  if (!summary) return null

  const { grade, grade_description, percentage, avg_score, total_questions, strong_topics, weak_topics, per_question } = summary

  return (
    <div className="min-h-screen bg-slate-950 p-6 overflow-y-auto">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="text-slate-500 text-xs uppercase tracking-widest mb-2">Interview Complete</div>
          <h1 className="text-3xl font-bold text-white mb-1">{candidateName}</h1>
          <p className="text-slate-400 text-sm">{total_questions} questions completed</p>
        </div>

        {/* Grade + score */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 mb-6 text-center">
          <div className={`text-8xl font-bold mb-2 ${GRADE_COLORS[grade] || 'text-white'}`}>
            {grade}
          </div>
          <div className="text-slate-400 text-sm mb-6">{grade_description}</div>

          {/* Percentage bar */}
          <div className="max-w-xs mx-auto mb-2">
            <div className="flex justify-between text-xs text-slate-500 mb-1">
              <span>Score</span>
              <span>{percentage}%</span>
            </div>
            <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-1000"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
          <p className="text-slate-500 text-xs">Average score: {avg_score}/10</p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <div className="text-xs uppercase tracking-widest text-emerald-600 mb-3">Strong Topics</div>
            {strong_topics?.length > 0
              ? strong_topics.map((t, i) => (
                  <div key={i} className="text-emerald-400 text-sm flex items-center gap-2 mb-1">
                    <span className="text-emerald-600">▸</span> {TOPIC_LABELS[t] || t}
                  </div>
                ))
              : <p className="text-slate-600 text-xs">None identified</p>
            }
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <div className="text-xs uppercase tracking-widest text-red-600 mb-3">Needs Improvement</div>
            {weak_topics?.length > 0
              ? weak_topics.map((t, i) => (
                  <div key={i} className="text-red-400 text-sm flex items-center gap-2 mb-1">
                    <span className="text-red-600">▸</span> {TOPIC_LABELS[t] || t}
                  </div>
                ))
              : <p className="text-slate-600 text-xs">No weak spots identified</p>
            }
          </div>
        </div>

        {/* Per-question breakdown */}
        {per_question?.length > 0 && (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-6">
            <div className="text-xs uppercase tracking-widest text-slate-500 mb-5">Question Breakdown</div>
            <div className="space-y-5">
              {per_question.map((q) => (
                <div key={q.index} className="border-b border-slate-800 pb-4 last:border-0 last:pb-0">
                  <div className="flex items-start justify-between mb-2">
                    <div className="text-slate-300 text-xs flex-1 mr-4">
                      <span className="text-slate-600 mr-2">Q{q.index}.</span>
                      {q.question}
                    </div>
                    <span className={`text-sm font-bold shrink-0 ${q.overall >= 7 ? 'text-emerald-400' : q.overall >= 5 ? 'text-amber-400' : 'text-red-400'}`}>
                      {q.overall}/10
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <ScoreBar label="Correctness" value={q.correctness} color="bg-emerald-500" />
                    <ScoreBar label="Clarity" value={q.clarity} color="bg-amber-500" />
                    <ScoreBar label="Approach" value={q.approach} color="bg-violet-500" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Restart */}
        <div className="text-center">
          <button
            onClick={onRestart}
            className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-semibold transition-colors"
          >
            Start New Interview
          </button>
        </div>
      </div>
    </div>
  )
}
