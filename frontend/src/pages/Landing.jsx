import { Link } from 'react-router-dom'
import { Brain, Zap, Users, BarChart3, Download, ArrowRight, Cpu, Search, FileText } from 'lucide-react'

const features = [
  { icon: Brain, color: '#818cf8', title: 'Semantic AI Understanding', desc: 'Uses all-MiniLM-L6-v2 transformer embeddings to understand job descriptions and candidates at a deep semantic level — not keyword matching.' },
  { icon: Zap, color: '#34d399', title: 'FAISS Vector Retrieval', desc: 'Lightning-fast inner-product similarity search across thousands of candidates using Facebook FAISS index.' },
  { icon: Cpu, color: '#f472b6', title: 'Hybrid Scoring Engine', desc: 'Combines semantic similarity, technical depth, career progression, behavioral signals, education, and certifications into one final score.' },
  { icon: Users, color: '#fb923c', title: 'Behavioral Intelligence', desc: 'Incorporates all Redrob signals: GitHub activity, recruiter response rate, interview completion, profile completeness, notice period, and more.' },
  { icon: Search, color: '#a78bfa', title: 'Human-like Explanations', desc: 'Every candidate gets a dynamically generated AI explanation — exactly like a Senior Technical Recruiter would write.' },
  { icon: Download, color: '#22d3ee', title: 'Challenge CSV Export', desc: 'One-click submission.csv export in the official Redrob format: candidate_id, rank, score, reason.' },
]

const pipeline = [
  { label: 'Job Description', sub: 'Title · Skills · Domain · Context' },
  { label: 'Candidate Profiles', sub: 'Career · Skills · Education · Signals' },
  { label: 'Transformer Embeddings', sub: 'all-MiniLM-L6-v2' },
  { label: 'FAISS Retrieval', sub: 'Top-K semantic candidates' },
  { label: 'Hybrid Re-Ranking', sub: '7-signal scoring engine' },
  { label: 'AI Explanations', sub: 'Recruiter-style reasoning' },
]

export default function Landing() {
  return (
    <div className="hero-bg" style={{ minHeight: '100vh' }}>
      {/* Hero */}
      <div style={{ textAlign: 'center', padding: '80px 24px 60px', maxWidth: 800, margin: '0 auto' }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.25)',
          borderRadius: 99, padding: '6px 16px', marginBottom: 28,
          fontSize: 13, color: '#a5b4fc', fontWeight: 600,
        }}>
          <Brain size={13} /> AI Recruitment Copilot — Redrob Challenge
        </div>

        <h1 style={{ fontSize: 'clamp(40px,7vw,72px)', fontWeight: 900, lineHeight: 1.1, marginBottom: 20, color: 'white', letterSpacing: '-2px' }}>
          HireSense{' '}
          <span className="gradient-text">AI</span>
        </h1>

        <p style={{ fontSize: 18, color: '#94a3b8', lineHeight: 1.7, marginBottom: 36, maxWidth: 600, margin: '0 auto 36px' }}>
          Intelligent Candidate Discovery & Ranking. Thinks like a <strong style={{ color: '#c4b5fd' }}>Senior Technical Recruiter</strong>. Powered by transformer embeddings, FAISS, and behavioral intelligence.
        </p>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/upload" className="btn-primary" style={{ fontSize: 15, padding: '13px 28px', borderRadius: 12 }}>
            Get Started <ArrowRight size={16} />
          </Link>
          <Link to="/rankings" className="btn-secondary" style={{ fontSize: 15, padding: '13px 28px', borderRadius: 12 }}>
            View Rankings
          </Link>
        </div>
      </div>

      {/* Pipeline */}
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 24px 64px' }}>
        <h2 style={{ textAlign: 'center', color: '#64748b', fontSize: 12, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 24 }}>
          AI Pipeline
        </h2>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: 0 }}>
          {pipeline.map((step, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 12, padding: '12px 18px', textAlign: 'center', minWidth: 120,
              }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0' }}>{step.label}</div>
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{step.sub}</div>
              </div>
              {i < pipeline.length - 1 && (
                <div style={{ padding: '0 6px', color: '#4338ca', fontSize: 18 }}>→</div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Score weights */}
      <div style={{ maxWidth: 700, margin: '0 auto', padding: '0 24px 64px' }}>
        <div style={{
          background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
          borderRadius: 16, padding: '28px 32px',
        }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: '#a5b4fc', marginBottom: 20, textAlign: 'center', letterSpacing: 1, textTransform: 'uppercase' }}>
            Hybrid Scoring Weights
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 12 }}>
            {[
              { label: 'Semantic Similarity', pct: 40, color: '#6366f1' },
              { label: 'Technical Match', pct: 20, color: '#22d3ee' },
              { label: 'Career History', pct: 10, color: '#f59e0b' },
              { label: 'Experience Match', pct: 10, color: '#10b981' },
              { label: 'Behavioral Signals', pct: 10, color: '#ec4899' },
              { label: 'Education', pct: 5, color: '#8b5cf6' },
              { label: 'Certifications', pct: 5, color: '#f97316' },
            ].map(w => (
              <div key={w.label} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 9, background: `${w.color}22`, border: `1px solid ${w.color}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <span style={{ fontSize: 13, fontWeight: 800, color: w.color }}>{w.pct}%</span>
                </div>
                <span style={{ fontSize: 12, color: '#94a3b8' }}>{w.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Features */}
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 24px 96px' }}>
        <h2 style={{ textAlign: 'center', color: '#64748b', fontSize: 12, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 32 }}>
          Features
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: 16 }}>
          {features.map(({ icon: Icon, color, title, desc }) => (
            <div key={title} className="glass glass-hover" style={{ borderRadius: 16, padding: '24px' }}>
              <div style={{ width: 42, height: 42, borderRadius: 12, background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
                <Icon size={20} color={color} />
              </div>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: '#f1f5f9', marginBottom: 8 }}>{title}</h3>
              <p style={{ fontSize: 13, color: '#64748b', lineHeight: 1.6 }}>{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
