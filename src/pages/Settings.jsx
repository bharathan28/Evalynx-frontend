import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut, Trash2 } from 'lucide-react'
import DashboardLayout from '../components/layout/DashboardLayout'
import { useAuth } from '../context/AuthContext'
import { ErrorBanner } from '../components/ui'

export default function Settings() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [confirm, setConfirm] = useState(false)

  const handleLogout = async () => { await logout(); navigate('/login') }

  return (
    <DashboardLayout title="Settings">
      <div className="max-w-lg space-y-4">
        {/* Account info */}
        <div className="bg-bg-surface border border-bg-border rounded-lg p-5">
          <h3 className="text-sm font-semibold text-tx mb-4">Account</h3>
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-tx-muted">Name</span>
              <span className="text-tx">{user?.name}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-tx-muted">Email</span>
              <span className="text-tx">{user?.email}</span>
            </div>
          </div>
        </div>

        {/* Session */}
        <div className="bg-bg-surface border border-bg-border rounded-lg p-5">
          <h3 className="text-sm font-semibold text-tx mb-4">Session</h3>
          <button onClick={handleLogout}
            className="flex items-center gap-2 text-sm text-tx-muted hover:text-danger transition-colors">
            <LogOut size={14}/> Sign out of this account
          </button>
        </div>

        {/* Privacy */}
        <div className="bg-bg-surface border border-bg-border rounded-lg p-5">
          <h3 className="text-sm font-semibold text-tx mb-2">Privacy</h3>
          <p className="text-xs text-tx-muted leading-relaxed">
            Uploaded resume PDFs are deleted immediately after text extraction. Interview videos are deleted immediately after transcription. Only structured analytical data is stored permanently.
          </p>
        </div>
      </div>
    </DashboardLayout>
  )
}
