import os
import httpx
from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from database import get_cached_user, cache_user
from dotenv import load_dotenv

load_dotenv()

GITHUB_API = "https://api.github.com"
GITHUB_TOKEN = os.getenv("GITHUB_TOKEN")
HEADERS = {
    "Accept": "application/vnd.github+json",
    "Authorization": f"Bearer {GITHUB_TOKEN}" if GITHUB_TOKEN else None
}

async def _get(url: str, params: dict = None):
    async with httpx.AsyncClient() as client:
        try:
            resp = await client.get(url, headers=HEADERS, params=params, timeout=15.0)
            if resp.status_code == 404:
                raise HTTPException(status_code=404, detail="GitHub resource not found")
            if resp.status_code == 403:
                raise HTTPException(status_code=429, detail="GitHub API rate limit exceeded or unauthorized.")
            resp.raise_for_status()
            return resp.json()
        except HTTPException:
            raise
        except Exception as e:
            raise HTTPException(status_code=502, detail=f"GitHub API error: {str(e)}")

async def get_user(db: AsyncSession, username: str) -> dict:
    cached = await get_cached_user(db, username)
    if cached:
        return cached
    data = await _get(f"{GITHUB_API}/users/{username}")
    await cache_user(db, username, data)
    return data

async def get_repos(username: str) -> list:
    all_repos = []
    page = 1
    while True:
        page_data = await _get(
            f"{GITHUB_API}/users/{username}/repos",
            params={"per_page": 100, "page": page, "sort": "updated"},
        )
        if not page_data:
            break
        all_repos.extend(page_data)
        if len(page_data) < 100:
            break
        page += 1
    return all_repos

async def get_commits(owner: str, repo: str, per_page: int = 100) -> list:
    commits = []
    page = 1
    while True:
        try:
            page_data = await _get(
                f"{GITHUB_API}/repos/{owner}/{repo}/commits",
                params={"per_page": per_page, "page": page},
            )
        except HTTPException as e:
            if e.status_code == 409:  # empty repo
                break
            raise
        if not page_data:
            break
        commits.extend(page_data)
        if len(page_data) < per_page or page >= 5:  # cap at 500 commits
            break
        page += 1
    return commits

async def get_languages(owner: str, repo: str) -> dict:
    return await _get(f"{GITHUB_API}/repos/{owner}/{repo}/languages")

async def get_contributors(owner: str, repo: str) -> list:
    try:
        data = await _get(
            f"{GITHUB_API}/repos/{owner}/{repo}/contributors",
            params={"per_page": 30},
        )
        return data
    except HTTPException as e:
        if e.status_code == 404:
            return []
        raise
