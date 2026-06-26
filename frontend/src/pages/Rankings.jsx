import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { getRankings, downloadSubmission } from '../api'
import { Search, Download, Loader2, ChevronUp, ChevronDown, Trophy, ExternalLink, ChevronRight } from 'lucide-react'
import ScoreBar from '../components/ScoreBar'

const SCORE_COLORS = {
  semantic: '#6366f1', technical: '#22d3ee', career: '#f59e0b',
  experience: '#10b981', behavior: '#ec4899', education: '#8b5cf6', certifications: '#f97316',
}

function ScorePill({ score }) {
  const pct = Math.round((score || 0) * 100)
  const color = pct >= 80 ? '#4ade80' : pct >= 60 ? '#fbbf24' : '#f87171'
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      width: 52, height: 52, borderRadius: '50%',
      background: `${color}18`, border: `2px solid ${color}55`,
      fontWeight: 800, fontSize: 15, color,
    }}>
      {pct}
    </div>
  )
}

function RankBadge({ rank }) {
  if (rank === 1) return <span style={{ fontSize: 20 }}>🥇</span>
  if (rank === 2) return <span style={{ fontSize: 20 }}>🥈</span>
  if (rank === 3) return <span style={{ fontSize: 20 }}>🥉</span>
  return <span style={{ color: '#64748b', fontWeight: 700, fontSize: 14 }}>#{rank}</span>
}

