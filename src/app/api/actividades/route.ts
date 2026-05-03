import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { actividades } from "@/lib/db/schema";

export async function GET() {
  const lista = await db.query.actividades.findMany({
    orderBy: (actividades, { asc }) => [asc(actividades.nombre)],
  });
  return NextResponse.json({ data: lista });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = await db.insert(actividades).values({
      nombre: body.nombre,
      descripcion: body.descripcion || null,
      tipo: body.tipo || null,
      competenciaId: body.competenciaId || null,
      nivelId: body.nivelId || null,
      ramaId: body.ramaId || null,
      estado: "activa",
    }).returning();
    return NextResponse.json({ success: true, data: result[0] });
  } catch (error) {
    return NextResponse.json({ error: "Error al crear actividad" }, { status: 500 });
  }
}