import { useState, useEffect } from 'react'
import { getAnalytics } from '../api'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts'
import { Loader2, TrendingUp, Users, Briefcase, CheckCircle, Activity } from 'lucide-react'
import { Link } from 'react-router-dom'

const COLORS = ['#6366f1', '#22d3ee', '#f59e0b', '#10b981', '#ec4899', '#8b5cf6', '#f97316', '#84cc16', '#e11d48', '#0ea5e9']

const tooltipStyle = {
  background: '#0f0f20',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: 10,
  color: '#e2e8f0',
  fontSize: 12,
}

function StatCard({ icon: Icon, color, label, value, sub }) {
  return (
    <div className="glass" style={{ borderRadius: 16, padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 16 }}>
      <div style={{ width: 48, height: 48, borderRadius: 14, background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icon size={22} color={color} />
      </div>
      <div>
        <div style={{ fontSize: 26, fontWeight: 900, color: 'white' }}>{value}</div>
        <div style={{ fontSize: 13, color, fontWeight: 600 }}>{label}</div>
        {sub && <div style={{ fontSize: 11, color: '#475569', marginTop: 1 }}>{sub}</div>}
      </div>
    </div>
  )
}

function ChartCard({ title, children }) {
  return (
    <div className="glass" style={{ borderRadius: 16, padding: '20px 24px' }}>
      <h3 style={{ fontSize: 11, fontWeight: 700, color: '#6366f1', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 20 }}>{title}</h3>
      {children}
    </div>
  )
}

export default function Analytics() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getAnalytics()
      .then(r => setData(r.data))
      .catch(e => setError(e.response?.data?.detail || 'Run AI ranking first.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
      <Loader2 size={36} color="#6366f1" className="animate-spin" />
    </div>
  )

  if (error) return (
    <div style={{ textAlign: 'center', padding: '80px 24px' }}>
      <TrendingUp size={48} color="#1e1e3a" style={{ marginBottom: 16 }} />
      <p style={{ color: '#f87171', marginBottom: 20 }}>{error}</p>
      <Link to="/upload" className="btn-primary">Run AI Ranking</Link>
    </div>
  )

  const insights = data.hiring_insights || {}
  const skillsData = Object.entries(data.top_skills || {}).map(([k, v]) => ({ name: k, count: v })).slice(0, 10)
  const techData = Object.entries(data.top_technologies || {}).map(([k, v]) => ({ name: k, count: v })).slice(0, 10)
  const behaviorData = Object.entries(data.behavior_score_distribution || {}).map(([k, v]) => ({ name: k, value: v })).filter(d => d.value > 0)
  const companiesData = Object.entries(data.top_companies || {}).map(([k, v]) => ({ name: k, count: v })).slice(0, 8)

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 24px' }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 30, fontWeight: 900, color: 'white', letterSpacing: '-1px', display: 'flex', alignItems: 'center', gap: 10 }}>
          <TrendingUp size={26} color="#818cf8" /> Analytics
        </h1>
        <p style={{ color: '#64748b', marginTop: 4, fontSize: 14 }}>
          Talent insights across your top <strong style={{ color: '#a5b4fc' }}>{insights.total_ranked || 0}</strong> ranked candidates.
        </p>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 14, marginBottom: 24 }}>
        <StatCard icon={Users} color="#818cf8" label="Total Ranked" value={insights.total_ranked || 0} />
        <StatCard icon={Briefcase} color="#34d399" label="Avg Experience" value={`${data.avg_experience}y`} sub="years" />
        <StatCard icon={Activity} color="#4ade80" label="Open to Work" value={insights.open_to_work_count || 0} sub="actively available" />
        <StatCard icon={CheckCircle} color="#60a5fa" label="Verified Profiles" value={insights.verified_profiles || 0} sub="trusted candidates" />
        <StatCard icon={TrendingUp} color="#f472b6" label="High Behavior Score" value={insights.high_behavior_score_count || 0} sub="score ≥ 0.6" />
      </div>

      {/* Charts grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Top Skills */}
        <ChartCard title="Top Skills">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={skillsData} layout="vertical" margin={{ left: 10, right: 10 }}>
              <XAxis type="number" tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} width={90} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(99,102,241,0.05)' }} />
              <Bar dataKey="count" fill="#6366f1" radius={[0, 6, 6, 0]} maxBarSize={18} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Behavior Score Distribution */}
        <ChartCard title="Behavior Score Distribution">
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={behaviorData} dataKey="value" nameKey="name" cx="50%" cy="45%" outerRadius={90} innerRadius={45} paddingAngle={3}>
                {behaviorData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Legend wrapperStyle={{ fontSize: 12, color: '#94a3b8' }} />
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Top Technologies */}
        <ChartCard title="Most Common Technologies">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={techData} margin={{ left: 0, right: 10, bottom: 30 }}>
              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} angle={-35} textAnchor="end" axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(34,211,238,0.05)' }} />
              <Bar dataKey="count" fill="#22d3ee" radius={[6, 6, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Top Companies */}
        <ChartCard title="Top Current Companies">
          {companiesData.length === 0
            ? <p style={{ color: '#475569', fontSize: 13, textAlign: 'center', paddingTop: 40 }}>No company data available.</p>
            : <ResponsiveContainer width="100%" height={240}>
              <BarChart data={companiesData} layout="vertical" margin={{ left: 10, right: 10 }}>
                <XAxis type="number" tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} width={110} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(245,158,11,0.05)' }} />
                <Bar dataKey="count" fill="#f59e0b" radius={[0, 6, 6, 0]} maxBarSize={18} />
              </BarChart>
            </ResponsiveContainer>
          }
        </ChartCard>
      </div>

      {/* Hiring insights summary */}
      <div className="glass" style={{ borderRadius: 16, padding: '20px 24px', marginTop: 16 }}>
        <h3 style={{ fontSize: 11, fontWeight: 700, color: '#6366f1', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 16 }}>Hiring Insights Summary</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 12 }}>
          {Object.entries(insights).map(([k, v]) => (
            <div key={k} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: '14px 16px', textAlign: 'center' }}>
              <div style={{ fontSize: 22, fontWeight: 800, color: 'white' }}>{v}</div>
              <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>{k.replace(/_/g, ' ')}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
