import { NextResponse } from "next/server";
import { getNiveles } from "@/lib/actions/competencias";

export async function GET() {
  const niveles = await getNiveles();
  return NextResponse.json({ data: niveles });
}