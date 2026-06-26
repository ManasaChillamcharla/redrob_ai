import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { uploadJobText, uploadCandidates, runRanking } from '../api'
import { Upload, FileJson, Loader2, CheckCircle2, AlertCircle, Briefcase, Users, Rocket } from 'lucide-react'

function Alert({ type, message }) {
  const isOk = type === 'ok'
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 8, marginTop: 12,
      padding: '10px 14px', borderRadius: 10, fontSize: 13,
      background: isOk ? 'rgba(74,222,128,0.08)' : 'rgba(248,113,113,0.08)',
      border: `1px solid ${isOk ? 'rgba(74,222,128,0.2)' : 'rgba(248,113,113,0.2)'}`,
      color: isOk ? '#4ade80' : '#f87171',
    }}>
      {isOk ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
      {message}
    </div>
  )
}

function StepHeader({ number, icon: Icon, color, title, subtitle }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 24 }}>
      <div style={{
        width: 44, height: 44, borderRadius: 12, flexShrink: 0,
        background: `${color}18`, border: `1px solid ${color}35`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon size={20} color={color} />
      </div>
      <div>
        <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>Step {number}</div>
        <div style={{ fontSize: 17, fontWeight: 700, color: '#f1f5f9' }}>{title}</div>
        {subtitle && <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{subtitle}</div>}
      </div>
    </div>
  )
}

