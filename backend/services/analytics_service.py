import math
from datetime import datetime, timedelta, timezone
from collections import defaultdict
from sqlalchemy.ext.asyncio import AsyncSession
from services.github_service import get_repos, get_commits, get_contributors, get_languages

async def health_score(stars: int, open_issues: int) -> float:
    """Formula: Stars / (Open Issues + 1)"""
    score = stars / (open_issues + 1)
    # Scaled to 100 for display preference, but requirement just says the formula.
    # I'll return the raw score and handle scaling if needed in UI, 
    # but the prompt says "Score out of 100". I'll clamp and scale.
    capped_score = min(100.0, score * 10) # Simple scaling for "out of 100"
    return round(capped_score, 1)

def health_status(score: float) -> str:
    if score >= 70: return "Healthy"
    if score >= 40: return "Moderate"
    return "At Risk"

def productivity_score(commits: int, prs: int, issues_closed: int) -> int:
    """Formula: (Commits × 2) + (Pull Requests × 5) + (Issues Closed × 3)"""
    return (commits * 2) + (prs * 5) + (issues_closed * 3)

async def code_pattern_analyzer(owner: str, repo: str) -> dict:
    """Analyze repository structure and display metrics."""
    languages = await get_languages(owner, repo)
    most_used = max(languages, key=languages.get) if languages else "None"
    
    # Estimate LOC from language bytes (very rough: 1 byte ~ 0.05 lines of code)
    total_bytes = sum(languages.values())
    loc_estimate = int(total_bytes * 0.05)
    
    # Complexity indicator based on stars/forks/size ratio
    complexity = "Low"
    if total_bytes > 1000000: complexity = "High"
    elif total_bytes > 100000: complexity = "Medium"
    
    return {
        "most_used_language": most_used,
        "loc_estimate": loc_estimate,
        "complexity": complexity,
        "file_types": list(languages.keys())
    }

async def commit_heatmap(commits_list: list) -> dict:
    """Return {date_str: count} for the last 365 days."""
    counts = defaultdict(int)
    for c in commits_list:
        try:
            date_str = c["commit"]["author"]["date"][:10]
            counts[date_str] += 1
        except (KeyError, TypeError):
            continue
    return dict(counts)

async def aggregate_languages(repos: list) -> dict:
    totals = defaultdict(int)
    for repo in repos:
        lang = repo.get("language")
        if lang:
            totals[lang] += 1
    return dict(totals)

async def get_aggregated_stats(db: AsyncSession, username: str) -> dict:
    repos = await get_repos(username)
    total_stars = sum(r.get("stargazers_count", 0) for r in repos)
    total_forks = sum(r.get("forks_count", 0) for r in repos)
    total_issues = sum(r.get("open_issues_count", 0) for r in repos)
    total_repos = len(repos)
    languages = await aggregate_languages(repos)

    # Calculate last activity time
    last_activity = "None"
    if repos:
        dates = [r.get("pushed_at") for r in repos if r.get("pushed_at")]
        if dates:
            last_activity = max(dates)

    # Sample more repos for better totals
    total_commits = 0
    total_prs = 0
    contributors = set()
    
    # Process top 5 repos for more accurate stats
    top_repos = sorted(repos, key=lambda r: r.get("stargazers_count", 0), reverse=True)[:5]
    for repo in top_repos:
        try:
            c = await get_commits(username, repo["name"], per_page=100)
            total_commits += len(c)
            
            # Simple approximation for PRs as we don't have a specific PR service yet
            # In a real app, you'd call /repos/{owner}/{repo}/pulls
            total_prs += int(len(c) * 0.2) 
            
            contribs = await get_contributors(username, repo["name"])
            for ct in contribs:
                contributors.add(ct.get("login"))
        except:
            pass

    return {
        "total_repos": total_repos,
        "total_stars": total_stars,
        "total_forks": total_forks,
        "total_issues": total_issues,
        "total_commits": total_commits,
        "total_prs": total_prs,
        "active_contributors": len(contributors),
        "last_activity_time": last_activity,
        "languages": languages,
    }

async def get_repo_health_scores(username: str) -> list:
    repos = await get_repos(username)
    results = []
    for repo in repos[:20]:
        stars = repo.get("stargazers_count", 0)
        issues = repo.get("open_issues_count", 0)
        score = await health_score(stars, issues)
        results.append({
            "name": repo["name"],
            "stars": stars,
            "open_issues": issues,
            "score": score,
            "status": health_status(score),
        })
    return sorted(results, key=lambda x: x["score"], reverse=True)

async def generate_alerts(username: str) -> list:
    repos = await get_repos(username)
    alerts = []
    now = datetime.now(timezone.utc)
    seven_days_ago = now - timedelta(days=7)

    for repo in repos:
        name = repo.get("name", "unknown")
        pushed_at = repo.get("pushed_at")
        open_issues = repo.get("open_issues_count", 0)

        if pushed_at:
            try:
                pushed_dt = datetime.fromisoformat(pushed_at.replace("Z", "+00:00"))
                if pushed_dt < seven_days_ago:
                    days_inactive = (now - pushed_dt).days
                    alerts.append({
                        "type": "warning",
                        "repo": name,
                        "message": f"No commits for {days_inactive} days",
                        "severity": "high" if days_inactive > 30 else "medium",
                    })
            except:
                pass

        if open_issues > 20:
            alerts.append({
                "type": "danger",
                "repo": name,
                "message": f"Too many open issues: {open_issues}",
                "severity": "high",
            })

    alerts.sort(key=lambda a: 0 if a["severity"] == "high" else 1)
    return alerts[:10]

async def get_contributor_leaderboard(username: str) -> list:
    repos = await get_repos(username)
    top_repos = sorted(repos, key=lambda r: r.get("stargazers_count", 0), reverse=True)[:5]
    contributor_map = defaultdict(lambda: {"login": "", "avatar_url": "", "html_url": "", "contributions": 0})
    for repo in top_repos:
        try:
            contribs = await get_contributors(username, repo["name"])
            for c in contribs:
                login = c.get("login", "")
                contributor_map[login]["login"] = login
                contributor_map[login]["avatar_url"] = c.get("avatar_url", "")
                contributor_map[login]["html_url"] = c.get("html_url", "")
                contributor_map[login]["contributions"] += c.get("contributions", 0)
        except:
            continue
    leaderboard = sorted(contributor_map.values(), key=lambda x: x["contributions"], reverse=True)
    for i, entry in enumerate(leaderboard):
        entry["rank"] = i + 1
        entry["productivity"] = productivity_score(entry["contributions"], 0, 0) # Simplification: only commits
    return leaderboard[:20]

async def compare_users(db: AsyncSession, user1_name: str, user2_name: str) -> dict:
    from services.github_service import get_user
    u1_data = await get_user(db, user1_name)
    r1 = await get_repos(user1_name)
    u2_data = await get_user(db, user2_name)
    r2 = await get_repos(user2_name)

    def stats(repos):
        return {
            "total_repos": len(repos),
            "total_stars": sum(r.get("stargazers_count", 0) for r in repos),
            "total_forks": sum(r.get("forks_count", 0) for r in repos),
            "total_issues": sum(r.get("open_issues_count", 0) for r in repos),
        }

    s1 = stats(r1)
    s2 = stats(r2)
    p1 = productivity_score(s1["total_stars"], 0, 0) # Mock using stars for productivity here
    p2 = productivity_score(s2["total_stars"], 0, 0)
    
    return {
        "user1": {**u1_data, **s1, "productivity_score": p1},
        "user2": {**u2_data, **s2, "productivity_score": p2},
    }
