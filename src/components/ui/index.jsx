export function ScoreRing({ score, size = 80, label }) {
  const radius = (size - 12) / 2
  const circ = 2 * Math.PI * radius
  const pct = score != null ? Math.min(score / 10, 1) : 0
  const color = score == null ? '#404040' : score >= 7 ? '#22c55e' : score >= 5 ? '#f59e0b' : '#ef4444'
  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={size} height={size}>
        <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="#2a2a2a" strokeWidth={6}/>
        <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke={color} strokeWidth={6}
          strokeDasharray={circ} strokeDashoffset={circ*(1-pct)} strokeLinecap="round"
          transform={`rotate(-90 ${size/2} ${size/2})`} style={{transition:'stroke-dashoffset 0.6s ease'}}/>
        <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle"
          fontSize={size*0.22} fontWeight="600" fill={color}>
          {score != null ? score.toFixed(1) : '—'}
        </text>
      </svg>
      {label && <span className="text-xs text-tx-muted text-center">{label}</span>}
    </div>
  )
}

export function StatCard({ label, value, icon: Icon, color='text-accent', sub }) {
  return (
    <div className="bg-bg-surface border border-bg-border rounded-lg p-5">
      <div className="flex items-start justify-between mb-3">
        <p className="text-xs text-tx-muted font-medium uppercase tracking-wide">{label}</p>
        {Icon && <Icon size={14} className={`${color} mt-0.5`}/>}
      </div>
      <p className={`text-2xl font-bold ${color}`}>{value ?? '—'}</p>
      {sub && <p className="text-xs text-tx-muted mt-1">{sub}</p>}
    </div>
  )
}

const bv = {
  default:'bg-bg-elevated text-tx-muted border border-bg-border',
  success:'bg-success/10 text-success border border-success/20',
  warning:'bg-warning/10 text-warning border border-warning/20',
  danger:'bg-danger/10 text-danger border border-danger/20',
  accent:'bg-accent-muted text-accent border border-accent/20',
}
export function Badge({ children, variant='default' }) {
  return <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${bv[variant]}`}>{children}</span>
}

export function Spinner({ size=16 }) {
  return <div style={{width:size,height:size}} className="border-2 border-accent border-t-transparent rounded-full animate-spin"/>
}

export function PageLoader() {
  return <div className="flex items-center justify-center py-20"><Spinner size={24}/></div>
}

export function ErrorBanner({ message }) {
  if (!message) return null
  return <div className="bg-danger/10 border border-danger/20 rounded px-4 py-3 text-sm text-danger">{message}</div>
}

export function ScoreBar({ label, score, max=10 }) {
  const pct = score != null ? (score/max)*100 : 0
  const color = score==null?'bg-tx-subtle':score>=7?'bg-success':score>=5?'bg-warning':'bg-danger'
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-tx-muted w-36 flex-shrink-0">{label}</span>
      <div className="flex-1 h-1.5 bg-bg-elevated rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{width:`${pct}%`}}/>
      </div>
      <span className="text-xs font-medium text-tx w-8 text-right">{score!=null?score.toFixed(1):'—'}</span>
    </div>
  )
}
