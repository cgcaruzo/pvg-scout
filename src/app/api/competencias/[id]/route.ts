import { NextRequest, NextResponse } from "next/server";
import { actualizarCompetencia, eliminarCompetencia } from "@/lib/actions/competencias";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const body = await request.json();
    await actualizarCompetencia(parseInt(id), body);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Error al actualizar competencia" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    await eliminarCompetencia(parseInt(id));
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Error al eliminar competencia" }, { status: 500 });
  }
}