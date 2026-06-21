"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface Props {
  mode: "create" | "edit";
  id?: string;
  initial?: {
    title: string;
    description: string;
    content: string;
  };
}

const STARTER_CONTENT = `## When to use this
Describe the situation where this runbook applies.

## Steps
1. First step
2. Second step
3. Third step

## If it still fails
Who to escalate to and what to capture.`;

export default function RunbookForm({ mode, id, initial }: Props) {
  const router = useRouter();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [content, setContent] = useState(initial?.content ?? STARTER_CONTENT);
  const [author, setAuthor] = useState("");
  const [changeNote, setChangeNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!title.trim()) {
      setError("Please add a title.");
      return;
    }
    setBusy(true);

    const payload = { title, description, content, author, changeNote };
    const url = mode === "create" ? "/api/runbooks" : `/api/runbooks/${id}`;
    const method = mode === "create" ? "POST" : "PUT";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Something went wrong. Please try again.");
      setBusy(false);
      return;
    }

    const saved = await res.json();
    const targetId = mode === "create" ? saved.id : id;
    router.push(`/runbooks/${targetId}`);
    router.refresh();
  }

  return (
    <form className="form" onSubmit={onSubmit}>
      <div className="field">
        <label htmlFor="title">Title</label>
        <input
          id="title"
          className="input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Restart the web server"
        />
      </div>

      <div className="field">
        <label htmlFor="description">
          Short description <span className="hint">— one line shown in the list</span>
        </label>
        <input
          id="description"
          className="input"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What is this runbook for?"
        />
      </div>

      <div className="field">
        <label htmlFor="content">
          Steps <span className="hint">— Markdown supported (headings, lists, code)</span>
        </label>
        <textarea
          id="content"
          className="textarea"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
      </div>

      <div className="field">
        <label htmlFor="author">
          Your name <span className="hint">— recorded in the history (optional)</span>
        </label>
        <input
          id="author"
          className="input"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="anonymous"
        />
      </div>

      <div className="field">
        <label htmlFor="changeNote">
          Change note <span className="hint">— what changed and why (optional)</span>
        </label>
        <input
          id="changeNote"
          className="input"
          value={changeNote}
          onChange={(e) => setChangeNote(e.target.value)}
          placeholder={mode === "create" ? "Created runbook" : "e.g. Added rollback step"}
        />
      </div>

      {error && <p className="error-text">{error}</p>}

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? "Saving…" : mode === "create" ? "Create runbook" : "Save new version"}
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => router.back()}
          disabled={busy}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
