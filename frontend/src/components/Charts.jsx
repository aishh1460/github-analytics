import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import { useMemo } from 'react'

const COLORS = ['#58a6ff', '#3fb950', '#bc8cff', '#d29922', '#f85149', '#e3b341', '#56d364', '#79c0ff']

/* ── Commit Line Chart ── */
export function CommitLineChart({ commits = [] }) {
  const data = useMemo(() => {
    const counts = {}
    commits.forEach((c) => {
      const date = c.date?.slice(0, 10)
      if (date) counts[date] = (counts[date] || 0) + 1
    })
    return Object.entries(counts)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-30)
      .map(([date, count]) => ({ date: date.slice(5), count }))
  }, [commits])

  if (data.length === 0) {
    return (
      <div className="glass-card p-5">
        <h3 className="text-white font-semibold mb-4">Commit Activity</h3>
        <div className="h-48 flex items-center justify-center text-gray-600">No commit data</div>
      </div>
    )
  }

  return (
    <div className="glass-card p-5">
      <h3 className="text-white font-semibold mb-4">
        Commit Activity
        <span className="ml-2 text-xs text-gray-500 font-normal">last 30 active days</span>
      </h3>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#30363d" />
          <XAxis dataKey="date" tick={{ fill: '#8b949e', fontSize: 11 }} />
          <YAxis tick={{ fill: '#8b949e', fontSize: 11 }} />
          <Tooltip
            contentStyle={{ background: '#161b22', border: '1px solid #30363d', borderRadius: 8, color: '#c9d1d9' }}
          />
          <Line type="monotone" dataKey="count" stroke="#58a6ff" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

/* ── Language Pie Chart ── */
export function LanguagePieChart({ languages = {} }) {
  const data = useMemo(
    () =>
      Object.entries(languages)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 8)
        .map(([name, value]) => ({ name, value })),
    [languages]
  )

  if (data.length === 0) {
    return (
      <div className="glass-card p-5">
        <h3 className="text-white font-semibold mb-4">Language Distribution</h3>
        <div className="h-48 flex items-center justify-center text-gray-600">No language data</div>
      </div>
    )
  }

  return (
    <div className="glass-card p-5">
      <h3 className="text-white font-semibold mb-4">Language Distribution</h3>
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={50}
            outerRadius={80}
            paddingAngle={3}
            dataKey="value"
          >
            {data.map((_, index) => (
              <Cell key={index} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ background: '#161b22', border: '1px solid #30363d', borderRadius: 8, color: '#c9d1d9' }}
            formatter={(value, name) => [value, name]}
          />
          <Legend
            formatter={(value) => <span style={{ color: '#8b949e', fontSize: 12 }}>{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}

/* ── Contribution Heatmap ── */
function getLastNDays(n) {
  const days = []
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    days.push(d.toISOString().slice(0, 10))
  }
  return days
}

function intensity(count) {
  if (count === 0) return 'bg-dark-700'
  if (count < 2) return 'bg-green-900'
  if (count < 5) return 'bg-green-700'
  if (count < 10) return 'bg-green-500'
  return 'bg-green-400'
}

export function ContributionHeatmap({ heatmapData = {} }) {
  const days = getLastNDays(364)
  // Pad so week starts on Sunday
  const startDay = new Date(days[0]).getDay()
  const paddedDays = [...Array(startDay).fill(null), ...days]
  const weeks = []
  for (let i = 0; i < paddedDays.length; i += 7) {
    weeks.push(paddedDays.slice(i, i + 7))
  }

  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  const totalContributions = Object.values(heatmapData).reduce((s, v) => s + v, 0)

  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-white font-semibold">Contribution Heatmap</h3>
        <span className="text-sm text-gray-500">{totalContributions} contributions in the last year</span>
      </div>
      <div className="overflow-x-auto">
        <div className="flex gap-1" style={{ minWidth: 680 }}>
          {weeks.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-1">
              {week.map((day, di) =>
                day === null ? (
                  <div key={di} className="w-3 h-3" />
                ) : (
                  <div
                    key={di}
                    title={`${day}: ${heatmapData[day] || 0} commits`}
                    className={`w-3 h-3 rounded-sm heatmap-cell ${intensity(heatmapData[day] || 0)}`}
                  />
                )
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-2 mt-3 justify-end">
        <span className="text-xs text-gray-500">Less</span>
        {['bg-dark-700', 'bg-green-900', 'bg-green-700', 'bg-green-500', 'bg-green-400'].map((c) => (
          <div key={c} className={`w-3 h-3 rounded-sm ${c}`} />
        ))}
        <span className="text-xs text-gray-500">More</span>
      </div>
    </div>
  )
}

/* ── Health Score Card ── */
function HealthBar({ score, status }) {
  const color =
    status === 'Healthy' ? 'bg-accent-green' :
    status === 'Moderate' ? 'bg-accent-yellow' : 'bg-accent-red'
  return (
    <div className="w-full bg-dark-700 rounded-full h-1.5 mt-2">
      <div className={`${color} h-1.5 rounded-full transition-all duration-500`} style={{ width: `${score}%` }} />
    </div>
  )
}

export function HealthScoreCards({ healthData = [] }) {
  return (
    <div className="glass-card p-5">
      <h3 className="text-white font-semibold mb-4">Repository Health Scores</h3>
      <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
        {healthData.slice(0, 10).map((repo) => (
          <div key={repo.name} className="flex items-center gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm text-gray-300 truncate">{repo.name}</span>
                <div className="flex items-center gap-2 ml-2">
                  <span className="text-xs font-mono text-white">{repo.score}</span>
                  <span className={`badge text-xs ${
                    repo.status === 'Healthy' ? 'bg-green-900/50 text-accent-green' :
                    repo.status === 'Moderate' ? 'bg-yellow-900/50 text-accent-yellow' :
                    'bg-red-900/50 text-accent-red'
                  }`}>
                    {repo.status}
                  </span>
                </div>
              </div>
              <HealthBar score={repo.score} status={repo.status} />
            </div>
          </div>
        ))}
        {healthData.length === 0 && (
          <div className="text-gray-600 text-sm text-center py-4">No health data available</div>
        )}
      </div>
    </div>
  )
}

/* ── Alerts Panel ── */
export function AlertsPanel({ alerts = [] }) {
  if (alerts.length === 0) return null

  return (
    <div className="glass-card p-5 border-yellow-900/50">
      <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
        <span className="text-accent-yellow">⚠</span> Alerts
        <span className="badge bg-accent-yellow/10 text-accent-yellow text-xs">{alerts.length}</span>
      </h3>
      <div className="space-y-2">
        {alerts.slice(0, 6).map((alert, i) => (
          <div
            key={i}
            className={`flex items-start gap-3 p-3 rounded-lg text-sm ${
              alert.severity === 'high'
                ? 'bg-red-900/20 border border-red-900/40 text-red-400'
                : 'bg-yellow-900/20 border border-yellow-900/40 text-yellow-400'
            }`}
          >
            <span>{alert.severity === 'high' ? '🔴' : '🟡'}</span>
            <div>
              <span className="font-medium">{alert.repo}</span>
              <span className="text-gray-400 ml-2">{alert.message}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
/* ── Code Pattern Analyzer ── */
export function CodePatternAnalyzer({ analyzerData = {} }) {
  if (!analyzerData.most_used_language) return null

  return (
    <div className="glass-card p-5 animate-fade-in mb-6">
      <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
        <span className="text-accent-primary">🔍</span> Code Pattern Analysis
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-3 bg-dark-700/50 rounded-lg">
          <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Most Used</p>
          <p className="text-white font-bold">{analyzerData.most_used_language}</p>
        </div>
        <div className="p-3 bg-dark-700/50 rounded-lg">
          <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">LOC Estimate</p>
          <p className="text-white font-bold">~{analyzerData.loc_estimate?.toLocaleString()}</p>
        </div>
        <div className="p-3 bg-dark-700/50 rounded-lg">
          <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Complexity</p>
          <p className={`font-bold ${
            analyzerData.complexity === 'High' ? 'text-accent-red' :
            analyzerData.complexity === 'Medium' ? 'text-accent-yellow' : 'text-accent-green'
          }`}>
            {analyzerData.complexity}
          </p>
        </div>
        <div className="p-3 bg-dark-700/50 rounded-lg">
          <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Languages</p>
          <div className="flex flex-wrap gap-1 mt-1">
            {analyzerData.file_types?.slice(0, 3).map(lang => (
              <span key={lang} className="text-[10px] bg-dark-600 text-gray-400 px-1.5 py-0.5 rounded">
                {lang}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
