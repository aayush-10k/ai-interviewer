const BASE = 'http://localhost:8000'

export async function startInterview(name, focusDomain) {
  const res = await fetch(`${BASE}/start-interview`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, focus_domain: focusDomain || null }),
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function evaluateAnswer(sessionId, answer) {
  const res = await fetch(`${BASE}/evaluate-answer`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ session_id: sessionId, answer }),
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function getNextQuestion(sessionId) {
  const res = await fetch(`${BASE}/next-question`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ session_id: sessionId }),
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function getSessionSummary(sessionId) {
  const res = await fetch(`${BASE}/session/${sessionId}/summary`)
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function endSession(sessionId) {
  const res = await fetch(`${BASE}/session/${sessionId}`, { method: 'DELETE' })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}
