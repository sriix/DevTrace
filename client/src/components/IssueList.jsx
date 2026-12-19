
function IssueList({ issues, onEdit, onDelete }) {
  if (issues.length === 0) {
    return (
      <p className="empty-state">
        No issues found. Create your first issue!
      </p>
    );
  }

  const handleDelete = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this issue?"
    );

    if (confirmed) {
      onDelete(id);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  return (
    <div className="issue-list">
      {issues.map((issue) => (
        <div className="issue-card" key={issue._id}>
          <div>
            <h3>{issue.title}</h3>
            <p>{issue.description}</p>
            <small>Created: {formatDate(issue.createdAt)}</small>
          </div>

          <div className="issue-meta">
            <span className={`priority ${issue.priority.toLowerCase()}`}>
              {issue.priority}
            </span>

            <span className="status">{issue.status}</span>
          </div>

          <div className="issue-actions">
            <button onClick={() => onEdit(issue)}>Edit</button>
            <button onClick={() => handleDelete(issue._id)}>Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default IssueList;
