import { NextResponse } from "next/server";
import { getStore } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const store = getStore();
  const activity = await store.listActivity(20);
  return NextResponse.json(activity);
}
