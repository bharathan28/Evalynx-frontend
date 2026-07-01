import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Play, ArrowRight } from 'lucide-react'
import DashboardLayout from '../components/layout/DashboardLayout'
import { Badge, PageLoader } from '../components/ui'
import { analyticsApi } from '../api'

const v = { completed:'success', cancelled:'warning', active:'accent', pending:'default' }

export default function History() {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    analyticsApi.history().then(r => setHistory(r.data.data||[])).catch(()=>{}).finally(()=>setLoading(false))
  }, [])

  return (
    <DashboardLayout title="Interview History" subtitle="All past assessment sessions">
      {loading ? <PageLoader/> : history.length === 0 ? (
        <div className="bg-bg-surface border border-bg-border rounded-lg p-12 text-center max-w-md">
          <Play size={24} className="text-tx-muted mx-auto mb-3"/>
          <p className="text-sm font-medium text-tx mb-1">No interviews yet</p>
          <p className="text-xs text-tx-muted mb-4">Start a session to see your results here.</p>
          <Link to="/interview/setup" className="btn-primary text-sm inline-flex items-center gap-2">
            <Play size={12}/> Start Interview
          </Link>
        </div>
      ) : (
        <div className="bg-bg-surface border border-bg-border rounded-lg overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-bg-border">
                {['Date','Role / Job Description','Questions','Score','Status',''].map(h => (
                  <th key={h} className="text-left text-xs text-tx-muted font-medium px-5 py-3 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-bg-border">
              {history.map(h => (
                <tr key={h.id} className="hover:bg-bg-elevated transition-colors">
                  <td className="px-5 py-3.5 text-xs text-tx-muted whitespace-nowrap">
                    {new Date(h.interview_date).toLocaleDateString('en-GB', {day:'2-digit',month:'short',year:'numeric'})}
                  </td>
                  <td className="px-5 py-3.5 max-w-xs">
                    <p className="text-sm text-tx truncate">{h.job_description?.slice(0,60)}…</p>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-tx-muted whitespace-nowrap">
                    {h.completed_questions}/{h.question_count}
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    {h.overall_score != null ? (
                      <span className={`text-sm font-semibold ${h.overall_score>=7?'text-success':h.overall_score>=5?'text-warning':'text-danger'}`}>
                        {h.overall_score.toFixed(1)}/10
                      </span>
                    ) : <span className="text-xs text-tx-muted">—</span>}
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge variant={v[h.interview_status]||'default'}>{h.interview_status}</Badge>
                  </td>
                  <td className="px-5 py-3.5">
                    <Link to={`/interview/results/${h.interview_id}`}
                      className="flex items-center gap-1 text-xs text-accent hover:underline whitespace-nowrap">
                      View results <ArrowRight size={11}/>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  )
}
