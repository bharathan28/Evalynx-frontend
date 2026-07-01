import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { User, Briefcase, GraduationCap, Code, FolderOpen, Award, Upload } from 'lucide-react'
import DashboardLayout from '../components/layout/DashboardLayout'
import { Badge, PageLoader } from '../components/ui'
import { profileApi } from '../api'

const Section = ({ icon: Icon, title, children }) => (
  <div className="bg-bg-surface border border-bg-border rounded-lg p-5">
    <div className="flex items-center gap-2 mb-4">
      <Icon size={14} className="text-accent"/>
      <h3 className="text-sm font-semibold text-tx">{title}</h3>
    </div>
    {children}
  </div>
)

export default function Profile() {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    profileApi.get().then(r => setProfile(r.data.data)).catch(()=>{}).finally(()=>setLoading(false))
  }, [])

  if (loading) return <DashboardLayout title="Profile"><PageLoader/></DashboardLayout>

  if (!profile?.is_complete) return (
    <DashboardLayout title="Profile">
      <div className="bg-bg-surface border border-bg-border rounded-lg p-10 text-center max-w-md">
        <User size={28} className="text-tx-muted mx-auto mb-3"/>
        <h2 className="text-base font-semibold text-tx mb-2">No profile yet</h2>
        <p className="text-sm text-tx-muted mb-4">Upload your resume to automatically populate your profile.</p>
        <Link to="/resume-upload" className="btn-primary text-sm inline-flex items-center gap-2">
          <Upload size={13}/> Upload Resume
        </Link>
      </div>
    </DashboardLayout>
  )

  return (
    <DashboardLayout title="Profile" subtitle={`Parsed ${new Date(profile.resume_parsed_at).toLocaleDateString()}`}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl">

        <Section icon={User} title="Basic Info">
          <p className="text-base font-semibold text-tx">{profile.full_name || '—'}</p>
          <Link to="/resume-upload" className="text-xs text-accent hover:underline mt-2 inline-block">Update resume</Link>
        </Section>

        <Section icon={Code} title="Technical Skills">
          {profile.skills?.length ? (
            <div className="flex flex-wrap gap-1.5">
              {profile.skills.map(s => <Badge key={s} variant="accent">{s}</Badge>)}
            </div>
          ) : <p className="text-xs text-tx-muted">No skills extracted</p>}
        </Section>

        <Section icon={GraduationCap} title="Education">
          {profile.education?.length ? profile.education.map((e,i) => (
            <div key={i} className="mb-3 last:mb-0">
              <p className="text-sm font-medium text-tx">{e.degree} in {e.field}</p>
              <p className="text-xs text-tx-muted">{e.institution} · {e.start_year}–{e.end_year}</p>
            </div>
          )) : <p className="text-xs text-tx-muted">No education extracted</p>}
        </Section>

        <Section icon={Briefcase} title="Experience">
          {profile.experience?.length ? profile.experience.map((e,i) => (
            <div key={i} className="mb-3 last:mb-0">
              <p className="text-sm font-medium text-tx">{e.role}</p>
              <p className="text-xs text-tx-muted">{e.company} · {e.start_date}–{e.end_date}</p>
              {e.description && <p className="text-xs text-tx-muted mt-1 line-clamp-2">{e.description}</p>}
            </div>
          )) : <p className="text-xs text-tx-muted">No experience extracted</p>}
        </Section>

        <Section icon={FolderOpen} title="Projects">
          {profile.projects?.length ? profile.projects.map((p,i) => (
            <div key={i} className="mb-3 last:mb-0">
              <p className="text-sm font-medium text-tx">{p.name}</p>
              {p.technologies?.length && (
                <div className="flex flex-wrap gap-1 mt-1">
                  {p.technologies.map(t => <Badge key={t}>{t}</Badge>)}
                </div>
              )}
            </div>
          )) : <p className="text-xs text-tx-muted">No projects extracted</p>}
        </Section>

        <Section icon={Award} title="Certifications">
          {profile.certifications?.length ? (
            <div className="space-y-1">
              {profile.certifications.map(c => (
                <div key={c} className="flex items-center gap-2 text-sm text-tx">
                  <div className="w-1.5 h-1.5 rounded-full bg-accent flex-shrink-0"/>
                  {c}
                </div>
              ))}
            </div>
          ) : <p className="text-xs text-tx-muted">No certifications extracted</p>}
        </Section>
      </div>
    </DashboardLayout>
  )
}
