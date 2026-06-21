import Link from "next/link";
import RunbookForm from "@/components/RunbookForm";

export default function NewRunbookPage() {
  return (
    <>
      <div className="breadcrumb">
        <Link href="/">Runbooks</Link> / New
      </div>
      <div className="page-head">
        <div>
          <h1 className="page-title">New runbook</h1>
          <p className="page-sub">Write a guide your team can follow. You can edit it later.</p>
        </div>
      </div>
      <RunbookForm mode="create" />
    </>
  );
}
