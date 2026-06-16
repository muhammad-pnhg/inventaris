import { NextResponse } from "next/server";

export function ok(data, init = {}) {
  return NextResponse.json({ data }, init);
}

export function fail(error, status = 500) {
  const message = error instanceof Error ? error.message : typeof error === "string" ? error : JSON.stringify(error);
  return NextResponse.json({ error: message }, { status });
}
