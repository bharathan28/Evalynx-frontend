import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, ChevronDown, ChevronUp, MessageSquare, Lightbulb, AlertCircle } from 'lucide-react'
import DashboardLayout from '../components/layout/DashboardLayout'
import { ScoreRing, ScoreBar, Badge, PageLoader, ErrorBanner } from '../components/ui'
import { interviewApi } from '../api'

export default function Results() {
  const { id } = useParams()
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [expanded, setExpanded] = useState(null)

  useEffect(() => {
    interviewApi.getResult(id)
      .then(r => setResult(r.data.data))
      .catch(err => setError(err.response?.data?.error?.message || 'Could not load results.'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <DashboardLayout title="Results"><PageLoader/></DashboardLayout>
  if (error) return <DashboardLayout title="Results"><ErrorBanner message={error}/></DashboardLayout>
  if (!result) return null

  const { interview } = result
  const answers = interview?.questions?.filter(q => q.answer) || []

  return (
    <DashboardLayout title="Interview Results">
      {/* Back */}
      <Link to="/history" className="inline-flex items-center gap-1.5 text-xs text-tx-muted hover:text-tx mb-6 transition-colors">
        <ArrowLeft size={12}/> Back to History
      </Link>

      {/* Overview scores */}
      <div className="bg-bg-surface border border-bg-border rounded-lg p-6 mb-6">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-base font-semibold text-tx">Overall Performance</h2>
            <p className="text-xs text-tx-muted mt-1 max-w-lg">{interview?.job_description?.slice(0,100)}…</p>
          </div>
          <Badge variant={result.overall_score>=7?'success':result.overall_score>=5?'warning':'danger'}>
            {interview?.status}
          </Badge>
        </div>

        <div className="flex flex-wrap gap-8 justify-center mb-6">
          <ScoreRing score={result.overall_score} size={100} label="Overall"/>
          <ScoreRing score={result.technical_score} size={80} label="Technical"/>
          <ScoreRing score={result.grammar_score} size={80} label="Grammar"/>
          <ScoreRing score={result.communication_score} size={80} label="Communication"/>
          <ScoreRing score={result.confidence_score} size={80} label="Confidence"/>
          <ScoreRing score={result.completeness_score} size={80} label="Completeness"/>
        </div>

        <div className="space-y-3 max-w-lg">
          <ScoreBar label="Technical Accuracy" score={result.technical_score}/>
          <ScoreBar label="Grammar" score={result.grammar_score}/>
          <ScoreBar label="Communication" score={result.communication_score}/>
          <ScoreBar label="Confidence" score={result.confidence_score}/>
          <ScoreBar label="Completeness" score={result.completeness_score}/>
        </div>

        <div className="mt-4 pt-4 border-t border-bg-border flex items-center gap-4 text-xs text-tx-muted">
          <span>{interview?.completed_questions}/{interview?.question_count} questions answered</span>
          <span>·</span>
          <span>{result.total_filler_count} filler words total</span>
        </div>
      </div>

      {/* Weak areas & recommendations */}
      {(result.weak_areas?.length > 0 || result.recommendations?.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {result.weak_areas?.length > 0 && (
            <div className="bg-bg-surface border border-bg-border rounded-lg p-5">
              <div className="flex items-center gap-2 mb-3">
                <AlertCircle size={13} className="text-warning"/>
                <h3 className="text-sm font-semibold text-tx">Areas to Improve</h3>
              </div>
              <ul className="space-y-2">
                {result.weak_areas.map(a => (
                  <li key={a} className="flex items-start gap-2 text-xs text-tx-muted">
                    <div className="w-1.5 h-1.5 rounded-full bg-warning mt-1 flex-shrink-0"/>
                    {a}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {result.recommendations?.length > 0 && (
            <div className="bg-bg-surface border border-bg-border rounded-lg p-5">
              <div className="flex items-center gap-2 mb-3">
                <Lightbulb size={13} className="text-accent"/>
                <h3 className="text-sm font-semibold text-tx">Recommendations</h3>
              </div>
              <ul className="space-y-2">
                {result.recommendations.map((r,i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-tx-muted">
                    <div className="w-1.5 h-1.5 rounded-full bg-accent mt-1 flex-shrink-0"/>
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Per-question breakdown */}
      <div className="bg-bg-surface border border-bg-border rounded-lg">
        <div className="px-5 py-4 border-b border-bg-border">
          <h3 className="text-sm font-semibold text-tx">Question Breakdown</h3>
        </div>
        <div className="divide-y divide-bg-border">
          {answers.map((q) => {
            const a = q.answer
            const open = expanded === q.id
            return (
              <div key={q.id}>
                <button className="w-full px-5 py-4 flex items-start gap-4 hover:bg-bg-elevated transition-colors text-left"
                  onClick={() => setExpanded(open ? null : q.id)}>
                  <span className="text-xs text-tx-muted w-4 flex-shrink-0 mt-0.5">{q.question_number}.</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-tx font-medium leading-relaxed">{q.question_text}</p>
                    <div className="flex items-center gap-3 mt-1.5">
                      {['technical_score','grammar_score','confidence_score'].map(k => (
                        a[k] != null && (
                          <span key={k} className="text-xs text-tx-muted">
                            {k.replace('_score','').replace('_',' ')}: <span className={a[k]>=7?'text-success':a[k]>=5?'text-warning':'text-danger'}>{a[k].toFixed(1)}</span>
                          </span>
                        )
                      ))}
                      {a.filler_count > 0 && <span className="text-xs text-tx-muted">{a.filler_count} fillers</span>}
                    </div>
                  </div>
                  {open ? <ChevronUp size={14} className="text-tx-muted flex-shrink-0 mt-0.5"/> : <ChevronDown size={14} className="text-tx-muted flex-shrink-0 mt-0.5"/>}
                </button>

                {open && (
                  <div className="px-5 pb-5 space-y-4 bg-bg">
                    {a.transcript && (
                      <div>
                        <p className="text-xs text-tx-muted font-medium mb-1.5 flex items-center gap-1"><MessageSquare size={11}/> Your Answer</p>
                        <p className="text-sm text-tx-muted leading-relaxed bg-bg-surface border border-bg-border rounded p-3">{a.transcript}</p>
                      </div>
                    )}
                    {a.feedback && (
                      <div>
                        <p className="text-xs text-tx-muted font-medium mb-1.5">Feedback</p>
                        <p className="text-sm text-tx leading-relaxed">{a.feedback}</p>
                      </div>
                    )}
                    {a.better_answer && (
                      <div>
                        <p className="text-xs text-accent font-medium mb-1.5 flex items-center gap-1"><Lightbulb size={11}/> Better Answer</p>
                        <p className="text-sm text-tx-muted leading-relaxed bg-accent-muted border border-accent/20 rounded p-3">{a.better_answer}</p>
                      </div>
                    )}
                    {a.missing_concepts?.length > 0 && (
                      <div>
                        <p className="text-xs text-tx-muted font-medium mb-1.5">Missing Concepts</p>
                        <div className="flex flex-wrap gap-1.5">
                          {a.missing_concepts.map(c => <Badge key={c} variant="warning">{c}</Badge>)}
                        </div>
                      </div>
                    )}
                    {a.mistakes?.length > 0 && (
                      <div>
                        <p className="text-xs text-tx-muted font-medium mb-1.5">Mistakes</p>
                        <ul className="space-y-1">
                          {a.mistakes.map((m,i) => (
                            <li key={i} className="text-xs text-danger flex items-start gap-1.5">
                              <div className="w-1 h-1 rounded-full bg-danger mt-1.5 flex-shrink-0"/>
                              {m}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      <div className="flex gap-3 mt-6">
        <Link to="/interview/setup" className="btn-primary text-sm">Start New Interview</Link>
        <Link to="/history" className="btn-secondary text-sm">View History</Link>
      </div>
    </DashboardLayout>
  )
}
