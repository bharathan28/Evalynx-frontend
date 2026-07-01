import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Mic, Video, Square, ChevronRight, Volume2, AlertTriangle } from 'lucide-react'
import { interviewApi } from '../api'
import { Spinner } from '../components/ui'

const PHASE = { IDLE: 'idle', RECORDING: 'recording', PROCESSING: 'processing', DONE: 'done' }

export default function InterviewSession() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const videoRef = useRef()
  const mediaRecorderRef = useRef()
  const chunksRef = useRef([])
  const streamRef = useRef()
  const timerRef = useRef()
  const lastResultRef = useRef(null)

  const [interview] = useState(state?.interview)
  const [questions] = useState(state?.questions || [])
  const [currentIdx, setCurrentIdx] = useState(0)
  const [phase, setPhase] = useState(PHASE.IDLE)
  const [error, setError] = useState('')
  const [cameraReady, setCameraReady] = useState(false)
  const [elapsed, setElapsed] = useState(0)

  const currentQ = questions[currentIdx]
  const progress = Math.round((currentIdx / questions.length) * 100)

  // Redirect if this page was opened directly (no interview state passed via router)
  useEffect(() => {
    if (!interview || !questions.length) navigate('/interview/setup')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Start camera + mic on mount
  useEffect(() => {
    navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      .then(stream => {
        streamRef.current = stream
        if (videoRef.current) videoRef.current.srcObject = stream
        setCameraReady(true)
      })
      .catch(() => setError('Camera/microphone access denied. Please allow permissions and refresh.'))

    return () => {
      streamRef.current?.getTracks().forEach(t => t.stop())
      clearInterval(timerRef.current)
      window.speechSynthesis?.cancel()
    }
  }, [])

  const speakQuestion = (text) => {
    if (!window.speechSynthesis || !text) return
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel()
      return
    }
    const u = new SpeechSynthesisUtterance(text)
    u.rate = 0.92
    u.pitch = 1
    window.speechSynthesis.speak(u)
  }

  const startRecording = () => {
    if (!streamRef.current) return
    window.speechSynthesis?.cancel()

    chunksRef.current = []
    const mr = new MediaRecorder(streamRef.current, { mimeType: 'video/webm;codecs=vp8,opus' })
    mr.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data) }
    mr.start(200)
    mediaRecorderRef.current = mr

    setPhase(PHASE.RECORDING)
    setElapsed(0)
    timerRef.current = setInterval(() => setElapsed((s) => s + 1), 1000)
  }

  // Decide where to go after a successful submit/skip, using the backend's
  // authoritative state rather than re-deriving it from local indices.
  const advanceFromServerState = (data) => {
    if (data.is_complete || data.is_last_question) {
      navigate(`/interview/results/${interview.id}`)
      return
    }
    setCurrentIdx((i) => i + 1)
    setPhase(PHASE.IDLE)
    setElapsed(0)
  }

  const stopAndSubmit = useCallback(async () => {
    if (mediaRecorderRef.current?.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
    clearInterval(timerRef.current)
    setPhase(PHASE.PROCESSING)
    setError('')

    await new Promise((r) => setTimeout(r, 300)) // let the last ondataavailable chunk flush
    const blob = new Blob(chunksRef.current, { type: 'video/webm' })

    const form = new FormData()
    form.append('interview_id', interview.id)
    form.append('question_number', currentQ.question_number)
    form.append('video', blob, 'answer.webm')

    try {
      const { data } = await interviewApi.submitAnswer(form)
      lastResultRef.current = data.data
      setPhase(PHASE.DONE)
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Submission failed. Please try again.')
      setPhase(PHASE.RECORDING)
    }
  }, [interview, currentQ])

  const skipQuestion = async () => {
    window.speechSynthesis?.cancel()
    setError('')

    try {
      const { data } = await interviewApi.skipQuestion({
        interview_id: interview.id,
        question_number: currentQ.question_number,
      })
      advanceFromServerState(data.data)
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to skip question.')
    }
  }

  const nextQuestion = () => {
    window.speechSynthesis?.cancel()
    const lastResult = lastResultRef.current
    lastResultRef.current = null
    if (lastResult) {
      advanceFromServerState(lastResult)
    } else if (currentIdx + 1 >= questions.length) {
      navigate(`/interview/results/${interview.id}`)
    } else {
      setCurrentIdx((i) => i + 1)
      setPhase(PHASE.IDLE)
      setElapsed(0)
    }
  }

  const cancelInterview = async () => {
    window.speechSynthesis?.cancel()
    streamRef.current?.getTracks().forEach((t) => t.stop())
    try { await interviewApi.cancel(interview.id) } catch (_) { /* still navigate to results */ }
    navigate(`/interview/results/${interview.id}`)
  }

  const fmt = (s) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`

  if (!interview) return null

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      {/* Header */}
      <header className="border-b border-bg-border px-6 h-14 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-4">
          <span className="text-sm font-semibold text-tx">Question {currentIdx + 1} / {questions.length}</span>
          <div className="w-48 h-1.5 bg-bg-elevated rounded-full overflow-hidden">
            <div className="h-full bg-accent rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
          <span className="text-xs text-tx-muted">{progress}%</span>
        </div>
        <button onClick={cancelInterview} className="text-xs text-tx-muted hover:text-danger transition-colors">
          Exit & save partial results
        </button>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Webcam */}
        <div className="w-1/2 bg-black flex items-center justify-center relative">
          <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
          {!cameraReady && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
              <Video size={32} className="text-tx-muted" />
              <p className="text-sm text-tx-muted">Waiting for camera…</p>
            </div>
          )}
          {phase === PHASE.RECORDING && (
            <div className="absolute top-4 left-4 flex items-center gap-2 bg-black/70 rounded px-3 py-1.5">
              <div className="w-2 h-2 rounded-full bg-danger animate-pulse" />
              <span className="text-xs text-white font-mono">{fmt(elapsed)}</span>
            </div>
          )}

          {/* Controls overlay */}
          <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-3">
            {phase === PHASE.IDLE && (
              <div className="flex gap-3">
                <button
                  onClick={startRecording}
                  disabled={!cameraReady}
                  className="flex items-center gap-2 bg-danger hover:bg-danger/80 text-white text-sm font-medium px-5 py-2.5 rounded-full transition-colors disabled:opacity-50"
                >
                  <Mic size={14} /> Start Recording
                </button>
                <button
                  onClick={skipQuestion}
                  className="flex items-center gap-2 bg-bg-elevated border border-bg-border hover:border-tx-subtle text-white text-sm font-medium px-5 py-2.5 rounded-full transition-colors"
                >
                  Skip Question
                </button>
              </div>
            )}
            {phase === PHASE.RECORDING && (
              <button onClick={stopAndSubmit}
                className="flex items-center gap-2 bg-bg-elevated border border-bg-border hover:border-tx-subtle text-white text-sm font-medium px-5 py-2.5 rounded-full transition-colors">
                <Square size={13} /> Stop & Submit
              </button>
            )}
            {phase === PHASE.PROCESSING && (
              <div className="flex items-center gap-2 bg-black/70 text-white text-sm px-5 py-2.5 rounded-full">
                <Spinner size={13} /> Processing answer…
              </div>
            )}
            {phase === PHASE.DONE && (
              <button onClick={nextQuestion}
                className="flex items-center gap-2 bg-accent hover:bg-accent-hover text-white text-sm font-medium px-5 py-2.5 rounded-full transition-colors">
                {currentIdx + 1 >= questions.length ? 'View Results' : 'Next Question'} <ChevronRight size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Question panel */}
        <div className="w-1/2 flex flex-col bg-bg-surface border-l border-bg-border p-8">
          <div className="flex items-center justify-between mb-6">
            <span className="text-xs text-tx-muted uppercase tracking-wide font-medium">Question {currentIdx + 1}</span>
            <button onClick={() => speakQuestion(currentQ?.question_text)}
              className="flex items-center gap-1.5 text-xs text-tx-muted hover:text-accent transition-colors">
              <Volume2 size={13} /> Read aloud
            </button>
          </div>

          <div className="flex-1">
            <p className="text-lg font-medium text-tx leading-relaxed">{currentQ?.question_text}</p>
          </div>

          {error && (
            <div className="bg-danger/10 border border-danger/20 rounded px-4 py-3 text-sm text-danger flex items-start gap-2 mt-4">
              <AlertTriangle size={14} className="flex-shrink-0 mt-0.5" />
              {error}
            </div>
          )}

          {/* Tips */}
          <div className="mt-6 space-y-2">
            <p className="text-xs text-tx-muted font-medium">Tips</p>
            {['Speak clearly and at a comfortable pace', 'Structure: What → Why → How → Example', 'Aim for 1–3 minutes per answer'].map((t) => (
              <div key={t} className="flex items-start gap-2 text-xs text-tx-muted">
                <div className="w-1 h-1 rounded-full bg-tx-subtle mt-1.5 flex-shrink-0" />
                {t}
              </div>
            ))}
          </div>

          {/* Question list */}
          <div className="mt-6 border-t border-bg-border pt-4">
            <p className="text-xs text-tx-muted font-medium mb-2">All Questions</p>
            <div className="space-y-1 max-h-36 overflow-y-auto">
              {questions.map((q, i) => (
                <div key={q.id} className={`flex items-center gap-2 text-xs py-1 ${i === currentIdx ? 'text-accent' : i < currentIdx ? 'text-success line-through text-tx-muted' : 'text-tx-muted'}`}>
                  <span className="w-4 flex-shrink-0">{i + 1}.</span>
                  <span className="truncate">{q.question_text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
