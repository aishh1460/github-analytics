import { useState, useCallback } from 'react'
import StatsCards from '../components/StatsCards'
import RepoTable from '../components/RepoTable'
import Leaderboard from '../components/Leaderboard'
import {
  CommitLineChart,
  LanguagePieChart,
  ContributionHeatmap,
  HealthScoreCards,
  AlertsPanel,
  CodePatternAnalyzer,
} from '../components/Charts'
import {
  fetchUser, fetchRepos, fetchStats, fetchHealth, fetchAlerts, fetchLeaderboard, fetchHeatmap, fetchAnalyzer, fetchCommits
} from '../services/api'

function UserCard({ user }) {
  if (!user) return null
  return (
    <div className="glass-card p-5 flex items-center gap-5 animate-fade-in">
      <img
        src={user.avatar_url}
        alt={user.login}
        className="w-16 h-16 rounded-full border-2 border-accent-primary"
      />
      <div className="flex-1 min-w-0">
        <h2 className="text-white text-xl font-bold">{user.name || user.login}</h2>
        <a href={user.html_url} target="_blank" rel="noreferrer" className="text-accent-primary text-sm hover:underline">
          @{user.login}
        </a>
        {user.bio && <p className="text-gray-500 text-sm mt-1 truncate">{user.bio}</p>}
      </div>
      <div className="flex gap-6 text-center shrink-0">
        <div>
          <p className="text-white font-bold text-lg">{user.public_repos || user.total_repos}</p>
          <p className="text-gray-500 text-xs">Repos</p>
        </div>
        <div>
          <p className="text-white font-bold text-lg">{user.followers?.toLocaleString()}</p>
          <p className="text-gray-500 text-xs">Followers</p>
        </div>
        <div>
          <p className="text-white font-bold text-lg">{user.following?.toLocaleString()}</p>
          <p className="text-gray-500 text-xs">Following</p>
        </div>
      </div>
    </div>
  )
}

export default function DashboardPage({ currentUser, setLoading, setSharedData }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)

  // Expose analyze function via prop callback
  DashboardPage.analyze = useCallback(async (username) => {
    setError(null)
    setLoading(true)
    try {
      const [userRes, reposRes, statsRes, healthRes, alertsRes, leaderRes] = await Promise.allSettled([
        fetchUser(username),
        fetchRepos(username),
        fetchStats(username),
        fetchHealth(username),
        fetchAlerts(username),
        fetchLeaderboard(username),
      ])

      const user = userRes.status === 'fulfilled' ? userRes.value.data : null
      if (!user) throw new Error('User not found')

      const repos = reposRes.status === 'fulfilled' ? reposRes.value.data : []
      const stats = statsRes.status === 'fulfilled' ? statsRes.value.data : {}
      const health = healthRes.status === 'fulfilled' ? healthRes.value.data : []
      const alerts = alertsRes.status === 'fulfilled' ? alertsRes.value.data : []
      const leaderboard = leaderRes.status === 'fulfilled' ? leaderRes.value.data : []

      // Fetch commits + heatmap + analyzer for top repo
      const topRepo = repos.sort((a, b) => b.stargazers_count - a.stargazers_count)[0]
      let commits = []
      let heatmap = {}
      let analyzer = {}
      let languages = stats.languages || {}

      if (topRepo) {
        const [commitsRes, heatmapRes, analyzerRes] = await Promise.allSettled([
          fetchCommits(username, topRepo.name),
          fetchHeatmap(username, topRepo.name),
          fetchAnalyzer(username, topRepo.name),
        ])
        if (commitsRes.status === 'fulfilled') commits = commitsRes.value.data
        if (heatmapRes.status === 'fulfilled') heatmap = heatmapRes.value.data
        if (analyzerRes.status === 'fulfilled') analyzer = analyzerRes.value.data
      }

      setData({ user, repos, stats, health, alerts, leaderboard, commits, heatmap, languages, analyzer })
      if (setSharedData) {
        setSharedData({ repos, leaderboard, health, heatmap, commits })
      }
    } catch (e) {
      setError(e?.response?.data?.detail || e.message || 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }, [setLoading, setSharedData])

  if (!data && !error) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center px-8">
        <div className="text-6xl mb-2">📊</div>
        <h2 className="text-white text-2xl font-bold">GitHub Analytics Dashboard</h2>
        <p className="text-gray-500 max-w-md">
          Enter a GitHub username in the header above and click <strong className="text-accent-primary">Analyze</strong> to explore repository analytics, commit activity, contributor stats, and more.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {['torvalds', 'gvanrossum', 'sindresorhus', 'tj', 'yyx990803'].map((u) => (
            <span key={u} className="badge bg-dark-700 text-accent-primary text-sm px-3 py-1.5 cursor-default">@{u}</span>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="glass-card p-8 text-center max-w-sm">
          <div className="text-4xl mb-3">❌</div>
          <h3 className="text-white font-semibold mb-2">Error</h3>
          <p className="text-gray-400 text-sm">{error}</p>
        </div>
      </div>
    )
  }

  const { user, repos, stats, health, alerts, leaderboard, commits, heatmap, languages, analyzer } = data

  return (
    <div className="space-y-6 animate-fade-in">
      {/* User profile card */}
      <UserCard user={user} />

      {/* Alerts */}
      <AlertsPanel alerts={alerts} />

      {/* KPI Cards */}
      <StatsCards stats={stats} user={user} />
      
      {/* New Analyzer Section */}
      <CodePatternAnalyzer analyzerData={analyzer} />

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CommitLineChart commits={commits} />
        <LanguagePieChart languages={languages} />
      </div>

      {/* Heatmap */}
      <ContributionHeatmap heatmapData={heatmap} />

      {/* Health scores + Leaderboard */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <HealthScoreCards healthData={health} />
        <Leaderboard contributors={leaderboard} />
      </div>

      {/* Repo Table */}
      <RepoTable repos={repos} />
    </div>
  )
}
