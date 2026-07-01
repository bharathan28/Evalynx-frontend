import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Play, Upload, Clock, BarChart3, ArrowRight, Zap } from 'lucide-react'
import DashboardLayout from '../components/layout/DashboardLayout'
import { StatCard, Badge, PageLoader } from '../components/ui'
import { analyticsApi } from '../api'
import { useAuth } from '../context/AuthContext'

const statusVariant = { completed:'success', cancelled:'warning', active:'accent', pending:'default' }

export default function Dashboard() {
  const { user } = useAuth()
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    analyticsApi.history().then(r => setHistory(r.data.data || [])).catch(()=>{}).finally(()=>setLoading(false))
  }, [])

  const completed = history.filter(h => h.interview_status === 'completed')
  const avgScore = completed.length
    ? (completed.reduce((a,h) => a + (h.overall_score||0), 0) / completed.length).toFixed(1)
    : null

  return (
    <DashboardLayout title="Dashboard" subtitle={`Welcome back, ${user?.name}`}>
      {/* Quick actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Link to="/interview/setup" className="bg-accent hover:bg-accent-hover rounded-lg p-5 flex items-center gap-4 transition-colors group">
          <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center flex-shrink-0">
            <Play size={18} className="text-white"/>
          </div>
          <div>
            <p className="font-semibold text-white text-sm">New Interview</p>
            <p className="text-xs text-white/70 mt-0.5">Start a practice session</p>
          </div>
          <ArrowRight size={15} className="ml-auto text-white/70 group-hover:translate-x-0.5 transition-transform"/>
        </Link>

        <Link to="/resume-upload" className="bg-bg-surface border border-bg-border hover:border-tx-subtle rounded-lg p-5 flex items-center gap-4 transition-colors group">
          <div className="w-10 h-10 bg-bg-elevated rounded-lg flex items-center justify-center flex-shrink-0">
            <Upload size={18} className="text-tx-muted"/>
          </div>
          <div>
            <p className="font-semibold text-tx text-sm">Upload Resume</p>
            <p className="text-xs text-tx-muted mt-0.5">Update your profile</p>
          </div>
          <ArrowRight size={15} className="ml-auto text-tx-muted group-hover:translate-x-0.5 transition-transform"/>
        </Link>

        <Link to="/history" className="bg-bg-surface border border-bg-border hover:border-tx-subtle rounded-lg p-5 flex items-center gap-4 transition-colors group">
          <div className="w-10 h-10 bg-bg-elevated rounded-lg flex items-center justify-center flex-shrink-0">
            <Clock size={18} className="text-tx-muted"/>
          </div>
          <div>
            <p className="font-semibold text-tx text-sm">View History</p>
            <p className="text-xs text-tx-muted mt-0.5">{history.length} sessions</p>
          </div>
          <ArrowRight size={15} className="ml-auto text-tx-muted group-hover:translate-x-0.5 transition-transform"/>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Sessions" value={history.length} icon={BarChart3}/>
        <StatCard label="Completed" value={completed.length} icon={Zap} color="text-success"/>
        <StatCard label="Avg Score" value={avgScore ? `${avgScore}/10` : '—'} icon={BarChart3} color="text-accent"/>
        <StatCard label="Questions Answered"
          value={history.reduce((a,h) => a+(h.completed_questions||0),0)}
          icon={Clock} color="text-warning"/>
      </div>

      {/* Recent */}
      <div className="bg-bg-surface border border-bg-border rounded-lg">
        <div className="px-5 py-4 border-b border-bg-border flex items-center justify-between">
          <h2 className="text-sm font-semibold text-tx">Recent Interviews</h2>
          <Link to="/history" className="text-xs text-accent hover:underline">View all</Link>
        </div>
        {loading ? <div className="p-6"><PageLoader/></div> : history.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm text-tx-muted">No interviews yet.</p>
            <Link to="/interview/setup" className="btn-primary text-sm mt-4 inline-flex items-center gap-2">
              <Play size={13}/> Start your first interview
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-bg-border">
            {history.slice(0,5).map(h => (
              <Link key={h.id} to={`/interview/results/${h.interview_id}`}
                className="flex items-center gap-4 px-5 py-3.5 hover:bg-bg-elevated transition-colors">
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-tx font-medium truncate">{h.job_description?.slice(0,60)}…</p>
                  <p className="text-xs text-tx-muted mt-0.5">
                    {new Date(h.interview_date).toLocaleDateString()} · {h.completed_questions}/{h.question_count} questions
                  </p>
                </div>
                <Badge variant={statusVariant[h.interview_status] || 'default'}>{h.interview_status}</Badge>
                {h.overall_score != null && (
                  <span className="text-sm font-semibold text-tx w-14 text-right">{h.overall_score}/10</span>
                )}
                <ArrowRight size={13} className="text-tx-muted flex-shrink-0"/>
              </Link>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
