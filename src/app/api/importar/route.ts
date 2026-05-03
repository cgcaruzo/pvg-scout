import { NextRequest, NextResponse } from "next/server";
import { importarMiembros } from "@/lib/actions/miembros";

export async function POST(request: NextRequest) {
  try {
    const { csvContent, nombreArchivo } = await request.json();

    if (!csvContent) {
      return NextResponse.json(
        { error: "No se proporcionó contenido CSV" },
        { status: 400 }
      );
    }

    const resultado = await importarMiembros(csvContent, nombreArchivo || "importacion.csv");

    return NextResponse.json(resultado);
  } catch (error) {
    console.error("Error en importación:", error);
    return NextResponse.json(
      { error: "Error al procesar la importación" },
      { status: 500 }
    );
  }
}