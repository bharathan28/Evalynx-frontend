import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Zap } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { ErrorBanner, Spinner } from '../components/ui'

export default function Register() {
  const [form, setForm] = useState({ name:'', email:'', password:'', passwordConfirm:'' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    if (form.password !== form.passwordConfirm) { setError('Passwords do not match.'); return }
    setError('')
    setLoading(true)
    try {
      await register(form.name, form.email, form.password, form.passwordConfirm)
      navigate('/resume-upload')
    } catch (err) {
      const detail = err.response?.data?.error?.detail
      if (typeof detail === 'object') {
        setError(Object.values(detail).flat()[0])
      } else {
        setError(err.response?.data?.error?.message || 'Registration failed.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-10 h-10 bg-accent rounded-lg flex items-center justify-center mx-auto mb-4">
            <Zap size={18} className="text-white"/>
          </div>
          <h1 className="text-xl font-bold text-tx">Create account</h1>
          <p className="text-sm text-tx-muted mt-1">Start your AI interview preparation</p>
        </div>

        <div className="bg-bg-surface border border-bg-border rounded-lg p-6">
          <form onSubmit={submit} className="space-y-4">
            <ErrorBanner message={error}/>
            <div>
              <label className="label">Full name</label>
              <input className="input" placeholder="Jane Doe" value={form.name} onChange={set('name')} required/>
            </div>
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} required/>
            </div>
            <div>
              <label className="label">Password</label>
              <input className="input" type="password" placeholder="Min. 8 characters" value={form.password} onChange={set('password')} required/>
            </div>
            <div>
              <label className="label">Confirm password</label>
              <input className="input" type="password" placeholder="••••••••" value={form.passwordConfirm} onChange={set('passwordConfirm')} required/>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-2.5">
              {loading ? <Spinner size={14}/> : 'Create account'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-tx-muted mt-4">
          Already have an account?{' '}
          <Link to="/login" className="text-accent hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
