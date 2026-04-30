import { useState, useMemo } from 'react'

const LANG_COLORS = {
  JavaScript: '#f1e05a', TypeScript: '#3178c6', Python: '#3572A5',
  Java: '#b07219', Go: '#00ADD8', Rust: '#dea584', C: '#555555',
  'C++': '#f34b7d', Ruby: '#701516', PHP: '#4F5D95', Swift: '#F05138',
  Kotlin: '#A97BFF', CSS: '#563d7c', HTML: '#e34c26', Shell: '#89e051',
}

function LangBadge({ lang }) {
  const color = LANG_COLORS[lang] || '#8b949e'
  return (
    <span className="flex items-center gap-1 text-xs text-gray-400">
      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
      {lang}
    </span>
  )
}

function formatDate(dateStr) {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  const now = new Date()
  const diffDays = Math.floor((now - d) / 86400000)
  if (diffDays === 0) return 'today'
  if (diffDays === 1) return 'yesterday'
  if (diffDays < 30) return `${diffDays}d ago`
  if (diffDays < 365) return `${Math.floor(diffDays / 30)}mo ago`
  return `${Math.floor(diffDays / 365)}y ago`
}

const PAGE_SIZE = 10

export default function RepoTable({ repos = [] }) {
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState('stargazers_count')
  const [sortDir, setSortDir] = useState('desc')
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return repos.filter(
      (r) =>
        r.name?.toLowerCase().includes(q) ||
        (r.description || '').toLowerCase().includes(q) ||
        (r.language || '').toLowerCase().includes(q)
    )
  }, [repos, search])

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const av = a[sortKey] ?? ''
      const bv = b[sortKey] ?? ''
      if (typeof av === 'number') return sortDir === 'asc' ? av - bv : bv - av
      return sortDir === 'asc'
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av))
    })
  }, [filtered, sortKey, sortDir])

  const totalPages = Math.ceil(sorted.length / PAGE_SIZE)
  const paginated = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else { setSortKey(key); setSortDir('desc') }
    setPage(1)
  }

  const SortIcon = ({ k }) => (
    <span className="ml-1 text-xs opacity-50">
      {sortKey === k ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}
    </span>
  )

  return (
    <div className="glass-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-dark-600">
        <h2 className="text-white font-semibold">Repositories <span className="text-gray-500 text-sm font-normal">({filtered.length})</span></h2>
        <input
          type="text"
          placeholder="Search repos..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          className="input-field w-52"
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-dark-600 text-gray-500 text-xs uppercase tracking-wider">
              {[
                { label: 'Repository', key: 'name' },
                { label: 'Stars', key: 'stargazers_count' },
                { label: 'Forks', key: 'forks_count' },
                { label: 'Issues', key: 'open_issues_count' },
                { label: 'Language', key: 'language' },
                { label: 'Size', key: 'size' },
                { label: 'Updated', key: 'updated_at' },
              ].map(({ label, key }) => (
                <th
                  key={key}
                  className="px-5 py-3 text-left cursor-pointer hover:text-gray-300 transition-colors select-none"
                  onClick={() => toggleSort(key)}
                >
                  {label}<SortIcon k={key} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-8 text-center text-gray-600">
                  No repositories found
                </td>
              </tr>
            ) : (
              paginated.map((repo) => (
                <tr key={repo.id} className="table-row">
                  <td className="px-5 py-3">
                    <div>
                      <a
                        href={repo.html_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-accent-primary hover:underline font-medium"
                      >
                        {repo.name}
                      </a>
                      {repo.fork && (
                        <span className="ml-2 badge bg-dark-600 text-gray-500">fork</span>
                      )}
                      {repo.description && (
                        <p className="text-gray-500 text-xs mt-0.5 truncate max-w-xs">
                          {repo.description}
                        </p>
                       )}
                    </div>
                  </td>
                  <td className="px-5 py-3 text-gray-300">
                    <span className="flex items-center gap-1">
                      <span className="text-yellow-400">★</span>
                      {repo.stargazers_count?.toLocaleString() ?? 0}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-gray-400">{repo.forks_count ?? 0}</td>
                  <td className="px-5 py-3">
                    <span className={`${(repo.open_issues_count || 0) > 20 ? 'text-red-400' : 'text-gray-400'}`}>
                      {repo.open_issues_count ?? 0}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    {repo.language ? <LangBadge lang={repo.language} /> : <span className="text-gray-600 text-xs">—</span>}
                  </td>
                  <td className="px-5 py-3 text-gray-400 text-xs">
                    {repo.size > 1024 ? `${(repo.size / 1024).toFixed(1)} MB` : `${repo.size} KB`}
                  </td>
                  <td className="px-5 py-3 text-gray-500 text-xs">{formatDate(repo.updated_at)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-5 py-3 border-t border-dark-600">
          <span className="text-xs text-gray-500">
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-1">
            <button
              className="btn-secondary px-3 py-1 text-xs disabled:opacity-40"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              ← Prev
            </button>
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
              const p = Math.max(1, Math.min(totalPages - 4, page - 2)) + i
              return (
                <button
                  key={p}
                  className={`px-3 py-1 text-xs rounded-lg transition-colors ${
                    p === page ? 'bg-accent-primary text-dark-900 font-semibold' : 'btn-secondary'
                  }`}
                  onClick={() => setPage(p)}
                >
                  {p}
                </button>
              )
            })}
            <button
              className="btn-secondary px-3 py-1 text-xs disabled:opacity-40"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
