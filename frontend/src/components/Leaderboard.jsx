export default function Leaderboard({ contributors = [] }) {
  if (contributors.length === 0) {
    return (
      <div className="glass-card p-5">
        <h3 className="text-white font-semibold mb-4">Contributor Leaderboard</h3>
        <div className="text-gray-600 text-sm text-center py-6">No contributor data available</div>
      </div>
    )
  }

  const totalContributions = contributors.reduce((acc, c) => acc + (c.contributions || 0), 0)
  const rankIcon = (i) => i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`

  return (
    <div className="glass-card overflow-hidden">
      <div className="px-5 py-4 border-b border-dark-600 flex items-center justify-between">
        <h3 className="text-white font-semibold">Contributor Leaderboard</h3>
        <span className="text-xs text-gray-500">{contributors.length} contributors</span>
      </div>
      <div className="divide-y divide-dark-700 max-h-96 overflow-y-auto">
        {contributors.slice(0, 15).map((c, i) => {
          const commits = c.contributions || 0
          const percentage = totalContributions > 0 ? ((commits / totalContributions) * 100).toFixed(1) : 0
          
          return (
            <div key={c.login} className="flex items-center gap-4 px-5 py-3 hover:bg-dark-700/40 transition-colors group">
              <span className="text-lg w-8 text-center shrink-0">{rankIcon(i)}</span>
              <img
                src={c.avatar_url || `https://github.com/${c.login}.png`}
                alt={c.login}
                className="w-8 h-8 rounded-full border border-dark-500 group-hover:border-accent-primary transition-colors"
                onError={(e) => { e.target.src = `https://ui-avatars.com/api/?name=${c.login}&background=21262d&color=58a6ff` }}
              />
              <div className="flex-1 min-w-0">
                <a
                  href={c.html_url || `https://github.com/${c.login}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-white group-hover:text-accent-primary transition-colors text-sm font-medium truncate block"
                >
                  {c.login}
                </a>
                <p className="text-[10px] text-gray-500 uppercase tracking-tighter">{percentage}% share</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-sm text-white font-mono">{commits.toLocaleString()}</p>
                <p className="text-xs text-gray-500">commits</p>
              </div>
              <div className="text-right shrink-0 min-w-[60px]">
                <p className="text-sm text-accent-green font-mono">{c.productivity?.toLocaleString() || 0}</p>
                <p className="text-xs text-gray-500">score</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
