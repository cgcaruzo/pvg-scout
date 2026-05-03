import { NextResponse } from "next/server";
import { getRamas } from "@/lib/actions/competencias";

export async function GET() {
  const ramas = await getRamas();
  return NextResponse.json({ data: ramas });
}