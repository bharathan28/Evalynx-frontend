import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center text-center px-4">
      <div>
        <p className="text-6xl font-bold text-bg-border mb-4">404</p>
        <h1 className="text-xl font-semibold text-tx mb-2">Page not found</h1>
        <p className="text-sm text-tx-muted mb-6">The page you're looking for doesn't exist.</p>
        <Link to="/dashboard" className="btn-primary text-sm">Go to Dashboard</Link>
      </div>
    </div>
  )
}
