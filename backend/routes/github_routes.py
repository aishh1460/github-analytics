from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from database import get_db
from services.github_service import get_user, get_repos, get_commits, get_languages, get_contributors

router = APIRouter()


@router.get("/user/{username}")
async def user_info(username: str, db: AsyncSession = Depends(get_db)):
    return await get_user(db, username)


@router.get("/repos/{username}")
async def user_repos(username: str):
    repos = await get_repos(username)
    return [
        {
            "id": r.get("id"),
            "name": r.get("name"),
            "full_name": r.get("full_name"),
            "description": r.get("description"),
            "html_url": r.get("html_url"),
            "stargazers_count": r.get("stargazers_count", 0),
            "forks_count": r.get("forks_count", 0),
            "open_issues_count": r.get("open_issues_count", 0),
            "language": r.get("language"),
            "updated_at": r.get("updated_at"),
            "pushed_at": r.get("pushed_at"),
            "fork": r.get("fork", False),
        }
        for r in repos
    ]


@router.get("/commits/{owner}/{repo}")
async def repo_commits(owner: str, repo: str):
    commits = await get_commits(owner, repo)
    result = []
    for c in commits:
        commit_data = c.get("commit", {})
        author = commit_data.get("author", {})
        result.append({
            "sha": c.get("sha", "")[:7],
            "message": commit_data.get("message", "").split("\n")[0][:100],
            "author": author.get("name"),
            "date": author.get("date"),
            "url": c.get("html_url"),
        })
    return result


@router.get("/languages/{owner}/{repo}")
async def repo_languages(owner: str, repo: str):
    return await get_languages(owner, repo)


@router.get("/contributors/{owner}/{repo}")
async def repo_contributors(owner: str, repo: str):
    contribs = await get_contributors(owner, repo)
    return [
        {
            "login": c.get("login"),
            "avatar_url": c.get("avatar_url"),
            "contributions": c.get("contributions", 0),
            "html_url": c.get("html_url"),
        }
        for c in contribs
    ]
