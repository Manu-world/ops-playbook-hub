import Link from "next/link";
import { notFound } from "next/navigation";
import { getStore } from "@/lib/db";
import { renderMarkdown } from "@/lib/markdown";
import { formatDateTime, timeAgo } from "@/lib/format";
import DeleteRunbookButton from "@/components/DeleteRunbookButton";

export const dynamic = "force-dynamic";

export default async function RunbookDetailPage({ params }: { params: { id: string } }) {
  const store = getStore();
  const [runbook, revisions] = await Promise.all([
    store.getRunbook(params.id),
    store.listRevisions(params.id),
  ]);

  if (!runbook) notFound();

  const html = renderMarkdown(runbook.content);

  return (
    <>
      <div className="breadcrumb">
        <Link href="/">Runbooks</Link> / {runbook.title}
      </div>

      <div className="detail-head">
        <h1 className="page-title">{runbook.title}</h1>
        <p className="page-sub">{runbook.description}</p>
        <div className="meta-row" style={{ marginTop: 10 }}>
          <span className="pill">v{runbook.currentVersion}</span>
          <span>Updated {timeAgo(runbook.updatedAt)}</span>
          <span>Created {formatDateTime(runbook.createdAt)}</span>
        </div>
        <div className="detail-actions">
          <Link href={`/runbooks/${runbook.id}/edit`} className="btn btn-primary btn-sm">
            Edit
          </Link>
          <DeleteRunbookButton id={runbook.id} title={runbook.title} />
        </div>
      </div>

      <div className="grid">
        <div className="content-box" dangerouslySetInnerHTML={{ __html: html }} />

        <aside className="card">
          <h2 className="sidebar-title">Version history</h2>
          <div className="rev-list">
            {revisions.map((rev) => {
              const hasPrevious = rev.version > 1;
              return (
                <div key={rev.id} className="rev-item">
                  <div>
                    <div>
                      <span className="rev-version">v{rev.version}</span>{" "}
                      {rev.version === runbook.currentVersion && (
                        <span className="pill">current</span>
                      )}
                    </div>
                    <div className="rev-note">{rev.changeNote}</div>
                    <div className="rev-meta">
                      {rev.author} · {timeAgo(rev.createdAt)}
                    </div>
                    {hasPrevious && (
                      <div className="rev-links">
                        <Link href={`/runbooks/${runbook.id}/compare?v=${rev.version}`}>
                          Compare to v{rev.version - 1}
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </>
  );
}
