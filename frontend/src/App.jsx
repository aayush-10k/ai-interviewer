import React, { useState, useRef, useEffect, useCallback } from 'react'
import SetupScreen from './components/SetupScreen.jsx'
import ChatMessage from './components/ChatMessage.jsx'
import FeedbackPanel from './components/FeedbackPanel.jsx'
import SummaryScreen from './components/SummaryScreen.jsx'
import CameraFeed from './components/CameraFeed.jsx'
import * as api from './services/api.js'

const TOTAL_QUESTIONS = 7

// Voice recognition hook
function useVoice(onTranscript) {
  const recognitionRef = useRef(null)
  const [listening, setListening] = useState(false)

  const start = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) return
    const rec = new SpeechRecognition()
    rec.lang = 'en-US'
    rec.continuous = false
    rec.interimResults = false
    rec.onresult = e => {
      const transcript = e.results[0][0].transcript
      onTranscript(transcript)
      setListening(false)
    }
    rec.onerror = () => setListening(false)
    rec.onend = () => setListening(false)
    recognitionRef.current = rec
    rec.start()
    setListening(true)
  }, [onTranscript])

  const stop = useCallback(() => {
    recognitionRef.current?.stop()
    setListening(false)
  }, [])

  return { listening, start, stop }
}

export default function App() {
  const [screen, setScreen] = useState('setup') // setup | interview | summary
  const [sessionId, setSessionId] = useState(null)
  const [candidateName, setCandidateName] = useState('')
  const [messages, setMessages] = useState([])
  const [currentQuestion, setCurrentQuestion] = useState(null)
  const [questionNumber, setQuestionNumber] = useState(0)
  const [answer, setAnswer] = useState('')
  const [evaluation, setEvaluation] = useState(null)
  const [status, setStatus] = useState('idle') // idle | loading | answering | evaluating | awaiting_next | complete
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState(null)
  const messagesEndRef = useRef(null)
  const textareaRef = useRef(null)
  const [awaitingFollowUp, setAwaitingFollowUp] = useState(false)
  const [followUpQuestion, setFollowUpQuestion] = useState(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const addMessage = (role, content, extra = {}) => {
    setMessages(prev => [...prev, { role, content, timestamp: Date.now(), ...extra }])
  }

  // Start interview
  const handleStart = async (name, domain) => {
    setCandidateName(name)
    setStatus('loading')
    setError(null)
    try {
      const data = await api.startInterview(name, domain)
      setSessionId(data.session_id)
      setCurrentQuestion(data.question)
      setQuestionNumber(1)
      addMessage('interviewer', data.question.text, { question: data.question })
      setStatus('answering')
      setScreen('interview')
    } catch (e) {
      setError('Failed to connect. Is the backend running on port 8000?')
      setStatus('idle')
    }
  }

  // Submit answer
  const handleSubmitAnswer = async () => {
    if (!answer.trim() || status !== 'answering') return
    const trimmed = answer.trim()
    setAnswer('')
    addMessage('candidate', trimmed)
    setStatus('evaluating')

    try {
      const data = await api.evaluateAnswer(sessionId, trimmed)
      const eval_ = data.evaluation
      setEvaluation(eval_)

      // Add follow-up if present
      if (eval_.follow_up_question) {
        setFollowUpQuestion(eval_.follow_up_question)
        setAwaitingFollowUp(true)
        addMessage('interviewer', eval_.follow_up_question, {
          question: currentQuestion,
          isFollowUp: true,
        })
        setStatus('answering')
      } else if (data.is_complete) {
        setStatus('complete')
        await fetchSummary()
      } else {
        setStatus('awaiting_next')
      }
    } catch (e) {
      setError('Evaluation failed. Check backend logs.')
      setStatus('answering')
    }
  }

  const handleNextQuestion = async () => {
    setStatus('loading')
    try {
      const data = await api.getNextQuestion(sessionId)
      if (data.done) {
        setStatus('complete')
        await fetchSummary()
        return
      }
      setCurrentQuestion(data.question)
      setQuestionNumber(data.question_number)
      setFollowUpQuestion(null)
      setAwaitingFollowUp(false)
      addMessage('interviewer', data.question.text, { question: data.question })
      setStatus('answering')
    } catch (e) {
      setError('Failed to get next question.')
      setStatus('awaiting_next')
    }
  }

  const fetchSummary = async () => {
    try {
      const data = await api.getSessionSummary(sessionId)
      setSummary(data)
      setScreen('summary')
    } catch (e) {
      setError('Failed to load summary.')
    }
  }

  const handleRestart = async () => {
    if (sessionId) {
      try { await api.endSession(sessionId) } catch {}
    }
    setSessionId(null)
    setMessages([])
    setCurrentQuestion(null)
    setEvaluation(null)
    setAnswer('')
    setStatus('idle')
    setSummary(null)
    setError(null)
    setQuestionNumber(0)
    setFollowUpQuestion(null)
    setAwaitingFollowUp(false)
    setScreen('setup')
  }

  const { listening, start: startVoice, stop: stopVoice } = useVoice(transcript => {
    setAnswer(prev => prev + (prev ? ' ' : '') + transcript)
  })

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmitAnswer()
    }
  }

  if (screen === 'setup') {
    return <SetupScreen onStart={handleStart} loading={status === 'loading'} />
  }

  if (screen === 'summary') {
    return <SummaryScreen summary={summary} candidateName={candidateName} onRestart={handleRestart} />
  }

  // Interview screen
  return (
    <div className="h-screen bg-slate-950 flex flex-col overflow-hidden">
      {/* Camera overlay */}
      <CameraFeed />

      {/* Header */}
      <header className="h-14 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-5 shrink-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded bg-indigo-600 flex items-center justify-center text-white text-xs font-bold">AI</div>
          <span className="text-white text-sm font-semibold">Alex</span>
          <span className="text-slate-600 text-xs">·</span>
          <span className="text-slate-400 text-xs">{candidateName}</span>
        </div>

        {/* Progress dots */}
        <div className="flex items-center gap-1.5">
          {Array.from({ length: TOTAL_QUESTIONS }).map((_, i) => {
            const qNum = i + 1
            const done = qNum < questionNumber || status === 'complete'
            const active = qNum === questionNumber
            return (
              <div
                key={i}
                className={`w-2 h-2 rounded-full transition-all ${
                  done ? 'bg-indigo-500' : active ? 'bg-indigo-400 ring-2 ring-indigo-400/30' : 'bg-slate-700'
                }`}
              />
            )
          })}
          <span className="text-slate-500 text-xs ml-2">{questionNumber}/{TOTAL_QUESTIONS}</span>
        </div>

        <button onClick={handleRestart} className="text-xs text-slate-500 hover:text-slate-300 transition-colors">
          End Interview
        </button>
      </header>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Chat column */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-5 pr-4">
            {messages.map((msg, i) => (
              <ChatMessage key={i} message={msg} />
            ))}

            {/* Status indicators */}
            {status === 'evaluating' && (
              <div className="flex justify-start mb-4">
                <div className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-slate-400 text-sm flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-slate-600 border-t-indigo-400 rounded-full animate-spin" />
                  Evaluating your answer...
                </div>
              </div>
            )}
            {status === 'loading' && questionNumber > 0 && (
              <div className="flex justify-start mb-4">
                <div className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-slate-400 text-sm flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-slate-600 border-t-indigo-400 rounded-full animate-spin" />
                  Preparing next question...
                </div>
              </div>
            )}

            {error && (
              <div className="bg-red-900/30 border border-red-800 rounded-xl px-4 py-3 text-red-400 text-sm mb-4">
                ⚠ {error}
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input area */}
          <div className="border-t border-slate-800 p-4 bg-slate-950 shrink-0">
            {status === 'awaiting_next' && (
              <div className="flex items-center justify-center mb-3">
                <button
                  onClick={handleNextQuestion}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm rounded-lg font-semibold transition-colors"
                >
                  Next Question →
                </button>
              </div>
            )}

            <div className="flex gap-2">
              <textarea
                ref={textareaRef}
                value={answer}
                onChange={e => setAnswer(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={status !== 'answering'}
                placeholder={
                  status === 'answering'
                    ? 'Type your answer... (Enter to submit, Shift+Enter for newline)'
                    : status === 'evaluating' ? 'Evaluating...'
                    : status === 'awaiting_next' ? 'Click "Next Question" to continue'
                    : status === 'complete' ? 'Interview complete!'
                    : 'Loading...'
                }
                rows={3}
                className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-600 text-sm resize-none focus:outline-none focus:border-indigo-500 disabled:opacity-50 transition-colors"
              />
              <div className="flex flex-col gap-2">
                {/* Voice button */}
                <button
                  onClick={listening ? stopVoice : startVoice}
                  disabled={status !== 'answering'}
                  title={listening ? 'Stop recording' : 'Voice input'}
                  className={`w-10 h-10 rounded-lg border flex items-center justify-center text-sm transition-all disabled:opacity-30 ${
                    listening
                      ? 'bg-red-600 border-red-500 text-white'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600 hover:text-white'
                  }`}
                >
                  {listening ? '⏹' : '🎤'}
                </button>

                {/* Submit button */}
                <button
                  onClick={handleSubmitAnswer}
                  disabled={!answer.trim() || status !== 'answering'}
                  className="w-10 h-10 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-500 text-white flex items-center justify-center transition-all text-sm"
                >
                  ↑
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Feedback sidebar */}
        <FeedbackPanel evaluation={evaluation} />
      </div>
    </div>
  )
}
