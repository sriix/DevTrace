
const express = require("express");
const Repository = require("../models/Repository");
const router = express.Router();

const githubHeaders = {
  Accept: "application/vnd.github+json",
  "User-Agent": "DevTrace",
  ...(process.env.GITHUB_TOKEN && {
    Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
  }),
};

// Retrieve a file from a public GitHub repository
async function getGitHubFile(owner, repository, path, branch) {
  const encodedPath = path
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/");

  const url =
    `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}` +
    `/contents/${encodedPath}?ref=${encodeURIComponent(branch)}`;

  const response = await fetch(url, { headers: githubHeaders });

  if (!response.ok) {
    return null;
  }

  const data = await response.json();

  if (
    Array.isArray(data) ||
    data.type !== "file" ||
    data.encoding !== "base64" ||
    !data.content
  ) {
    return null;
  }

  return Buffer.from(data.content, "base64").toString("utf8");
}

router.get("/analyze", async (req, res) => {
  try {
    const { url } = req.query;

    if (!url) {
      return res.status(400).json({
        message: "GitHub repository URL is required.",
      });
    }

    let parsedUrl;

    try {
      parsedUrl = new URL(url);
    } catch {
      return res.status(400).json({
        message: "Please enter a valid GitHub repository URL.",
      });
    }

    if (
      parsedUrl.hostname !== "github.com" ||
      parsedUrl.protocol !== "https:"
    ) {
      return res.status(400).json({
        message: "Only public GitHub repository URLs are supported.",
      });
    }

    const parts = parsedUrl.pathname.split("/").filter(Boolean);

    if (parts.length !== 2) {
      return res.status(400).json({
        message: "Use this format: https://github.com/owner/repository",
      });
    }

    const [owner, repository] = parts;

    const repoResponse = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}`,
      { headers: githubHeaders }
    );

    if (repoResponse.status === 404) {
      return res.status(404).json({
        message: "Repository not found. Check the URL or visibility.",
      });
    }

    if (!repoResponse.ok) {
  const errorDetails = await repoResponse.text();

  console.error(
    "GitHub API Error:",
    repoResponse.status,
    errorDetails
  );

  return res.status(repoResponse.status).json({
    message: `GitHub API error (${repoResponse.status}). ${errorDetails}`,
  });
}

    const repoData = await repoResponse.json();

    // Retrieve repository file structure
    const treeResponse = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}/git/trees/${encodeURIComponent(repoData.default_branch)}?recursive=1`,
      { headers: githubHeaders }
    );

    if (!treeResponse.ok) {
      return res.status(treeResponse.status).json({
        message: "Repository found, but its file structure could not be retrieved.",
      });
    }

    const treeData = await treeResponse.json();

    const files = (treeData.tree || [])
      .filter((item) => item.type === "blob")
      .slice(0, 300)
      .map((item) => ({
        path: item.path,
        type: "file",
        size: item.size || 0,
      }));

    const folders = (treeData.tree || [])
      .filter((item) => item.type === "tree")
      .slice(0, 300)
      .map((item) => ({
        path: item.path,
        type: "folder",
      }));

    // Read package.json to identify project dependencies and scripts
    let packageInfo = null;

    const packageContent = await getGitHubFile(
      owner,
      repository,
      "package.json",
      repoData.default_branch
    );

    if (packageContent) {
      try {
        const packageData = JSON.parse(packageContent);

        packageInfo = {
          name: packageData.name || repoData.name,
          version: packageData.version || "Not specified",
          main: packageData.main || "Not specified",
          dependencies: packageData.dependencies || {},
          devDependencies: packageData.devDependencies || {},
          scripts: packageData.scripts || {},
        };
      } catch {
        packageInfo = null;
      }
    }

    const dependencies = packageInfo
      ? Object.keys(packageInfo.dependencies)
      : [];

    const devDependencies = packageInfo
      ? Object.keys(packageInfo.devDependencies)
      : [];
// Save or update the analyzed repository in MongoDB
await Repository.findOneAndUpdate(
  { fullName: repoData.full_name },
  {
    owner,
    name: repoData.name,
    fullName: repoData.full_name,
    description: repoData.description || "",
    language: repoData.language || "Not specified",
    stars: repoData.stargazers_count,
    forks: repoData.forks_count,
    defaultBranch: repoData.default_branch,
    url: repoData.html_url,
    lastAnalyzedAt: new Date(),
  },
  {
    upsert: true,
    new: true,
    runValidators: true,
  }
);
    res.json({
      repository: {
        name: repoData.name,
        fullName: repoData.full_name,
        owner,
        description: repoData.description,
        language: repoData.language,
        stars: repoData.stargazers_count,
        forks: repoData.forks_count,
        defaultBranch: repoData.default_branch,
        url: repoData.html_url,
      },
      structure: {
        files,
        folders,
        totalFiles: files.length,
        truncated: treeData.truncated || false,
      },
      insights: {
        packageFound: Boolean(packageInfo),
        packageInfo,
        dependencyCount: dependencies.length,
        devDependencyCount: devDependencies.length,
        dependencies,
        devDependencies,
      },
    });
  } catch (error) {
    console.error("Repository analysis error:", error.message);

    res.status(500).json({
      message: "Something went wrong while analyzing the repository.",
    });
  }
});

// Fetch the contents of a selected source file
router.get("/file", async (req, res) => {
  try {
    const { owner, repository, path, branch } = req.query;

    if (!owner || !repository || !path || !branch) {
      return res.status(400).json({
        message: "Owner, repository, file path and branch are required.",
      });
    }

    if (
      typeof path !== "string" ||
      path.startsWith("/") ||
      path.split("/").some((part) => part === "..")
    ) {
      return res.status(400).json({
        message: "Invalid file path.",
      });
    }

    const content = await getGitHubFile(
      owner,
      repository,
      path,
      branch
    );

    if (content === null) {
      return res.status(404).json({
        message: "Unable to retrieve this file from GitHub.",
      });
    }

    if (Buffer.byteLength(content, "utf8") > 300000) {
      return res.status(413).json({
        message: "This file is too large to preview (maximum 300 KB).",
      });
    }

    res.json({
      path,
      name: path.split("/").pop(),
      size: Buffer.byteLength(content, "utf8"),
      content,
    });
  } catch (error) {
    console.error("File retrieval error:", error.message);

    res.status(500).json({
      message: "Something went wrong while retrieving the file.",
    });
  }
});

// Get recently analyzed repositories
router.get("/history", async (req, res) => {
  try {
    const repositories = await Repository.find()
      .sort({ lastAnalyzedAt: -1 })
      .limit(10);

    res.json(repositories);
  } catch (error) {
    console.error("Repository history error:", error.message);

    res.status(500).json({
      message: "Unable to retrieve repository history.",
    });
  }
});

module.exports = router;
