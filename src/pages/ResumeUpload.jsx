import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Upload, FileText, CheckCircle, X } from 'lucide-react'
import DashboardLayout from '../components/layout/DashboardLayout'
import { ErrorBanner, Spinner } from '../components/ui'
import { profileApi } from '../api'

export default function ResumeUpload() {
  const [file, setFile] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const inputRef = useRef()
  const navigate = useNavigate()

  const pick = (f) => {
    if (!f || f.type !== 'application/pdf') { setError('Only PDF files are accepted.'); return }
    if (f.size > 10*1024*1024) { setError('File must be under 10 MB.'); return }
    setError(''); setFile(f)
  }

  const onDrop = (e) => { e.preventDefault(); setDragging(false); pick(e.dataTransfer.files[0]) }

  const upload = async () => {
    if (!file) return
    setLoading(true); setError('')
    try {
      await profileApi.uploadResume(file)
      setSuccess(true)
      setTimeout(() => navigate('/interview/setup'), 1000)
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Upload failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <DashboardLayout title="Upload Resume" subtitle="PDF only · Max 10 MB · Deleted after processing">
      <div className="max-w-lg">
        <ErrorBanner message={error}/>
        {success && (
          <div className="bg-success/10 border border-success/20 rounded px-4 py-3 text-sm text-success flex items-center gap-2 mb-4">
            <CheckCircle size={14}/> Resume processed successfully! Redirecting…
          </div>
        )}

        {/* Drop zone */}
        <div
          onDragOver={(e)=>{e.preventDefault();setDragging(true)}}
          onDragLeave={()=>setDragging(false)}
          onDrop={onDrop}
          onClick={()=>inputRef.current?.click()}
          className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors mt-4 ${
            dragging ? 'border-accent bg-accent-muted' : 'border-bg-border hover:border-tx-subtle'
          }`}
        >
          <input ref={inputRef} type="file" accept=".pdf" className="hidden" onChange={e=>pick(e.target.files[0])}/>
          <Upload size={28} className="text-tx-muted mx-auto mb-3"/>
          <p className="text-sm font-medium text-tx">Drag & drop your resume</p>
          <p className="text-xs text-tx-muted mt-1">or click to browse · PDF only</p>
        </div>

        {/* Selected file */}
        {file && (
          <div className="mt-4 bg-bg-surface border border-bg-border rounded-lg px-4 py-3 flex items-center gap-3">
            <FileText size={16} className="text-accent flex-shrink-0"/>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-tx truncate">{file.name}</p>
              <p className="text-xs text-tx-muted">{(file.size/1024).toFixed(0)} KB</p>
            </div>
            <button onClick={e=>{e.stopPropagation();setFile(null)}} className="text-tx-muted hover:text-danger transition-colors">
              <X size={14}/>
            </button>
          </div>
        )}

        <button onClick={upload} disabled={!file||loading||success}
          className="btn-primary w-full mt-4 flex items-center justify-center gap-2 py-2.5">
          {loading ? <><Spinner size={14}/> Processing resume…</> : 'Upload & Analyse'}
        </button>

        <p className="text-xs text-tx-muted mt-3 text-center">
          Your PDF is deleted from our servers immediately after text extraction.
        </p>
      </div>
    </DashboardLayout>
  )
}
