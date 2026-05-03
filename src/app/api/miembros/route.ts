import { NextRequest, NextResponse } from "next/server";
import { getMiembros } from "@/lib/actions/miembros";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const page = parseInt(searchParams.get("page") || "1");
  const search = searchParams.get("search") || undefined;
  const filtro = searchParams.get("filtro") as "todos" | "voluntarios" | "no-voluntarios" | undefined;

  const result = await getMiembros(page, 50, search, filtro || "todos");

  return NextResponse.json(result);
}