import { NextResponse } from "next/server";
import { getSearchableReports } from "@/lib/reports";

export const dynamic = "force-static";

export function GET() {
  const reports = getSearchableReports();
  return NextResponse.json(reports);
}
