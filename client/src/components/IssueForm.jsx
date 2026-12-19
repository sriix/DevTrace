
import { useEffect, useState } from "react";

function IssueForm({ onSubmit, editingIssue, onCancel }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [status, setStatus] = useState("Open");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editingIssue) {
      setTitle(editingIssue.title);
      setDescription(editingIssue.description || "");
      setPriority(editingIssue.priority);
      setStatus(editingIssue.status);
    } else {
      resetForm();
    }
  }, [editingIssue]);

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setPriority("Medium");
    setStatus("Open");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!title.trim() || saving) return;

    setSaving(true);

    try {
      const success = await onSubmit({
        title: title.trim(),
        description,
        priority,
        status
      });

      if (success) {
        resetForm();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="issue-form" onSubmit={handleSubmit}>
      <h2>{editingIssue ? "Update Issue" : "Create New Issue"}</h2>

      <input
        type="text"
        placeholder="Issue title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        required
      />

      <textarea
        placeholder="Describe the issue"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
      />

      <select
        value={priority}
        onChange={(event) => setPriority(event.target.value)}
      >
        <option value="Low">Low</option>
        <option value="Medium">Medium</option>
        <option value="High">High</option>
      </select>

      {editingIssue && (
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="Open">Open</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
        </select>
      )}

      <div className="form-actions">
        <button type="submit" disabled={saving}>
          {saving
            ? "Saving..."
            : editingIssue
              ? "Update Issue"
              : "Create Issue"}
        </button>

        {editingIssue && (
          <button type="button" onClick={onCancel} disabled={saving}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default IssueForm;
