function StatCard({ title, value, icon, color, subtitle }) {
  return (
    <div className="stat-card animate-fade-in">
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg ${color}`}>
          {icon}
        </div>
        {subtitle && (
          <span className="text-xs text-gray-500">{subtitle}</span>
        )}
      </div>
      <p className="text-2xl font-bold text-white mb-1">
        {value !== undefined && value !== null
          ? typeof value === 'number'
            ? value.toLocaleString()
            : value
          : '—'}
      </p>
      <p className="text-sm text-gray-500">{title}</p>
    </div>
  )
}

export default function StatsCards({ stats, user }) {
  const cards = [
    {
      title: 'Total Repositories',
      value: stats?.total_repos ?? user?.public_repos,
      icon: '📁',
      color: 'bg-blue-500/10 text-blue-400',
    },
    {
      title: 'Total Commits',
      value: stats?.total_commits,
      icon: '📝',
      color: 'bg-green-500/10 text-green-400',
    },
    {
      title: 'Total Stars',
      value: stats?.total_stars,
      icon: '⭐',
      color: 'bg-yellow-500/10 text-yellow-400',
    },
    {
      title: 'Total Forks',
      value: stats?.total_forks,
      icon: '🍴',
      color: 'bg-purple-500/10 text-purple-400',
    },
    {
      title: 'Open Issues',
      value: stats?.total_issues,
      icon: '🔴',
      color: 'bg-red-500/10 text-red-400',
    },
    {
      title: 'Pull Requests',
      value: stats?.total_prs,
      icon: '🔀',
      color: 'bg-orange-500/10 text-orange-400',
    },
    {
      title: 'Active Contributors',
      value: stats?.active_contributors,
      icon: '👥',
      color: 'bg-cyan-500/10 text-cyan-400',
    },
    {
      title: 'Last Activity',
      value: stats?.last_activity_time ? new Date(stats.last_activity_time).toLocaleDateString() : '—',
      icon: '🕒',
      color: 'bg-gray-500/10 text-gray-400',
    },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <StatCard key={card.title} {...card} />
      ))}
    </div>
  )
}