export default function Rankings() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState('rank')
  const [sortDir, setSortDir] = useState('asc')
  const [expanded, setExpanded] = useState(null)
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    getRankings()
      .then(r => setData(r.data))
      .catch(e => setError(e.response?.data?.detail || 'No rankings yet. Go to Upload and run the AI pipeline first.'))
      .finally(() => setLoading(false))
  }, [])

  const candidates = useMemo(() => {
    if (!data) return []
    let list = [...data.ranked_candidates]
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(c =>
        c.name.toLowerCase().includes(q) ||
        c.current_title.toLowerCase().includes(q) ||
        c.current_company.toLowerCase().includes(q) ||
        (c.skills || []).some(s => s.toLowerCase().includes(q))
      )
    }
    list.sort((a, b) => {
      const av = a[sortKey], bv = b[sortKey]
      if (typeof av === 'string') return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av)
      return sortDir === 'asc' ? av - bv : bv - av
    })
    return list
  }, [data, search, sortKey, sortDir])

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('asc') }
  }

  const handleDownload = async () => {
    setDownloading(true)
    try {
      const res = await downloadSubmission()
      const url = URL.createObjectURL(res.data)
      const a = document.createElement('a')
      a.href = url; a.download = 'submission.csv'; a.click()
      URL.revokeObjectURL(url)
    } finally { setDownloading(false) }
  }

  if (loading) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', gap: 16 }}>
      <Loader2 size={40} color="#6366f1" className="animate-spin" />
      <p style={{ color: '#64748b' }}>Loading rankings...</p>
    </div>
  )

  if (error) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', gap: 16, textAlign: 'center', padding: 24 }}>
      <Trophy size={48} color="#1e1e3a" />
      <p style={{ color: '#f87171', fontSize: 15 }}>{error}</p>
      <Link to="/upload" className="btn-primary">Go to Upload</Link>
    </div>
  )

  const SortBtn = ({ k, label }) => (
    <button onClick={() => toggleSort(k)} style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer', color: sortKey === k ? '#a5b4fc' : '#64748b', fontSize: 12, fontWeight: 600, padding: 0 }}>
      {label}
      {sortKey === k ? (sortDir === 'asc' ? <ChevronUp size={13} /> : <ChevronDown size={13} />) : <ChevronUp size={13} style={{ opacity: 0.2 }} />}
    </button>
  )

  return (
    <div style={{ maxWidth: 1300, margin: '0 auto', padding: '40px 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 30, fontWeight: 900, color: 'white', letterSpacing: '-1px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <Trophy size={28} color="#fbbf24" /> AI Rankings
          </h1>
          <p style={{ color: '#64748b', marginTop: 4, fontSize: 14 }}>
            <strong style={{ color: '#a5b4fc' }}>{data.total_candidates_processed}</strong> candidates processed ·{' '}
            <strong style={{ color: '#4ade80' }}>{data.ranked_candidates.length}</strong> ranked ·{' '}
            <span style={{ color: '#94a3b8' }}>{data.job_title}</span>
          </p>
        </div>
        <button onClick={handleDownload} disabled={downloading} className="btn-primary">
          {downloading ? <Loader2 size={15} className="animate-spin" /> : <Download size={15} />}
          Download submission.csv
        </button>
      </div>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: 20 }}>
        <Search size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#475569' }} />
        <input
          className="input"
          style={{ paddingLeft: 40, borderRadius: 12 }}
          placeholder="Search by name, title, company, or skill..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="glass" style={{ borderRadius: 16, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
              {[
                { key: 'rank', label: 'Rank', w: 60 },
                { key: 'name', label: 'Candidate', w: 200 },
                { key: 'final_score', label: 'Score', w: 80 },
                { key: 'years_of_experience', label: 'Exp', w: 60 },
                { key: 'current_company', label: 'Company', w: 140 },
                { key: null, label: 'Skills', w: 200 },
                { key: null, label: '', w: 80 },
              ].map(col => (
                <th key={col.label} style={{ padding: '14px 16px', textAlign: 'left', width: col.w, color: '#475569', fontWeight: 600 }}>
                  {col.key ? <SortBtn k={col.key} label={col.label} /> : <span style={{ fontSize: 12, color: '#475569' }}>{col.label}</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {candidates.map(c => (
              <>
                <tr key={c.candidate_id} className="table-row">
                  <td style={{ padding: '16px', textAlign: 'center' }}><RankBadge rank={c.rank} /></td>
                  <td style={{ padding: '16px' }}>
                    <Link to={`/candidate/${c.candidate_id}`} style={{ color: '#f1f5f9', fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}
                      onMouseEnter={e => e.currentTarget.style.color = '#a5b4fc'}
                      onMouseLeave={e => e.currentTarget.style.color = '#f1f5f9'}>
                      {c.name}
                    </Link>
                    <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{c.current_title}</div>
                  </td>
                  <td style={{ padding: '16px' }}><ScorePill score={c.final_score} /></td>
                  <td style={{ padding: '16px', color: '#94a3b8' }}>{c.years_of_experience}y</td>
                  <td style={{ padding: '16px', color: '#94a3b8', fontSize: 12 }}>{c.current_company || '—'}</td>
                  <td style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                      {(c.skills || []).slice(0, 4).map(s => (
                        <span key={s} className="tag">{s}</span>
                      ))}
                      {(c.skills || []).length > 4 && <span style={{ fontSize: 11, color: '#475569' }}>+{c.skills.length - 4}</span>}
                    </div>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <button
                      onClick={() => setExpanded(expanded === c.candidate_id ? null : c.candidate_id)}
                      style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer', color: '#6366f1', fontSize: 12, fontWeight: 600 }}>
                      {expanded === c.candidate_id ? 'Close' : 'Details'}
                      <ChevronRight size={12} style={{ transform: expanded === c.candidate_id ? 'rotate(90deg)' : 'rotate(0)', transition: 'transform 0.2s' }} />
                    </button>
                  </td>
                </tr>

                {expanded === c.candidate_id && (
                  <tr key={`${c.candidate_id}-detail`}>
                    <td colSpan={7} style={{ background: 'rgba(99,102,241,0.04)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                      <div style={{ padding: '20px 24px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28 }}>
                        <div>
                          <h4 style={{ fontSize: 11, fontWeight: 700, color: '#6366f1', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 14 }}>Score Breakdown</h4>
                          {Object.entries(c.score_breakdown).filter(([k]) => k !== 'final').map(([k, v]) => (
                            <ScoreBar key={k} label={k.charAt(0).toUpperCase() + k.slice(1)} value={v} color={SCORE_COLORS[k]} />
                          ))}
                        </div>
                        <div>
                          <h4 style={{ fontSize: 11, fontWeight: 700, color: '#6366f1', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 14 }}>AI Explanation</h4>
                          <p style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.7 }}>{c.reason}</p>
                          <Link to={`/candidate/${c.candidate_id}`} style={{
                            display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 14,
                            fontSize: 12, color: '#818cf8', textDecoration: 'none', fontWeight: 600,
                          }}>
                            View full profile <ExternalLink size={12} />
                          </Link>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </>
            ))}
          </tbody>
        </table>

        {candidates.length === 0 && (
          <div style={{ textAlign: 'center', padding: '48px 24px', color: '#475569' }}>
            No candidates match your search.
          </div>
        )}
      </div>
    </div>
  )
}
