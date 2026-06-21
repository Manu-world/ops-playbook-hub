import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const store = getStore();
  const runbooks = await store.listRunbooks();
  return NextResponse.json(runbooks);
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body.title !== "string" || !body.title.trim()) {
    return NextResponse.json({ error: "A title is required." }, { status: 400 });
  }

  const store = getStore();
  const runbook = await store.createRunbook({
    title: body.title.trim(),
    description: typeof body.description === "string" ? body.description.trim() : "",
    content: typeof body.content === "string" ? body.content : "",
    author: typeof body.author === "string" && body.author.trim() ? body.author.trim() : "anonymous",
    changeNote: typeof body.changeNote === "string" ? body.changeNote.trim() : undefined,
  });

  return NextResponse.json(runbook, { status: 201 });
}
