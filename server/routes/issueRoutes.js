
const express = require("express");

const router = express.Router();

// Analyze a public GitHub repository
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

    const parts = parsedUrl.pathname
      .split("/")
      .filter(Boolean);

    if (parts.length !== 2) {
      return res.status(400).json({
        message: "Use this format: https://github.com/owner/repository",
      });
    }

    const [owner, repository] = parts;

    const headers = {
      Accept: "application/vnd.github+json",
      "User-Agent": "DevTrace",
    };

    // Get repository information
    const repoResponse = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}`,
      { headers }
    );

    if (repoResponse.status === 404) {
      return res.status(404).json({
        message: "Repository not found. Check the URL or repository visibility.",
      });
    }

    if (!repoResponse.ok) {
      return res.status(repoResponse.status).json({
        message: "Unable to retrieve repository information from GitHub.",
      });
    }

    const repoData = await repoResponse.json();

    // Get repository file structure
    const treeResponse = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}/git/trees/${encodeURIComponent(repoData.default_branch)}?recursive=1`,
      { headers }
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

    res.json({
      repository: {
        name: repoData.name,
        fullName: repoData.full_name,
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
    });
  } catch (error) {
    console.error("Repository analysis error:", error.message);

    res.status(500).json({
      message: "Something went wrong while analyzing the repository.",
    });
  }
});

module.exports = router;
