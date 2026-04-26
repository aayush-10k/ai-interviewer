import React from 'react'

const DIFFICULTY_COLORS = {
  easy: 'text-emerald-400 border-emerald-800 bg-emerald-900/30',
  medium: 'text-amber-400 border-amber-800 bg-amber-900/30',
  hard: 'text-red-400 border-red-800 bg-red-900/30',
}

const TOPIC_LABELS = {
  general: 'General',
  dsa: 'DSA',
  os: 'OS',
  dbms: 'DB',
  oop: 'OOP',
}

export default function ChatMessage({ message }) {
  const { role, content, question, isFollowUp, timestamp } = message
  const isInterviewer = role === 'interviewer'

  const time = timestamp
    ? new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : ''

  return (
    <div className={`flex ${isInterviewer ? 'justify-start' : 'justify-end'} mb-4`}>
      <div className={`max-w-[85%] ${isInterviewer ? '' : 'order-last'}`}>
        {/* Badges row */}
        {isInterviewer && question && (
          <div className="flex items-center gap-2 mb-1.5 ml-1">
            {question.topic && (
              <span className="text-xs text-indigo-400 border border-indigo-800 bg-indigo-900/30 px-2 py-0.5 rounded-full">
                {TOPIC_LABELS[question.topic] || question.topic}
              </span>
            )}
            {question.difficulty && (
              <span className={`text-xs border px-2 py-0.5 rounded-full ${DIFFICULTY_COLORS[question.difficulty] || DIFFICULTY_COLORS.medium}`}>
                {question.difficulty}
              </span>
            )}
            {isFollowUp && (
              <span className="text-xs text-violet-400 border border-violet-800 bg-violet-900/30 px-2 py-0.5 rounded-full">
                follow-up
              </span>
            )}
          </div>
        )}

        {/* Bubble */}
        <div
          className={`px-4 py-3 rounded-xl text-sm leading-relaxed ${
            isInterviewer
              ? 'bg-slate-800 border border-slate-700 text-slate-200 rounded-tl-sm'
              : 'bg-indigo-600 text-white rounded-tr-sm'
          }`}
        >
          {content}
        </div>

        {/* Timestamp */}
        {time && (
          <div className={`text-xs text-slate-600 mt-1 ${isInterviewer ? 'ml-1' : 'text-right mr-1'}`}>
            {time}
          </div>
        )}
      </div>
    </div>
  )
}
