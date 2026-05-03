import { NextRequest, NextResponse } from "next/server";
import { getAllCompetencias, crearCompetencia } from "@/lib/actions/competencias";

export async function GET() {
  const competencias = await getAllCompetencias();
  return NextResponse.json({ data: competencias });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = await crearCompetencia(body);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: "Error al crear competencia" }, { status: 500 });
  }
}