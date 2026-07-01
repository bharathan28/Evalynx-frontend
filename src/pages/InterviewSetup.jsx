import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Play, Zap } from 'lucide-react'
import DashboardLayout from '../components/layout/DashboardLayout'
import { ErrorBanner, Spinner } from '../components/ui'
import { interviewApi } from '../api'

const COUNTS = [5, 10, 15]

export default function InterviewSetup() {
  const [jd, setJd] = useState('')
  const [count, setCount] = useState(5)
  const [custom, setCustom] = useState('')
  const [useCustom, setUseCustom] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const finalCount = useCustom ? parseInt(custom)||5 : count

  const start = async () => {
    if (jd.trim().length < 20) { setError('Please enter at least 20 characters for the job description.'); return }
    setLoading(true); setError('')
    try {
      const { data } = await interviewApi.start({ job_description: jd, question_count: finalCount })
      navigate('/interview/session', { state: { interview: data.data.interview, questions: data.data.questions } })
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to start interview.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <DashboardLayout title="Interview Setup" subtitle="Configure your practice session">
      <div className="max-w-xl">
        <ErrorBanner message={error}/>

        <div className="bg-bg-surface border border-bg-border rounded-lg p-6 mt-4 space-y-6">
          {/* Job description */}
          <div>
            <label className="label">Job Description <span className="text-danger">*</span></label>
            <textarea
              className="input h-40 resize-none"
              placeholder="Paste the job description here. e.g. Looking for a Python Backend Developer with Django, PostgreSQL, Docker and AWS experience..."
              value={jd} onChange={e => setJd(e.target.value)}
            />
            <p className="text-xs text-tx-muted mt-1">{jd.length} chars · min 20</p>
          </div>

          {/* Question count */}
          <div>
            <label className="label">Number of Questions</label>
            <div className="flex gap-2 flex-wrap">
              {COUNTS.map(n => (
                <button key={n} onClick={() => { setCount(n); setUseCustom(false) }}
                  className={`px-5 py-2 rounded text-sm font-medium transition-colors border ${
                    !useCustom && count === n ? 'bg-accent border-accent text-white' : 'bg-bg-elevated border-bg-border text-tx-muted hover:text-tx'
                  }`}>
                  {n}
                </button>
              ))}
              <button onClick={() => setUseCustom(true)}
                className={`px-5 py-2 rounded text-sm font-medium transition-colors border ${
                  useCustom ? 'bg-accent border-accent text-white' : 'bg-bg-elevated border-bg-border text-tx-muted hover:text-tx'
                }`}>
                Custom
              </button>
            </div>
            {useCustom && (
              <input className="input mt-2 w-32" type="number" min="1" max="20"
                placeholder="1–20" value={custom} onChange={e => setCustom(e.target.value)}/>
            )}
          </div>

          {/* Summary */}
          <div className="bg-bg-elevated rounded px-4 py-3 border border-bg-border text-xs text-tx-muted flex items-start gap-2">
            <Zap size={12} className="text-accent mt-0.5 flex-shrink-0"/>
            Gemini AI will generate {finalCount} technical questions tailored to your resume and the job description above. Each answer will be evaluated for technical accuracy, grammar, confidence, and communication.
          </div>

          <button onClick={start} disabled={loading || jd.trim().length < 20}
            className="btn-primary w-full flex items-center justify-center gap-2 py-2.5">
            {loading ? <><Spinner size={14}/> Generating questions…</> : <><Play size={14}/> Start Interview</>}
          </button>
        </div>
      </div>
    </DashboardLayout>
  )
}
