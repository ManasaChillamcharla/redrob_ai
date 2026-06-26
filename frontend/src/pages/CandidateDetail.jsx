import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getCandidate } from '../api'
import { ArrowLeft, Briefcase, GraduationCap, Award, Globe, Activity, Loader2, MapPin, Clock, CheckCircle, Star } from 'lucide-react'
import ScoreBar from '../components/ScoreBar'

const SCORE_COLORS = {
  semantic: '#6366f1', technical: '#22d3ee', career: '#f59e0b',
  experience: '#10b981', behavior: '#ec4899', education: '#8b5cf6', certifications: '#f97316',
}

function Card({ children, style = {} }) {
  return (
    <div className="glass" style={{ borderRadius: 16, padding: '20px 24px', ...style }}>
      {children}
    </div>
  )
}

function SectionTitle({ icon: Icon, color = '#818cf8', title }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
      <Icon size={15} color={color} />
      <span style={{ fontSize: 11, fontWeight: 700, color, textTransform: 'uppercase', letterSpacing: 1 }}>{title}</span>
    </div>
  )
}

export default function CandidateDetail() {
  const { id } = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getCandidate(id)
      .then(r => setData(r.data))
      .catch(e => setError(e.response?.data?.detail || 'Candidate not found.'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', gap: 14 }}>
      <Loader2 size={36} color="#6366f1" className="animate-spin" />
    </div>
  )

  if (error) return (
    <div style={{ textAlign: 'center', padding: '80px 24px', color: '#f87171' }}>{error}</div>
  )

  const { profile: p, ranking: r } = data
  const sig = p.redrob_signals || {}
  const score = r ? Math.round(r.final_score * 100) : null
  const scoreColor = score >= 80 ? '#4ade80' : score >= 60 ? '#fbbf24' : '#f87171'

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '36px 24px' }}>
      {/* Back */}
      <Link to="/rankings" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#475569', textDecoration: 'none', fontSize: 13, marginBottom: 24, fontWeight: 500 }}
        onMouseEnter={e => e.currentTarget.style.color = '#94a3b8'}
        onMouseLeave={e => e.currentTarget.style.color = '#475569'}>
        <ArrowLeft size={14} /> Back to Rankings
      </Link>

      {/* Profile Header */}
      <Card style={{ marginBottom: 16, background: 'rgba(99,102,241,0.04)', borderColor: 'rgba(99,102,241,0.12)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 20, flexWrap: 'wrap' }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <div style={{
                width: 52, height: 52, borderRadius: 14, flexShrink: 0,
                background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 20, fontWeight: 800, color: 'white',
              }}>
                {(p.name || 'U')[0].toUpperCase()}
              </div>
              <div>
                <h1 style={{ fontSize: 26, fontWeight: 900, color: 'white', letterSpacing: '-0.5px', margin: 0 }}>{p.name}</h1>
                <p style={{ color: '#818cf8', fontSize: 14, margin: 0, fontWeight: 600 }}>
                  {p.current_title}{p.current_company ? ` · ${p.current_company}` : ''}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 12 }}>
              {p.location && <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: '#64748b' }}><MapPin size={12} /> {p.location}</span>}
              {p.years_of_experience > 0 && <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: '#64748b' }}><Briefcase size={12} /> {p.years_of_experience} years exp.</span>}
              {sig.open_to_work && <span style={{ fontSize: 12, fontWeight: 600, color: '#4ade80', background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.2)', borderRadius: 99, padding: '2px 10px' }}>Open to Work</span>}
              {sig.verified_profile && <span style={{ fontSize: 12, fontWeight: 600, color: '#60a5fa', background: 'rgba(96,165,250,0.1)', border: '1px solid rgba(96,165,250,0.2)', borderRadius: 99, padding: '2px 10px' }}>✓ Verified</span>}
              {sig.notice_period_days && <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#f59e0b' }}><Clock size={11} /> {sig.notice_period_days}d notice</span>}
            </div>

            {p.headline && <p style={{ fontSize: 14, color: '#94a3b8', marginTop: 12, fontStyle: 'italic' }}>{p.headline}</p>}
            {p.summary && <p style={{ fontSize: 13, color: '#64748b', marginTop: 8, lineHeight: 1.7, maxWidth: 700 }}>{p.summary}</p>}
          </div>

          {r && (
            <div style={{ textAlign: 'center', flexShrink: 0 }}>
              <div style={{
                width: 90, height: 90, borderRadius: '50%',
                background: `conic-gradient(${scoreColor} ${score * 3.6}deg, rgba(255,255,255,0.06) 0deg)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                position: 'relative',
              }}>
                <div style={{
                  width: 74, height: 74, borderRadius: '50%', background: '#0d0d20',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                }}>
                  <span style={{ fontSize: 22, fontWeight: 900, color: scoreColor }}>{score}</span>
                  <span style={{ fontSize: 10, color: '#475569' }}>score</span>
                </div>
              </div>
              <div style={{ marginTop: 8, fontSize: 22, fontWeight: 900, color: '#64748b' }}>#{r.rank}</div>
            </div>
          )}
        </div>
      </Card>

      {/* AI Explanation */}
      {r && (
        <Card style={{ marginBottom: 16, background: 'rgba(99,102,241,0.03)', borderColor: 'rgba(99,102,241,0.15)' }}>
          <SectionTitle icon={Star} color="#fbbf24" title="AI Recruiter Recommendation" />
          <p style={{ fontSize: 14, color: '#94a3b8', lineHeight: 1.75 }}>{r.reason}</p>
        </Card>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Score Breakdown */}
        {r && (
          <Card>
            <SectionTitle icon={Activity} color="#6366f1" title="Score Breakdown" />
            {Object.entries(r.score_breakdown).filter(([k]) => k !== 'final').map(([k, v]) => (
              <ScoreBar key={k} label={k.charAt(0).toUpperCase() + k.slice(1)} value={v} color={SCORE_COLORS[k]} />
            ))}
          </Card>
        )}

        {/* Behavioral Signals */}
        <Card>
          <SectionTitle icon={Activity} color="#ec4899" title="Behavioral Signals" />
          {[
            { label: 'Profile Completeness', value: sig.profile_completeness },
            { label: 'GitHub Activity', value: sig.github_activity_score },
            { label: 'Recruiter Response Rate', value: sig.recruiter_response_rate },
            { label: 'Interview Completion', value: sig.interview_completion_rate },
            { label: 'Skill Assessment Score', value: sig.skill_assessment_score },
          ].map(({ label, value }) => (
            <ScoreBar key={label} label={label} value={value || 0} color="#ec4899" />
          ))}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 14 }}>
            {sig.endorsements_count > 0 && <span className="tag" style={{ color: '#a78bfa', background: 'rgba(167,139,250,0.1)', border: '1px solid rgba(167,139,250,0.2)' }}>{sig.endorsements_count} endorsements</span>}
            {sig.saved_by_recruiters > 0 && <span className="tag" style={{ color: '#f472b6', background: 'rgba(244,114,182,0.1)', border: '1px solid rgba(244,114,182,0.2)' }}>Saved by {sig.saved_by_recruiters} recruiters</span>}
            {sig.connections_count > 0 && <span className="tag">{sig.connections_count} connections</span>}
          </div>
        </Card>

        {/* Career History */}
        <Card>
          <SectionTitle icon={Briefcase} color="#f59e0b" title="Career History" />
          {(p.career_history || []).length === 0
            ? <p style={{ color: '#475569', fontSize: 13 }}>No career history available.</p>
            : (p.career_history || []).map((job, i) => (
              <div key={i} style={{ display: 'flex', gap: 12, marginBottom: i < p.career_history.length - 1 ? 20 : 0 }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: job.is_current ? '#4ade80' : '#334155', border: '2px solid', borderColor: job.is_current ? '#4ade80' : '#475569', marginTop: 3 }} />
                  {i < p.career_history.length - 1 && <div style={{ width: 2, flex: 1, background: 'rgba(255,255,255,0.06)', marginTop: 4 }} />}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 14, color: '#f1f5f9' }}>{job.title}</div>
                  <div style={{ fontSize: 13, color: '#818cf8', fontWeight: 600 }}>{job.company}</div>
                  <div style={{ fontSize: 11, color: '#475569', margin: '2px 0 6px' }}>
                    {job.start_date} – {job.is_current ? 'Present' : job.end_date || ''}
                  </div>
                  {job.description && <p style={{ fontSize: 12, color: '#64748b', lineHeight: 1.6, margin: 0 }}>{job.description}</p>}
                </div>
              </div>
            ))
          }
        </Card>

        {/* Education */}
        <Card>
          <SectionTitle icon={GraduationCap} color="#34d399" title="Education" />
          {(p.education || []).length === 0
            ? <p style={{ color: '#475569', fontSize: 13 }}>No education listed.</p>
            : (p.education || []).map((edu, i) => (
              <div key={i} style={{ marginBottom: 14 }}>
                <div style={{ fontWeight: 700, fontSize: 14, color: '#f1f5f9' }}>{edu.degree} {edu.field && `in ${edu.field}`}</div>
                <div style={{ fontSize: 13, color: '#34d399' }}>{edu.institution}</div>
                {edu.graduation_year && <div style={{ fontSize: 11, color: '#475569' }}>{edu.graduation_year}</div>}
              </div>
            ))
          }
        </Card>

        {/* Skills */}
        <Card>
          <SectionTitle icon={CheckCircle} color="#22d3ee" title="Skills" />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
            {(p.skills || []).length === 0
              ? <p style={{ color: '#475569', fontSize: 13 }}>No skills listed.</p>
              : (p.skills || []).map(s => (
                <span key={s} className="tag">{s}</span>
              ))
            }
          </div>
        </Card>

        {/* Certifications & Languages */}
        <Card>
          <SectionTitle icon={Award} color="#f97316" title="Certifications & Languages" />
          {(p.certifications || []).length === 0 && (p.languages || []).length === 0
            ? <p style={{ color: '#475569', fontSize: 13 }}>None listed.</p>
            : <>
              {(p.certifications || []).map((c, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                  <span style={{ fontSize: 16 }}>🏅</span>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#f1f5f9' }}>{c.name}</div>
                    <div style={{ fontSize: 11, color: '#64748b' }}>{c.issuer}{c.year ? ` · ${c.year}` : ''}</div>
                  </div>
                </div>
              ))}
              {(p.languages || []).length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12 }}>
                  <Globe size={14} color="#94a3b8" />
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {p.languages.map(l => <span key={l} className="tag" style={{ color: '#94a3b8' }}>{l}</span>)}
                  </div>
                </div>
              )}
            </>
          }
        </Card>
      </div>
    </div>
  )
}
