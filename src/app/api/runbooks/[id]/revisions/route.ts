import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const store = getStore();
  const revisions = await store.listRevisions(params.id);
  return NextResponse.json(revisions);
}