export default function UploadPage() {
  const navigate = useNavigate()
  const [jd, setJd] = useState({ title: '', company: '', description: '', required_skills: '', preferred_skills: '', experience_required: '', industry: '' })
  const [candidateFile, setCandidateFile] = useState(null)
  const [jdStatus, setJdStatus] = useState(null)
  const [candStatus, setCandStatus] = useState(null)
  const [rankStatus, setRankStatus] = useState(null)
  const [loading, setLoading] = useState('')

  const set = (key) => (e) => setJd(p => ({ ...p, [key]: e.target.value }))

  const handleJdSubmit = async (e) => {
    e.preventDefault()
    setLoading('jd')
    setJdStatus(null)
    try {
      const payload = {
        ...jd,
        required_skills: jd.required_skills.split(',').map(s => s.trim()).filter(Boolean),
        preferred_skills: jd.preferred_skills.split(',').map(s => s.trim()).filter(Boolean),
        experience_required: parseFloat(jd.experience_required) || 0,
      }
      await uploadJobText(payload)
      setJdStatus({ type: 'ok', message: `Job description "${jd.title}" uploaded successfully.` })
    } catch (err) {
      setJdStatus({ type: 'err', message: err.response?.data?.detail || 'Failed to upload job description.' })
    } finally { setLoading('') }
  }

  const handleCandidateUpload = async () => {
    if (!candidateFile) return
    setLoading('cand')
    setCandStatus(null)
    try {
      const res = await uploadCandidates(candidateFile)
      setCandStatus({ type: 'ok', message: `${res.data.count} candidates loaded and indexed in FAISS.` })
    } catch (err) {
      setCandStatus({ type: 'err', message: err.response?.data?.detail || 'Failed to upload candidates.' })
    } finally { setLoading('') }
  }

  const handleRank = async () => {
    setLoading('rank')
    setRankStatus(null)
    try {
      await runRanking()
      setRankStatus({ type: 'ok', message: 'AI ranking complete! Redirecting to results...' })
      setTimeout(() => navigate('/rankings'), 1500)
    } catch (err) {
      setRankStatus({ type: 'err', message: err.response?.data?.detail || 'Ranking failed. Upload JD and candidates first.' })
    } finally { setLoading('') }
  }

  const inputStyle = {
    width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.09)',
    borderRadius: 10, padding: '10px 14px', color: '#f1f5f9', fontSize: 14,
    outline: 'none', transition: 'border-color 0.2s',
    fontFamily: 'inherit',
  }

  const labelStyle = { fontSize: 12, color: '#94a3b8', fontWeight: 600, display: 'block', marginBottom: 6 }

  return (
    <div style={{ maxWidth: 860, margin: '0 auto', padding: '48px 24px' }}>
      <div style={{ marginBottom: 36 }}>
        <h1 style={{ fontSize: 32, fontWeight: 900, color: 'white', letterSpacing: '-1px', marginBottom: 6 }}>Upload & Configure</h1>
        <p style={{ color: '#64748b', fontSize: 15 }}>Set up your AI ranking pipeline in 3 steps.</p>
      </div>

      {/* STEP 1 — Job Description */}
      <div className="step-card" style={{ marginBottom: 20 }}>
        <StepHeader number={1} icon={Briefcase} color="#818cf8" title="Job Description" subtitle="Define the role you're hiring for" />
        <form onSubmit={handleJdSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
            <div>
              <label style={labelStyle}>Job Title *</label>
              <input style={inputStyle} value={jd.title} onChange={set('title')} placeholder="e.g. Senior ML Engineer" required
                onFocus={e => e.target.style.borderColor = 'rgba(99,102,241,0.6)'}
                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.09)'} />
            </div>
            <div>
              <label style={labelStyle}>Company</label>
              <input style={inputStyle} value={jd.company} onChange={set('company')} placeholder="e.g. Acme Corp"
                onFocus={e => e.target.style.borderColor = 'rgba(99,102,241,0.6)'}
                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.09)'} />
            </div>
          </div>

          <div style={{ marginBottom: 14 }}>
            <label style={labelStyle}>Job Description *</label>
            <textarea style={{ ...inputStyle, minHeight: 130, resize: 'vertical' }}
              value={jd.description} onChange={set('description')}
              placeholder="Paste the full job description here..."
              required
              onFocus={e => e.target.style.borderColor = 'rgba(99,102,241,0.6)'}
              onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.09)'} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
            <div>
              <label style={labelStyle}>Required Skills <span style={{ color: '#64748b', fontWeight: 400 }}>(comma-separated)</span></label>
              <input style={inputStyle} value={jd.required_skills} onChange={set('required_skills')} placeholder="Python, FastAPI, PyTorch, RAG"
                onFocus={e => e.target.style.borderColor = 'rgba(99,102,241,0.6)'}
                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.09)'} />
            </div>
            <div>
              <label style={labelStyle}>Preferred Skills</label>
              <input style={inputStyle} value={jd.preferred_skills} onChange={set('preferred_skills')} placeholder="AWS, FAISS, LangChain"
                onFocus={e => e.target.style.borderColor = 'rgba(99,102,241,0.6)'}
                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.09)'} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 20 }}>
            <div>
              <label style={labelStyle}>Min Experience (years)</label>
              <input type="number" min="0" max="30" style={inputStyle} value={jd.experience_required} onChange={set('experience_required')} placeholder="5"
                onFocus={e => e.target.style.borderColor = 'rgba(99,102,241,0.6)'}
                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.09)'} />
            </div>
            <div>
              <label style={labelStyle}>Industry</label>
              <input style={inputStyle} value={jd.industry} onChange={set('industry')} placeholder="Technology / AI / Fintech"
                onFocus={e => e.target.style.borderColor = 'rgba(99,102,241,0.6)'}
                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.09)'} />
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={loading === 'jd'}>
            {loading === 'jd' ? <><Loader2 size={15} className="animate-spin" /> Uploading...</> : <><Upload size={15} /> Upload Job Description</>}
          </button>
          {jdStatus && <Alert {...jdStatus} />}
        </form>
      </div>

      {/* STEP 2 — Candidates */}
      <div className="step-card" style={{ marginBottom: 20 }}>
        <StepHeader number={2} icon={Users} color="#34d399" title="Candidate Dataset" subtitle="Upload JSON or JSONL file following the Redrob schema" />

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <label style={{
            display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer',
            background: 'rgba(255,255,255,0.04)', border: '1px dashed rgba(255,255,255,0.12)',
            borderRadius: 10, padding: '10px 18px', transition: 'all 0.2s',
          }}>
            <FileJson size={18} color="#34d399" />
            <span style={{ fontSize: 13, color: candidateFile ? '#f1f5f9' : '#64748b' }}>
              {candidateFile ? candidateFile.name : 'Choose .json or .jsonl file'}
            </span>
            <input type="file" accept=".json,.jsonl" style={{ display: 'none' }} onChange={e => setCandidateFile(e.target.files[0])} />
          </label>

          <button className="btn-primary" style={{ background: 'linear-gradient(135deg,#059669,#34d399)' }}
            onClick={handleCandidateUpload} disabled={!candidateFile || loading === 'cand'}>
            {loading === 'cand' ? <><Loader2 size={15} className="animate-spin" /> Indexing...</> : <><Upload size={15} /> Upload & Index</>}
          </button>
        </div>

        <p style={{ fontSize: 12, color: '#475569', marginTop: 10 }}>
          Sample file: <code style={{ color: '#818cf8' }}>backend/data/sample_candidates.json</code>
        </p>
        {candStatus && <Alert {...candStatus} />}
      </div>

      {/* STEP 3 — Run Ranking */}
      <div className="step-card" style={{ background: 'rgba(99,102,241,0.04)', borderColor: 'rgba(99,102,241,0.15)' }}>
        <StepHeader number={3} icon={Rocket} color="#f472b6" title="Run AI Ranking" subtitle="Execute the full pipeline: embeddings → FAISS retrieval → hybrid re-ranking → AI explanations" />

        <button
          onClick={handleRank}
          disabled={loading === 'rank'}
          style={{
            display: 'flex', alignItems: 'center', gap: 10,
            background: loading === 'rank' ? 'rgba(99,102,241,0.3)' : 'linear-gradient(135deg,#6366f1,#8b5cf6,#ec4899)',
            color: 'white', padding: '14px 32px', borderRadius: 12,
            fontSize: 16, fontWeight: 700, border: 'none', cursor: loading === 'rank' ? 'not-allowed' : 'pointer',
            boxShadow: loading === 'rank' ? 'none' : '0 8px 32px rgba(99,102,241,0.35)',
            transition: 'all 0.2s',
          }}
        >
          {loading === 'rank'
            ? <><Loader2 size={20} className="animate-spin" /> Running AI Pipeline...</>
            : <><Rocket size={20} /> Run AI Ranking</>
          }
        </button>

        {loading === 'rank' && (
          <div style={{ marginTop: 16, fontSize: 13, color: '#64748b' }}>
            Building embeddings, searching FAISS index, computing hybrid scores, generating explanations...
          </div>
        )}
        {rankStatus && <Alert {...rankStatus} />}
      </div>
    </div>
  )
}
