from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import init_db
from routes.github_routes import router as github_router
from routes.analytics_routes import router as analytics_router

app = FastAPI(
    title="GitHub Analytics Dashboard API",
    version="1.0.0",
    description="Analyze GitHub users and repositories",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def on_startup():
    await init_db()


@app.get("/")
def root():
    return {"message": "GitHub Analytics Dashboard API", "version": "1.0.0"}


app.include_router(github_router, tags=["GitHub"])
app.include_router(analytics_router, tags=["Analytics"])
