import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@/lib/db";

export const dynamic = "force-dynamic";

interface Params {
  params: { id: string };
}

export async function GET(_req: NextRequest, { params }: Params) {
  const store = getStore();
  const runbook = await store.getRunbook(params.id);
  if (!runbook) {
    return NextResponse.json({ error: "Runbook not found." }, { status: 404 });
  }
  return NextResponse.json(runbook);
}

export async function PUT(req: NextRequest, { params }: Params) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body.title !== "string" || !body.title.trim()) {
    return NextResponse.json({ error: "A title is required." }, { status: 400 });
  }

  const store = getStore();
  const updated = await store.updateRunbook(params.id, {
    title: body.title.trim(),
    description: typeof body.description === "string" ? body.description.trim() : "",
    content: typeof body.content === "string" ? body.content : "",
    author: typeof body.author === "string" && body.author.trim() ? body.author.trim() : "anonymous",
    changeNote: typeof body.changeNote === "string" ? body.changeNote.trim() : undefined,
  });

  if (!updated) {
    return NextResponse.json({ error: "Runbook not found." }, { status: 404 });
  }
  return NextResponse.json(updated);
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const store = getStore();
  const ok = await store.deleteRunbook(params.id);
  if (!ok) {
    return NextResponse.json({ error: "Runbook not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
