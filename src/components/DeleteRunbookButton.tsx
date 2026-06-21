"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DeleteRunbookButton({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function onDelete() {
    if (!confirm(`Delete "${title}"? This removes the runbook and its history.`)) return;
    setBusy(true);
    const res = await fetch(`/api/runbooks/${id}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/");
      router.refresh();
    } else {
      setBusy(false);
      alert("Could not delete the runbook.");
    }
  }

  return (
    <button className="btn btn-danger btn-sm" onClick={onDelete} disabled={busy}>
      {busy ? "Deleting…" : "Delete"}
    </button>
  );
}
