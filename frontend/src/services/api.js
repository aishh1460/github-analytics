import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  timeout: 30000,
})

export const fetchUser = (username) => api.get(`/user/${username}`)
export const fetchRepos = (username) => api.get(`/repos/${username}`)
export const fetchStats = (username) => api.get(`/stats/${username}`)
export const fetchCommits = (owner, repo) => api.get(`/commits/${owner}/${repo}`)
export const fetchLanguages = (owner, repo) => api.get(`/languages/${owner}/${repo}`)
export const fetchContributors = (owner, repo) => api.get(`/contributors/${owner}/${repo}`)
export const fetchHealth = (username) => api.get(`/health/${username}`)
export const fetchAlerts = (username) => api.get(`/alerts/${username}`)
export const fetchLeaderboard = (username) => api.get(`/leaderboard/${username}`)
export const fetchHeatmap = (owner, repo) => api.get(`/heatmap/${owner}/${repo}`)
export const compareUsers = (user1, user2) => api.get(`/compare/${user1}/${user2}`)
export const fetchAnalyzer = (owner, repo) => api.get(`/analyzer/${owner}/${repo}`)

export default api
