import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { actividades } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const body = await request.json();
    await db.update(actividades)
      .set({
        nombre: body.nombre,
        descripcion: body.descripcion,
        tipo: body.tipo,
        competenciaId: body.competenciaId,
        nivelId: body.nivelId,
        ramaId: body.ramaId,
      })
      .where(eq(actividades.id, parseInt(id)));
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Error al actualizar actividad" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    await db.update(actividades)
      .set({ estado: "inactiva" })
      .where(eq(actividades.id, parseInt(id)));
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Error al eliminar actividad" }, { status: 500 });
  }
}