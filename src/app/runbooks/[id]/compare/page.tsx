import Link from "next/link";
import { notFound } from "next/navigation";
import { getStore } from "@/lib/db";
import { diffLines } from "@/lib/diff";
import { formatDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

const sign: Record<string, string> = { same: " ", added: "+", removed: "-" };

export default async function ComparePage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { v?: string };
}) {
  const store = getStore();
  const runbook = await store.getRunbook(params.id);
  if (!runbook) notFound();

  const newVersion = Number(searchParams.v ?? runbook.currentVersion);
  const oldVersion = newVersion - 1;

  if (!Number.isFinite(newVersion) || newVersion < 2) {
    return (
      <>
        <div className="breadcrumb">
          <Link href={`/runbooks/${runbook.id}`}>{runbook.title}</Link> / Compare
        </div>
        <p className="page-sub">Version 1 is the first version, so there is nothing to compare.</p>
      </>
    );
  }

  const [newer, older] = await Promise.all([
    store.getRevision(params.id, newVersion),
    store.getRevision(params.id, oldVersion),
  ]);

  if (!newer || !older) notFound();

  const titleDiff = older.title !== newer.title;
  const descDiff = older.description !== newer.description;
  const lines = diffLines(older.content, newer.content);
  const changed = lines.some((l) => l.op !== "same");

  return (
    <>
      <div className="breadcrumb">
        <Link href="/">Runbooks</Link> /{" "}
        <Link href={`/runbooks/${runbook.id}`}>{runbook.title}</Link> / Compare
      </div>

      <div className="page-head">
        <div>
          <h1 className="page-title">
            Comparing v{oldVersion} → v{newVersion}
          </h1>
          <p className="page-sub">
            v{newVersion} by {newer.author} · {formatDateTime(newer.createdAt)} — {newer.changeNote}
          </p>
        </div>
        <Link href={`/runbooks/${runbook.id}`} className="btn">
          Back to runbook
        </Link>
      </div>

      {(titleDiff || descDiff) && (
        <div className="card" style={{ marginBottom: 20 }}>
          {titleDiff && (
            <p style={{ margin: "4px 0" }}>
              <strong>Title:</strong> <span style={{ color: "#dc2626" }}>{older.title}</span> →{" "}
              <span style={{ color: "#16a34a" }}>{newer.title}</span>
            </p>
          )}
          {descDiff && (
            <p style={{ margin: "4px 0" }}>
              <strong>Description:</strong>{" "}
              <span style={{ color: "#dc2626" }}>{older.description || "(empty)"}</span> →{" "}
              <span style={{ color: "#16a34a" }}>{newer.description || "(empty)"}</span>
            </p>
          )}
        </div>
      )}

      {changed ? (
        <div className="diff">
          {lines.map((line, idx) => (
            <div key={idx} className={`diff-line ${line.op}`}>
              <span className="sign">{sign[line.op]}</span>
              <span>{line.text || "\u00a0"}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="page-sub">The steps are identical between these two versions.</p>
      )}
    </>
  );
}
