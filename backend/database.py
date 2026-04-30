import os
import time
from datetime import datetime
from typing import Optional, List
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship
from sqlalchemy import String, Integer, Float, Text, ForeignKey, select, DateTime
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql+asyncpg://postgres:postgres@db:5432/github_analytics")

engine = create_async_engine(DATABASE_URL, echo=False)
AsyncSessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

class Base(DeclarativeBase):
    pass

class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(primary_key=True)
    username: Mapped[str] = mapped_column(String(100), unique=True, index=True)
    total_repos: Mapped[int] = mapped_column(default=0)
    total_commits: Mapped[int] = mapped_column(default=0)
    total_stars: Mapped[int] = mapped_column(default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    data: Mapped[str] = mapped_column(Text, nullable=True) # Full JSON raw data

class Repository(Base):
    __tablename__ = "repositories"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(255))
    stars: Mapped[int] = mapped_column(default=0)
    forks: Mapped[int] = mapped_column(default=0)
    open_issues: Mapped[int] = mapped_column(default=0)
    language: Mapped[Optional[str]] = mapped_column(String(100))
    last_updated: Mapped[datetime] = mapped_column(DateTime, nullable=True)
    owner_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    data: Mapped[str] = mapped_column(Text, nullable=True) # Full JSON raw data

class Contributor(Base):
    __tablename__ = "contributors"
    id: Mapped[int] = mapped_column(primary_key=True)
    username: Mapped[str] = mapped_column(String(100))
    commits: Mapped[int] = mapped_column(default=0)
    repository_id: Mapped[int] = mapped_column(ForeignKey("repositories.id"))

async def init_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

async def get_db():
    async with AsyncSessionLocal() as session:
        yield session

# Cache helpers (keeping them for now as simple wrappers if needed)
async def cache_user(db: AsyncSession, username: str, data: dict):
    # This is a simplified logic, ideally we would map data to User fields
    user = await db.scalar(select(User).where(User.username == username))
    if not user:
        user = User(username=username, data=str(data))
        db.add(user)
    else:
        user.data = str(data)
    await db.commit()

async def get_cached_user(db: AsyncSession, username: str):
    user = await db.scalar(select(User).where(User.username == username))
    if user:
        import json
        try:
            return json.loads(user.data.replace("'", '"')) # Simple hack, better use proper JSON column
        except:
            return None
    return None
