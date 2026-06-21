import Link from "next/link";
import { notFound } from "next/navigation";
import { getStore } from "@/lib/db";
import RunbookForm from "@/components/RunbookForm";

export const dynamic = "force-dynamic";

export default async function EditRunbookPage({ params }: { params: { id: string } }) {
  const store = getStore();
  const runbook = await store.getRunbook(params.id);
  if (!runbook) notFound();

  return (
    <>
      <div className="breadcrumb">
        <Link href="/">Runbooks</Link> / <Link href={`/runbooks/${runbook.id}`}>{runbook.title}</Link>{" "}
        / Edit
      </div>
      <div className="page-head">
        <div>
          <h1 className="page-title">Edit runbook</h1>
          <p className="page-sub">
            Saving creates version {runbook.currentVersion + 1}. The old version is kept in history.
          </p>
        </div>
      </div>
      <RunbookForm
        mode="edit"
        id={runbook.id}
        initial={{
          title: runbook.title,
          description: runbook.description,
          content: runbook.content,
        }}
      />
    </>
  );
}
