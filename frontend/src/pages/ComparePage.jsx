import { useState } from 'react'
import { compareUsers } from '../services/api'

function StatRow({ label, val1, val2 }) {
  const better = typeof val1 === 'number' && typeof val2 === 'number'
    ? val1 > val2 ? 'left' : val1 < val2 ? 'right' : 'tie'
    : 'tie'
  return (
    <tr className="border-b border-dark-700">
      <td className={`px-4 py-3 text-right font-mono text-sm ${better === 'left' ? 'text-accent-green font-bold' : 'text-gray-300'}`}>
        {typeof val1 === 'number' ? val1.toLocaleString() : val1 ?? '—'}
      </td>
      <td className="px-4 py-3 text-center text-xs text-gray-500 font-medium">{label}</td>
      <td className={`px-4 py-3 text-left font-mono text-sm ${better === 'right' ? 'text-accent-green font-bold' : 'text-gray-300'}`}>
        {typeof val2 === 'number' ? val2.toLocaleString() : val2 ?? '—'}
      </td>
    </tr>
  )
}

function UserHeader({ user, label }) {
  if (!user) return <div className="text-center text-gray-500">{label}</div>
  return (
    <div className="flex flex-col items-center gap-2">
      <img
        src={user.avatar_url}
        alt={user.login}
        className="w-16 h-16 rounded-full border-2 border-dark-500"
        onError={(e) => { e.target.src = `https://ui-avatars.com/api/?name=${user.login}&background=21262d&color=58a6ff` }}
      />
      <div className="text-center">
        <p className="text-white font-bold">{user.name || user.login}</p>
        <a href={`https://github.com/${user.login}`} className="text-accent-primary text-sm hover:underline" target="_blank" rel="noreferrer">
          @{user.login}
        </a>
      </div>
    </div>
  )
}

export default function ComparePage() {
  const [user1, setUser1] = useState('')
  const [user2, setUser2] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleCompare = async () => {
    if (!user1.trim() || !user2.trim()) return
    setLoading(true)
    setError(null)
    try {
      const res = await compareUsers(user1.trim(), user2.trim())
      setResult(res.data)
    } catch (e) {
      setError(e?.response?.data?.detail || 'Failed to compare users')
    } finally {
      setLoading(false)
    }
  }

  const u1 = result?.user1
  const u2 = result?.user2

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Compare GitHub Users</h1>
        <p className="text-gray-500 text-sm mt-1">Side-by-side comparison of two GitHub profiles</p>
      </div>

      {/* Input */}
      <div className="glass-card p-6">
        <div className="flex flex-col sm:flex-row gap-4 items-end">
          <div className="flex-1">
            <label className="block text-xs text-gray-500 mb-1 uppercase tracking-wider">User 1</label>
            <input
              type="text"
              placeholder="e.g. torvalds"
              value={user1}
              onChange={(e) => setUser1(e.target.value)}
              className="input-field w-full"
              onKeyDown={(e) => e.key === 'Enter' && handleCompare()}
            />
          </div>
          <div className="flex items-center justify-center pb-2">
            <span className="text-2xl text-gray-600">⚔️</span>
          </div>
          <div className="flex-1">
            <label className="block text-xs text-gray-500 mb-1 uppercase tracking-wider">User 2</label>
            <input
              type="text"
              placeholder="e.g. gvanrossum"
              value={user2}
              onChange={(e) => setUser2(e.target.value)}
              className="input-field w-full"
              onKeyDown={(e) => e.key === 'Enter' && handleCompare()}
            />
          </div>
          <button
            className="btn-primary px-8 py-2.5"
            onClick={handleCompare}
            disabled={loading || !user1.trim() || !user2.trim()}
          >
            {loading ? 'Comparing...' : 'Compare'}
          </button>
        </div>
        {error && <p className="text-red-400 text-sm mt-3">{error}</p>}
      </div>

      {/* Results */}
      {result && (
        <div className="glass-card overflow-hidden animate-fade-in">
          {/* User headers */}
          <div className="grid grid-cols-3 border-b border-dark-600 p-6">
            <UserHeader user={u1} label="User 1" />
            <div className="flex items-center justify-center">
              <span className="text-gray-600 text-sm font-medium uppercase tracking-wider">VS</span>
            </div>
            <UserHeader user={u2} label="User 2" />
          </div>

          {/* Comparison table */}
          <table className="w-full">
            <tbody>
              <StatRow label="Public Repos" val1={u1?.public_repos ?? u1?.total_repos} val2={u2?.public_repos ?? u2?.total_repos} />
              <StatRow label="Total Stars" val1={u1?.total_stars} val2={u2?.total_stars} />
              <StatRow label="Total Forks" val1={u1?.total_forks} val2={u2?.total_forks} />
              <StatRow label="Open Issues" val1={u1?.total_issues} val2={u2?.total_issues} />
              <StatRow label="Followers" val1={u1?.followers} val2={u2?.followers} />
              <StatRow label="Following" val1={u1?.following} val2={u2?.following} />
              <StatRow label="Productivity Score" val1={u1?.productivity_score} val2={u2?.productivity_score} />
            </tbody>
          </table>

          <div className="px-4 py-3 bg-dark-700/50 text-center">
            <p className="text-xs text-gray-500">
              <span className="text-accent-green font-semibold">Green</span> = higher value wins
            </p>
          </div>
        </div>
      )}

      {!result && !loading && (
        <div className="text-center text-gray-600 py-16 text-sm">
          Enter two GitHub usernames above and click <strong className="text-gray-500">Compare</strong>
        </div>
      )}
    </div>
  )
}
