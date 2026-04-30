from pydantic import BaseModel
from typing import Optional


class RepoModel(BaseModel):
    id: int
    name: str
    full_name: str
    description: Optional[str] = None
    html_url: str
    stargazers_count: int = 0
    forks_count: int = 0
    open_issues_count: int = 0
    language: Optional[str] = None
    updated_at: Optional[str] = None
    created_at: Optional[str] = None
    pushed_at: Optional[str] = None
    size: int = 0
    watchers_count: int = 0
    default_branch: str = "main"
    fork: bool = False


class UserModel(BaseModel):
    login: str
    name: Optional[str] = None
    avatar_url: Optional[str] = None
    bio: Optional[str] = None
    public_repos: int = 0
    followers: int = 0
    following: int = 0
    created_at: Optional[str] = None
    html_url: str


class CommitModel(BaseModel):
    sha: str
    message: str
    author: Optional[str] = None
    date: Optional[str] = None
    url: Optional[str] = None


class ContributorModel(BaseModel):
    login: str
    avatar_url: Optional[str] = None
    contributions: int = 0
    html_url: Optional[str] = None
