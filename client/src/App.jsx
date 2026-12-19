
import { useState, useEffect, useRef } from "react";
import "./App.css";
import axios from "axios";
import {
  GitBranch as Github,
  Search,
  FolderGit2,
  Code2,
  GitBranch,
  Sparkles,
  LayoutDashboard,
  ChevronRight,
  FileCode2,
  Menu,
  X,
  LoaderCircle,
} from "lucide-react";

const API_URL = `${
  import.meta.env.VITE_API_URL || "http://localhost:5000"
}/api/repositories`;

function App() {
  const [repoUrl, setRepoUrl] = useState("");
  const [repository, setRepository] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileContent, setFileContent] = useState("");
  const [fileLoading, setFileLoading] = useState(false);
  const [fileError, setFileError] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [recentRepositories, setRecentRepositories] = useState([]);

  // Tracks the latest file request to prevent outdated responses.
  const fileRequestId = useRef(0);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await axios.get(`${API_URL}/history`);
        setRecentRepositories(response.data);
      } catch (error) {
        console.error("Unable to load repository history:", error);
      }
    };

    fetchHistory();
  }, []);

  const handleAnalyze = async (event) => {
    event.preventDefault();

    // Ignore any previous file request when starting a new analysis.
    fileRequestId.current += 1;
    setFileLoading(false);

    if (!repoUrl.trim()) {
      setError("Please enter a GitHub repository URL.");
      return;
    }

    setLoading(true);
    setError("");
    setRepository(null);
    setSelectedFile(null);
    setFileContent("");
    setFileError("");

    try {
      const response = await axios.get(`${API_URL}/analyze`, {
        params: { url: repoUrl.trim() },
      });

      setRepository(response.data);

      const historyResponse = await axios.get(`${API_URL}/history`);
      setRecentRepositories(historyResponse.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to analyze repository. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleFileClick = async (file) => {
    if (!repository) return;

    // Give this request a unique ID.
    const requestId = ++fileRequestId.current;

    setSelectedFile(file.path);
    setFileContent("");
    setFileError("");
    setFileLoading(true);

    try {
      const response = await axios.get(`${API_URL}/file`, {
        params: {
          owner: repository.repository.owner,
          repository: repository.repository.name,
          path: file.path,
          branch: repository.repository.defaultBranch,
        },
      });

      // Ignore the response if another file was selected afterwards.
      if (requestId !== fileRequestId.current) return;

      setFileContent(response.data.content);
    } catch (err) {
      if (requestId !== fileRequestId.current) return;

      setFileError(
        err.response?.data?.message ||
          "Unable to load this file. Please try again."
      );
    } finally {
      if (requestId === fileRequestId.current) {
        setFileLoading(false);
      }
    }
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <Code2 size={22} />
          </div>
          <span>
            DevTrace<span className="brand-dot">.</span>
          </span>
          <button
            className="close-sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="nav-section">
          <p className="nav-label">WORKSPACE</p>

          <button className="nav-item active">
            <LayoutDashboard size={18} />
            <span>Overview</span>
          </button>

          <button className="nav-item" disabled>
            <FolderGit2 size={18} />
            <span>Repositories</span>
            <span className="soon-tag">Soon</span>
          </button>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <Sparkles size={18} />
            <p>Understand your codebase. Build with confidence.</p>
          </div>
          <span className="version">DEVTRACE · VERSION 1.0</span>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button
            className="menu-button"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={21} />
          </button>

          <div className="breadcrumb">
            Workspace <ChevronRight size={14} /> Overview
          </div>

          <div className="topbar-status">
            <span className="status-dot" /> Developer workspace
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-section">
            <div className="eyebrow">
              <Sparkles size={15} /> YOUR CODEBASE COMPANION
            </div>

            <h1>
              Understand your codebase,
              <br />
              <span>without the guesswork.</span>
            </h1>

            <p>
              Explore repository structure and discover what makes your project work.
            </p>
          </section>

          <section className="analyzer-card">
            <div className="card-heading">
              <div className="heading-icon">
                <Github size={21} />
              </div>
              <div>
                <h2>Analyze a repository</h2>
                <p>Start by entering a public GitHub repository URL.</p>
              </div>
            </div>

            <form onSubmit={handleAnalyze}>
              <label htmlFor="repo-url">GITHUB REPOSITORY URL</label>

              <div className="url-input-wrap">
                <Github size={19} />

                <input
                  id="repo-url"
                  type="url"
                  placeholder="https://github.com/owner/repository"
                  value={repoUrl}
                  onChange={(event) => setRepoUrl(event.target.value)}
                />

                <button
                  type="submit"
                  className="analyze-button"
                  disabled={loading}
                >
                  {loading ? (
                    "Analyzing..."
                  ) : (
                    <>
                      <Search size={17} /> Analyze Repository
                    </>
                  )}
                </button>
              </div>
            </form>

            {error && <div className="error-message">{error}</div>}
          </section>

          {recentRepositories.length > 0 && (
            <section className="recent-section">
              <div className="panel-heading">
                <div>
                  <FolderGit2 size={18} />
                  <h3>Recently Analyzed</h3>
                </div>
                <span>{recentRepositories.length} repositories</span>
              </div>

              <div className="recent-repository-list">
                {recentRepositories.map((repo) => (
                  <button
                    className="recent-repository"
                    key={repo.fullName}
                    onClick={() => setRepoUrl(repo.url)}
                  >
                    <div className="recent-repo-icon">
                      <Github size={18} />
                    </div>

                    <div className="recent-repo-details">
                      <strong>{repo.fullName}</strong>
                      <span>{repo.language || "Language not specified"}</span>
                    </div>

                    <span className="recent-repo-stars">
                      ★ {repo.stars}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {repository && (
            <>
              <section className="repository-summary">
                <div className="repo-heading">
                  <div className="repo-icon">
                    <FolderGit2 size={23} />
                  </div>

                  <div className="repo-title">
                    <h2>{repository.repository.fullName}</h2>
                    <p>
                      {repository.repository.description ||
                        "No description provided."}
                    </p>
                  </div>

                  <a
                    href={repository.repository.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View on GitHub <ChevronRight size={15} />
                  </a>
                </div>

                <div className="repo-stats">
                  <div>
                    <span>PRIMARY LANGUAGE</span>
                    <strong>
                      {repository.repository.language || "Not specified"}
                    </strong>
                  </div>

                  <div>
                    <span>DEFAULT BRANCH</span>
                    <strong>{repository.repository.defaultBranch}</strong>
                  </div>

                  <div>
                    <span>STARS</span>
                    <strong>{repository.repository.stars}</strong>
                  </div>

                  <div>
                    <span>FORKS</span>
                    <strong>{repository.repository.forks}</strong>
                  </div>
                </div>
              </section>

              <section className="insights-panel">
                <div className="panel-heading">
                  <div>
                    <Sparkles size={18} />
                    <h3>Project Insights</h3>
                  </div>
                  <span>Package analysis</span>
                </div>

                {repository.insights?.packageFound ? (
                  <div className="project-insights-content">
                    <div className="project-info">
                      <div className="info-card">
                        <span>PROJECT NAME</span>
                        <strong>
                          {repository.insights.packageInfo.name}
                        </strong>
                      </div>

                      <div className="info-card">
                        <span>VERSION</span>
                        <strong>
                          {repository.insights.packageInfo.version}
                        </strong>
                      </div>

                      <div className="info-card">
                        <span>MAIN ENTRY</span>
                        <strong>
                          {repository.insights.packageInfo.main}
                        </strong>
                      </div>
                    </div>

                    <div className="insight-counts">
                      <div className="insight-count">
                        <strong>
                          {repository.insights.dependencyCount}
                        </strong>
                        <span>Dependencies</span>
                        <small>Packages used by the project</small>
                      </div>

                      <div className="insight-count">
                        <strong>
                          {repository.insights.devDependencyCount}
                        </strong>
                        <span>Development Dependencies</span>
                        <small>Packages used during development</small>
                      </div>
                    </div>

                    <div className="dependency-section">
                      <h4>Project Dependencies</h4>

                      <div className="dependency-list">
                        {repository.insights.dependencies.length > 0 ? (
                          repository.insights.dependencies.map(
                            (dependency) => (
                              <span
                                className="dependency-tag"
                                key={dependency}
                              >
                                {dependency}
                              </span>
                            )
                          )
                        ) : (
                          <p>No production dependencies listed.</p>
                        )}
                      </div>
                    </div>

                    <div className="dependency-section">
                      <h4>Useful Commands</h4>

                      <div className="script-list">
                        {["start", "dev", "build", "test", "lint"].map(
                          (name) => {
                            const command =
                              repository.insights.packageInfo.scripts?.[name];

                            return command ? (
                              <div className="script-row" key={name}>
                                <code>npm run {name}</code>
                                <span>{command}</span>
                              </div>
                            ) : null;
                          }
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="insights-empty">
                    <FolderGit2 size={24} />
                    <h3>package.json not found</h3>
                    <p>
                      This repository does not have a root-level package.json file.
                    </p>
                  </div>
                )}
              </section>

              <section className="workspace-grid">
                <div className="workspace-panel">
                  <div className="panel-heading">
                    <div>
                      <FolderGit2 size={18} />
                      <h3>Repository Explorer</h3>
                    </div>
                    <span>{repository.structure.totalFiles} files</span>
                  </div>

                  <div className="file-list">
                    {repository.structure.folders.map((folder) => (
                      <div
                        className="file-row"
                        key={`folder-${folder.path}`}
                      >
                        <FolderGit2 size={16} />
                        <span>{folder.path}</span>
                        <span className="file-type">Folder</span>
                      </div>
                    ))}

                    {repository.structure.files.map((file) => (
                      <button
                        className={`file-row file-button ${
                          selectedFile === file.path ? "selected-file" : ""
                        }`}
                        key={file.path}
                        onClick={() => handleFileClick(file)}
                        title={`Open ${file.path}`}
                      >
                        <FileCode2 size={16} />
                        <span>{file.path}</span>
                        <span className="file-size">
                          {formatSize(file.size)}
                        </span>
                      </button>
                    ))}

                    {repository.structure.files.length === 0 && (
                      <p className="empty-state">No files found.</p>
                    )}
                  </div>

                  {repository.structure.truncated && (
                    <p className="truncation-note">
                      GitHub limited the returned repository tree.
                    </p>
                  )}
                </div>

                <div className="workspace-panel preview-panel">
                  <div className="panel-heading">
                    <div>
                      <Code2 size={18} />
                      <h3>Code Preview</h3>
                    </div>

                    {selectedFile && (
                      <span title={selectedFile}>
                        {selectedFile.split("/").pop()}
                      </span>
                    )}
                  </div>

                  <div className="code-preview">
                    {fileLoading ? (
                      <div className="preview-empty">
                        <LoaderCircle
                          className="loading-icon"
                          size={28}
                        />
                        <h3>Loading source code...</h3>
                        <p>Fetching the selected file from GitHub.</p>
                      </div>
                    ) : fileError ? (
                      <div className="preview-empty">
                        <Code2 size={27} />
                        <h3>Unable to preview file</h3>
                        <p>{fileError}</p>
                      </div>
                    ) : selectedFile ? (
                      <pre className="source-code">
                        <code>{fileContent}</code>
                      </pre>
                    ) : (
                      <div className="preview-empty">
                        <div className="preview-icon">
                          <Code2 size={27} />
                        </div>
                        <h3>Ready to explore</h3>
                        <p>
                          Select a source file to view its code here.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </section>
            </>
          )}

          {!repository && (
            <section className="insights-grid">
              <div className="insight-card">
                <div className="insight-icon purple">
                  <FolderGit2 size={20} />
                </div>
                <h3>Explore structure</h3>
                <p>
                  See how folders and files are organized across your repository.
                </p>
              </div>

              <div className="insight-card">
                <div className="insight-icon blue">
                  <Code2 size={20} />
                </div>
                <h3>Understand code</h3>
                <p>
                  Explore source files and understand the building blocks of a project.
                </p>
              </div>

              <div className="insight-card">
                <div className="insight-icon orange">
                  <GitBranch size={20} />
                </div>
                <h3>Trace dependencies</h3>
                <p>
                  Discover how different parts of a codebase connect.
                </p>
              </div>
            </section>
          )}

          <footer className="page-footer">
            <span>DEVTRACE</span>
            <span>
              Built for developers who like to understand the why.
            </span>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default App;
