import Link from "next/link";

export default function NotFound() {
  return (
    <div className="empty">
      <h3>Page not found</h3>
      <p>That runbook or page doesn’t exist.</p>
      <Link href="/" className="btn btn-primary">
        Back to runbooks
      </Link>
    </div>
  );
}
