from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from database import get_db
from services.analytics_service import (
    get_aggregated_stats,
    get_repo_health_scores,
    generate_alerts,
    get_contributor_leaderboard,
    compare_users,
    commit_heatmap,
    code_pattern_analyzer,
)
from services.github_service import get_user, get_repos, get_commits

router = APIRouter()


@router.get("/stats/{username}")
async def aggregated_stats(username: str, db: AsyncSession = Depends(get_db)):
    return await get_aggregated_stats(db, username)


@router.get("/health/{username}")
async def health_scores(username: str):
    return await get_repo_health_scores(username)


@router.get("/alerts/{username}")
async def alerts(username: str):
    return await generate_alerts(username)


@router.get("/leaderboard/{username}")
async def leaderboard(username: str):
    return await get_contributor_leaderboard(username)


@router.get("/heatmap/{owner}/{repo}")
async def heatmap(owner: str, repo: str):
    commits = await get_commits(owner, repo)
    return await commit_heatmap(commits)


@router.get("/compare/{user1}/{user2}")
async def compare(user1: str, user2: str, db: AsyncSession = Depends(get_db)):
    return await compare_users(db, user1, user2)


@router.get("/analyzer/{owner}/{repo}")
async def analyzer(owner: str, repo: str):
    return await code_pattern_analyzer(owner, repo)
