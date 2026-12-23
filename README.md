# GitHub Analytics Dashboard

A full-stack web application that analyzes GitHub users and repositories through the GitHub REST API. It presents repository statistics, contributor information, activity trends, repository health indicators, and user comparisons in an interactive dashboard.

## Features

- **GitHub profile lookup** — retrieve public profile information for a GitHub username.
- **Repository overview** — browse repositories and inspect stars, forks, open issues, primary language, and update information.
- **Analytics dashboard** — aggregate repository, star, fork, issue, commit, contributor, and language statistics.
- **Repository health scores** — calculate a score from stars and open issues and categorize repositories as Healthy, Moderate, or At Risk.
- **Activity heatmap** — visualize commit activity by date.
- **Contributor leaderboard** — display contributors and contribution counts.
- **User comparison** — compare analytics for two GitHub users.
- **Repository insights** — view language usage and basic repository code-pattern metrics.
- **Alerts** — generate activity and repository-related alerts.
- **Responsive dashboard UI** — navigation, statistics cards, tables, charts, and dark-mode styling.

## Tech Stack

### Frontend
- React 18
- Vite
- React Router
- Axios
- Recharts
- Tailwind CSS

### Backend
- Python
- FastAPI
- Uvicorn
- HTTPX
- Pydantic

### Database
- PostgreSQL
- SQLAlchemy 2 (async)
- asyncpg

### External API
- GitHub REST API

## Project Structure

```text
github-analytics/
├── backend/
│   ├── main.py                 # FastAPI app and router setup
│   ├── database.py             # SQLAlchemy engine, models, and DB helpers
│   ├── requirements.txt        # Python dependencies
│   ├── .env.example            # Environment variable template
│   ├── models/
│   │   └── repository.py       # Pydantic data models
│   ├── routes/
│   │   ├── github_routes.py    # GitHub data endpoints
│   │   └── analytics_routes.py # Analytics endpoints
│   └── services/
│       ├── github_service.py   # GitHub API integration
│       └── analytics_service.py# Analytics calculations
├── frontend/
│   ├── src/
│   │   ├── components/         # Dashboard UI components
│   │   ├── pages/              # Dashboard and comparison pages
│   │   ├── services/api.js     # Frontend API client
│   │   ├── App.jsx              # Routing and application shell
│   │   └── main.jsx             # React entry point
│   ├── package.json
│   └── vite.config.js
└── render.yaml                  # Render deployment configuration
```

## Getting Started

### Prerequisites

- Python 3.10+ (recommended)
- Node.js and npm
- PostgreSQL database
- GitHub account and a personal access token (optional, but recommended to increase API rate limits)

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd github-analytics
```

### 2. Configure the backend

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment:

**Windows**
```bash
.venv\Scripts\activate
```

**macOS / Linux**
```bash
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file in the `backend/` directory using `.env.example` as a template:

```env
GITHUB_TOKEN=your_github_personal_access_token
DATABASE_URL=postgresql+asyncpg://postgres:your_password@localhost:5432/github_analytics
PORT=8000
```

Create a PostgreSQL database named `github_analytics`, then start the backend:

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at `http://localhost:8000`. Interactive API documentation is available at:

- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

### 3. Configure and run the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Vite will print the local development URL (commonly `http://localhost:5173`).

If the frontend API URL is configurable in your setup, set `VITE_API_URL` to your backend URL, for example:

```env
VITE_API_URL=http://localhost:8000
```

## API Endpoints

The backend registers GitHub and analytics routes at the root path.

### GitHub data

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/user/{username}` | Get GitHub user profile |
| GET | `/repos/{username}` | List user repositories |
| GET | `/commits/{owner}/{repo}` | Get repository commits |
| GET | `/languages/{owner}/{repo}` | Get repository language byte counts |
| GET | `/contributors/{owner}/{repo}` | Get repository contributors |

### Analytics

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/stats/{username}` | Aggregated user and repository statistics |
| GET | `/health/{username}` | Repository health scores |
| GET | `/alerts/{username}` | Repository/activity alerts |
| GET | `/leaderboard/{username}` | Contributor leaderboard data |
| GET | `/heatmap/{owner}/{repo}` | Commit counts grouped by date |
| GET | `/compare/{user1}/{user2}` | Compare two GitHub users |
| GET | `/analyzer/{owner}/{repo}` | Basic repository language and complexity metrics |

## Analytics Notes

- Repository health is calculated using stars relative to open issues, then scaled and capped for display.
- Health categories are **Healthy**, **Moderate**, and **At Risk**.
- Commit heatmap data is grouped by commit date.
- Repository analysis uses language byte counts to estimate lines of code and indicate rough complexity. These are estimates, not precise source-code measurements.
- Some aggregated commit and pull-request values are approximations based on the data currently collected by the application.

## Deployment

A `render.yaml` file is included with Render service definitions for the FastAPI backend and React/Vite frontend.

Configure the following environment variables in your deployment environment:

- `GITHUB_TOKEN` — GitHub API token
- `DATABASE_URL` — PostgreSQL connection URL for the backend
- `VITE_API_URL` — API base URL used by the frontend

Review the frontend static-site build and start commands in `render.yaml` against your hosting provider's requirements before deploying.

## Usage

1. Open the dashboard in your browser.
2. Enter a GitHub username.
3. Analyze the profile to load its repositories and metrics.
4. Explore repositories, contributors, activity, health scores, and alerts.
5. Use the comparison page to compare two GitHub accounts.

## Limitations

- The application primarily analyzes public GitHub data.
- GitHub API rate limits may apply; adding a token can improve available limits.
- Commit collection is capped by the backend service to limit API requests.
- Some metrics, including pull-request totals and code complexity, are approximations.
- The repository analyzer does not perform a full static code analysis.

## Future Enhancements

- More accurate pull request and issue analytics
- Advanced repository quality and maintainability metrics
- Improved caching and background refresh
- Export analytics reports
- More detailed filtering and date-range analysis
- Authentication and personalized dashboards

