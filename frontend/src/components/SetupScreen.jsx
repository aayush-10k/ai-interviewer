import React, { useState } from 'react'

const DOMAINS = [
  { id: 'general', label: 'General CS', desc: 'Broad CS fundamentals & problem solving', icon: '⚙️' },
  { id: 'dsa', label: 'DSA Focus', desc: 'Arrays, trees, graphs, sorting, complexity', icon: '🌲' },
  { id: 'os', label: 'Operating Systems', desc: 'Processes, memory, concurrency, scheduling', icon: '🖥️' },
  { id: 'dbms', label: 'Databases', desc: 'SQL, normalization, indexing, transactions', icon: '🗄️' },
  { id: 'oop', label: 'OOP & Design', desc: 'Patterns, SOLID, system design principles', icon: '🏗️' },
]

export default function SetupScreen({ onStart, loading }) {
  const [name, setName] = useState('')
  const [domain, setDomain] = useState('general')

  const handleSubmit = () => {
    if (!name.trim()) return
    onStart(name.trim(), domain)
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
      {/* Background grid */}
      <div className="fixed inset-0 pointer-events-none opacity-5"
        style={{
          backgroundImage: 'linear-gradient(#6366f1 1px, transparent 1px), linear-gradient(90deg, #6366f1 1px, transparent 1px)',
          backgroundSize: '60px 60px'
        }} />

      <div className="relative w-full max-w-2xl">
        {/* Header */}
        <div className="mb-10 text-center">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded bg-indigo-600 flex items-center justify-center text-white font-bold text-sm">AI</div>
            <span className="text-slate-400 text-sm tracking-widest uppercase">Interview System</span>
          </div>
          <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">
            Meet <span className="text-indigo-400">Alex</span>
          </h1>
          <p className="text-slate-400 text-sm">
            Your AI interviewer — strict, fair, and thorough. 7 questions. Real-time feedback.
          </p>
        </div>

        {/* Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
          {/* Name input */}
          <div className="mb-8">
            <label className="block text-slate-400 text-xs uppercase tracking-widest mb-2">Candidate Name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              placeholder="Enter your name..."
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors text-sm"
              autoFocus
            />
          </div>

          {/* Domain selector */}
          <div className="mb-8">
            <label className="block text-slate-400 text-xs uppercase tracking-widest mb-3">Interview Focus</label>
            <div className="grid grid-cols-1 gap-2">
              {DOMAINS.map(d => (
                <button
                  key={d.id}
                  onClick={() => setDomain(d.id)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg border text-left transition-all ${
                    domain === d.id
                      ? 'border-indigo-500 bg-indigo-500/10 text-white'
                      : 'border-slate-700 bg-slate-800/50 text-slate-400 hover:border-slate-600 hover:text-slate-300'
                  }`}
                >
                  <span className="text-lg">{d.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold">{d.label}</div>
                    <div className="text-xs text-slate-500 mt-0.5 truncate">{d.desc}</div>
                  </div>
                  {domain === d.id && (
                    <div className="w-2 h-2 rounded-full bg-indigo-400 shrink-0" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Start button */}
          <button
            onClick={handleSubmit}
            disabled={!name.trim() || loading}
            className="w-full py-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-500 text-white text-sm font-semibold transition-all tracking-wide"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Preparing Interview...
              </span>
            ) : (
              'Start Interview →'
            )}
          </button>

          <p className="text-center text-slate-600 text-xs mt-4">
            7 adaptive questions · Real-time scoring · Voice input supported
          </p>
        </div>
      </div>
    </div>
  )
}
