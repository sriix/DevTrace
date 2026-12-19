# DevTrace

**Understand unfamiliar codebases with ease.**

DevTrace is a web application that helps developers explore public GitHub repositories, understand their structure, preview source files, and inspect project dependencies and scripts from one dashboard.

## Features

- **GitHub Repository Analysis:** Enter a public GitHub repository URL to retrieve repository information.
- **Repository Explorer:** Browse the repository's folders and files.
- **Code Preview:** Select a file to view its source code directly in the application.
- **Project Insights:** View package information, dependencies, development dependencies, and available scripts from `package.json`.
- **Recent Repositories:** Save and retrieve recently analyzed repositories using MongoDB.
- **Input Validation:** Handle invalid URLs, missing repositories, and file retrieval errors.

## Tech Stack

**Frontend**
- React.js
- Vite
- CSS
- Axios
- Lucide React

**Backend**
- Node.js
- Express.js
- Mongoose

**Database**
- MongoDB

**External API**
- GitHub REST API

## Project Architecture

```text
DevTrace/
│
├── client/
│   └── src/
│       ├── App.jsx
│       ├── App.css
│       └── index.css
│
├── server/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── .env
│
├── .gitignore
└── README.md
```

The React frontend communicates with the Express backend through REST API endpoints. The backend retrieves repository information and file contents from the GitHub REST API and uses MongoDB to store recent repository records.

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB database
- Git

### 1. Clone the repository

```bash
git clone https://github.com/sriix/DevTrace.git
cd DevTrace
```

### 2. Install frontend dependencies

```bash
cd client
npm install
```

### 3. Install backend dependencies

Open another terminal:

```bash
cd server
npm install
```

### 4. Configure environment variables

Create a `.env` file inside the `server` folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
GITHUB_TOKEN=your_github_personal_access_token
```

Keep your credentials private. Never commit the `.env` file to GitHub.

### 5. Run the backend

From the `server` folder:

```bash
npm run dev
```

### 6. Run the frontend

From the `client` folder:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/repositories/analyze` | Analyze a GitHub repository |
| GET | `/api/repositories/file` | Retrieve selected file contents |

The analyze endpoint accepts a GitHub repository URL through the `url` query parameter.

The file endpoint accepts the repository owner, repository name, file path, and branch as query parameters.

## Testing

The following workflows were manually tested:

- Valid GitHub repository analysis.
- Invalid repository URL validation.
- Handling of repositories that do not exist.
- Browsing repository files and folders.
- Loading source code in the preview panel.
- Displaying package information and dependency insights.
- Saving and retrieving recent repositories after refreshing the application.

## Current Limitations

- Currently supports public GitHub repositories.
- Repository structure is limited to the first 300 files and folders returned.
- File previews are limited to 300 KB.
- Dependency insights are based on the root-level `package.json`.
- AI-powered code explanations and advanced code analysis are not currently implemented.

## AI-Assisted Development

GitHub Copilot CLI through Code0 was used as a development assistant during the development and review of DevTrace.

### Task 1: Backend Code Review
- Reviewed backend structure, API routes, MongoDB integration, validation, and error handling.
- Identified duplicated repository-analysis logic and unused issue-related code.
- Verified the findings and removed the unused issue route.

### Task 2: Frontend and Backend Integration Review
- Reviewed communication between the React frontend and Express backend.
- Identified potential issues with API configuration, loading states, and file-preview responses.
- Verified API communication and tested repository analysis and file previews.

### Task 3: Testing and Code Quality Review
- Reviewed testing coverage and code organization.
- Identified missing automated tests and opportunities to improve maintainability.
- Manually tested repository analysis, file previews, package insights, and recent repository history.

AI suggestions were reviewed and verified before making changes.

## Future Improvements

- AI-assisted code explanations.
- Code dependency and relationship analysis.
- Support for additional repository analysis features.
- More comprehensive automated testing.

---

**DevTrace — Explore codebases. Understand projects.**