import { NextResponse } from "next/server";
import { getStore } from "@/lib/db";

export const dynamic = "force-dynamic";

// Health check endpoint for the load balancer (ALB) target group.
export async function GET() {
  const store = getStore();
  const health = await store.health();
  return NextResponse.json(health, { status: health.ok ? 200 : 503 });
}
