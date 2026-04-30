import { useState } from 'react'

export default function Header({ onAnalyze, username, setUsername, loading }) {
  const handleSubmit = (e) => {
    e.preventDefault()
    if (username.trim()) onAnalyze(username.trim())
  }

  return (
    <header className="fixed top-0 left-56 right-0 h-14 bg-dark-800 border-b border-dark-600 flex items-center justify-between px-6 z-10">
      <div className="flex items-center gap-2">
        <span className="text-accent-primary font-semibold text-lg">GitHub Analytics</span>
        <span className="text-xs bg-accent-primary/10 text-accent-primary border border-accent-primary/20 px-2 py-0.5 rounded-full font-mono">
          BETA
        </span>
      </div>

      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <div className="relative">
          <span className="absolute inset-y-0 left-3 flex items-center text-gray-500 text-sm">@</span>
          <input
            type="text"
            placeholder="GitHub username..."
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="input-field pl-7 w-56"
            disabled={loading}
          />
        </div>
        <button
          type="submit"
          className="btn-primary flex items-center gap-2"
          disabled={loading || !username.trim()}
        >
          {loading ? (
            <>
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Analyzing...
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
              </svg>
              Analyze
            </>
          )}
        </button>
      </form>
    </header>
  )
}
