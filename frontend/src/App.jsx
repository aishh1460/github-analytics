import { useState, useEffect, useRef } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import DashboardPage from './pages/DashboardPage'
import ComparePage from './pages/ComparePage'
import RepoTable from './components/RepoTable'
import Leaderboard from './components/Leaderboard'
import { HealthScoreCards, ContributionHeatmap } from './components/Charts'

/* ── Simple placeholder pages that reuse data from the Dashboard ── */
function RepositoriesPage({ repos }) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-white">Repositories</h1>
      {repos.length > 0 ? <RepoTable repos={repos} /> : <EmptyState label="Analyze a user first to see repositories" />}
    </div>
  )
}

function ContributorsPage({ leaderboard }) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-white">Contributors</h1>
      {leaderboard.length > 0 ? <Leaderboard contributors={leaderboard} /> : <EmptyState label="Analyze a user first to see contributors" />}
    </div>
  )
}

function ActivityPage({ heatmap, commits }) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-white">Activity</h1>
      <ContributionHeatmap heatmapData={heatmap} />
    </div>
  )
}

function HealthPage({ health }) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-white">Health Scores</h1>
      {health.length > 0 ? <HealthScoreCards healthData={health} /> : <EmptyState label="Analyze a user first to see health scores" />}
    </div>
  )
}

function SettingsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Settings</h1>
      <div className="glass-card p-6 space-y-4">
        <div>
          <h3 className="text-white font-semibold mb-1">API Configuration</h3>
          <p className="text-gray-500 text-sm mb-3">Backend is running at <code className="font-mono text-accent-primary">http://localhost:8000</code></p>
          <div className="p-3 bg-dark-700 rounded-lg font-mono text-xs text-gray-400 space-y-1">
            <p>GET /user/{'{username}'}</p>
            <p>GET /repos/{'{username}'}</p>
            <p>GET /stats/{'{username}'}</p>
            <p>GET /health/{'{username}'}</p>
            <p>GET /compare/{'{user1}'}/{'{user2}'}</p>
          </div>
        </div>
        <div>
          <h3 className="text-white font-semibold mb-1">About</h3>
          <p className="text-gray-500 text-sm">GitHub Analytics Dashboard v1.0 — built with FastAPI + React + Recharts</p>
        </div>
      </div>
    </div>
  )
}

function EmptyState({ label }) {
  return (
    <div className="glass-card p-12 flex flex-col items-center justify-center text-center gap-3">
      <span className="text-4xl">🔍</span>
      <p className="text-gray-500 text-sm">{label}</p>
    </div>
  )
}

/* ── Main shell ── */
function AppShell() {
  const [username, setUsername] = useState('')
  const [loading, setLoading] = useState(false)
  const [darkMode, setDarkMode] = useState(true)
  const [sharedData, setSharedData] = useState({ repos: [], leaderboard: [], health: [], heatmap: {}, commits: [] })

  useEffect(() => {
    if (darkMode) document.documentElement.classList.add('dark')
    else document.documentElement.classList.remove('dark')
  }, [darkMode])

  const handleAnalyze = (u) => {
    setUsername(u)
    if (DashboardPage.analyze) {
      DashboardPage.analyze(u)
    }
  }

  return (
    <div className={`flex h-screen overflow-hidden ${darkMode ? 'dark bg-dark-900' : 'bg-gray-50'}`}>
      <Sidebar darkMode={darkMode} setDarkMode={setDarkMode} />
      <div className="flex-1 flex flex-col ml-56 overflow-hidden">
        <Header
          username={username}
          setUsername={setUsername}
          onAnalyze={handleAnalyze}
          loading={loading}
        />
        <main className={`flex-1 overflow-y-auto pt-14 ${darkMode ? 'bg-dark-900' : 'bg-gray-50'}`}>
          <div className="max-w-7xl mx-auto px-6 py-6">
            <Routes>
              <Route
                path="/"
                element={<DashboardPage currentUser={username} setLoading={setLoading} setSharedData={setSharedData} />}
              />
              <Route path="/repositories" element={<RepositoriesPage repos={sharedData.repos} />} />
              <Route path="/contributors" element={<ContributorsPage leaderboard={sharedData.leaderboard} />} />
              <Route path="/activity" element={<ActivityPage heatmap={sharedData.heatmap} commits={sharedData.commits} />} />
              <Route path="/health" element={<HealthPage health={sharedData.health} />} />
              <Route path="/compare" element={<ComparePage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  )
}
