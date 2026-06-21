import Link from "next/link";
import { getStore } from "@/lib/db";
import { timeAgo } from "@/lib/format";

export const dynamic = "force-dynamic";

const activityVerb: Record<string, string> = {
  created: "created",
  updated: "updated",
  deleted: "deleted",
};

export default async function HomePage() {
  const store = getStore();
  const [runbooks, activity] = await Promise.all([
    store.listRunbooks(),
    store.listActivity(12),
  ]);

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">Runbooks</h1>
          <p className="page-sub">
            Shared how-to guides for your team. Every edit is saved with full history.
          </p>
        </div>
        <Link href="/runbooks/new" className="btn btn-primary">
          + New runbook
        </Link>
      </div>

      <div className="grid">
        <div>
          {runbooks.length === 0 ? (
            <div className="card empty">
              <h3>No runbooks yet</h3>
              <p>Create your first runbook to get started.</p>
              <Link href="/runbooks/new" className="btn btn-primary">
                + New runbook
              </Link>
            </div>
          ) : (
            <div className="runbook-list">
              {runbooks.map((rb) => (
                <article key={rb.id} className="runbook-card">
                  <h3>
                    <Link href={`/runbooks/${rb.id}`}>{rb.title}</Link>
                  </h3>
                  <p>{rb.description || "No description."}</p>
                  <div className="meta-row">
                    <span className="pill">v{rb.currentVersion}</span>
                    <span>Updated {timeAgo(rb.updatedAt)}</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        <aside className="card">
          <h2 className="sidebar-title">Recent activity</h2>
          {activity.length === 0 ? (
            <p className="page-sub">Nothing yet.</p>
          ) : (
            <div>
              {activity.map((a) => (
                <div key={a.id} className="activity-item">
                  <span className={`dot ${a.type}`} />
                  <div>
                    <div>
                      <span className="who">{a.author}</span> {activityVerb[a.type] || a.type}{" "}
                      {a.type === "deleted" ? (
                        <strong>{a.runbookTitle}</strong>
                      ) : (
                        <Link href={`/runbooks/${a.runbookId}`}>{a.runbookTitle}</Link>
                      )}{" "}
                      {a.type !== "deleted" && <span className="pill">v{a.version}</span>}
                    </div>
                    <div className="when">{timeAgo(a.createdAt)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
