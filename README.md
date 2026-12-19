# DevTrace – GitHub Repository Explorer

**Understand unfamiliar codebases with ease.**

DevTrace is a full-stack web application that helps developers explore public GitHub repositories, understand their structure, preview source files, and inspect project dependencies and scripts from a single dashboard.

## Features

### Repository Exploration
- Analyze public GitHub repositories using their repository URL.
- Retrieve repository details, including name, description, language, stars, forks, and default branch.
- Browse repository folders and files.
- View source code directly within the application.
- Display file sizes and repository structure.

### Project Insights
- Read project information from the root-level `package.json`.
- View project name, version, and main entry point.
- Display production and development dependency counts.
- Explore listed project dependencies.
- View available npm scripts such as start, dev, build, test, and lint.

### Recent Repository History
- Save recently analyzed repositories in MongoDB.
- Retrieve previously analyzed repository records.
- Access recent repository URLs from the dashboard.

### Additional Features
- Responsive dashboard interface.
- GitHub REST API integration.
- Input validation and error handling.
- Environment-based frontend API configuration.
- File preview request handling to avoid displaying outdated responses.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React.js, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| API Communication | Axios |
| External API | GitHub REST API |
| Icons | Lucide React |
| Version Control | Git, GitHub |

## Project Structure

```text
DevTrace/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   ├── .env
│   └── package.json
├── server/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   ├── .env
│   └── package.json
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites
- Node.js and npm
- MongoDB database
- Git
- GitHub Personal Access Token

### 1. Clone the Repository

```bash
git clone https://github.com/sriix/DevTrace.git
cd DevTrace
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the server folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
GITHUB_TOKEN=your_github_personal_access_token
```

Keep your credentials private. Never commit environment files to GitHub.

Start the backend:

```bash
npm run dev
```

Backend URL: `http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the client folder:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/repositories/analyze` | Analyze a GitHub repository |
| GET | `/api/repositories/file` | Retrieve source file contents |
| GET | `/api/repositories/history` | Retrieve recent repositories |

The analyze endpoint accepts a GitHub repository URL through the `url` query parameter.

The file endpoint accepts the repository owner, repository name, file path, and branch as query parameters.

## Application Workflow

1. Enter a public GitHub repository URL.
2. Submit the URL for repository analysis.
3. View repository information and statistics.
4. Explore folders and files in the Repository Explorer.
5. Select a file to view its source code.
6. Inspect project dependencies and available npm scripts.
7. Revisit previously analyzed repositories through Recent Repositories.

## Testing and Verification

The following application workflows were manually tested:

- Valid GitHub repository analysis.
- Invalid repository URL validation.
- Handling of non-existent repositories.
- Repository folder and file browsing.
- Source code retrieval and preview.
- Package information and dependency insights.
- Recent repository saving and retrieval.
- Application functionality after refreshing the page.
- File preview handling when switching between files.

No automated test suite has been implemented yet.

## Current Limitations

- Currently supports public GitHub repositories.
- Repository structure is limited to the first 300 files and folders returned.
- File previews are limited to 300 KB.
- Dependency insights are based on the root-level `package.json`.
- Automated testing is not yet implemented.
- AI-powered code explanations and RAG-based repository Q&A are not currently implemented.

## AI-Assisted Development – Code0

GitHub Copilot CLI through Code0 was used as a development assistant during the development and review of DevTrace.

### 1. Backend Code Review
- Reviewed backend structure, API routes, MongoDB integration, input validation, and error handling.
- Identified duplicated repository-analysis logic and unused issue-related code.
- Independently inspected the backend and removed the unused issue route and its server registration.
- **Outcome:** Improved backend organization and removed redundant route handling.

### 2. Frontend and Backend Integration Review
- Reviewed communication between the React frontend and Express backend.
- Identified potential issues involving API configuration, loading states, and file-preview responses.
- Independently verified API endpoints and tested repository analysis and file previews.
- **Outcome:** Improved API configuration and file-preview request handling.

### 3. Testing and Code Quality Review
- Reviewed testing coverage, code organization, and maintainability.
- Identified missing automated tests and opportunities to improve code structure.
- Manually tested repository analysis, file previews, package insights, and recent repository history.
- **Outcome:** Improved understanding of testing requirements and identified areas for future development.

### Independent Verification

Code0 was used as a code-review assistant. Its suggestions were reviewed against the actual implementation, and changes were independently checked through code inspection and manual application testing.

## Future Enhancements

- AI-assisted repository overviews.
- AI-powered source code explanations.
- RAG-based question answering over repository files.
- Code dependency and relationship analysis.
- Support for additional repository analysis features.
- Automated testing and expanded error handling.

## Repository

[DevTrace – GitHub](https://github.com/sriix/DevTrace)

## Screenshots

### Dashboard
![Dashboard](Screenshots/pic1.png)

### Repository Explorer
![Repository Explorer](Screenshots/pic3.png)

### Project Insights
![Project Insights](Screenshots/pic2.png)

---

**DevTrace — Explore codebases. Understand projects.**