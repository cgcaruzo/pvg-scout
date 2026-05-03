"use server";

import { db } from "@/lib/db";
import { competencias, ramas, niveles, competenciaNiveles } from "@/lib/db/schema";
import { eq, and, asc } from "drizzle-orm";

export interface CompetenciaInput {
  nombre: string;
  descripcion?: string;
  tipo: "tecnica" | "pedagogica" | "institucional" | "transversal";
  ramaId?: number;
  transversal?: boolean;
}

export async function getCompetencias(page = 1, limit = 20, search?: string) {
  const offset = (page - 1) * limit;

  const lista = await db.query.competencias.findMany({
    where: search 
      ? eq(competencias.nombre, search)
      : undefined,
    limit,
    offset,
    orderBy: [asc(competencias.nombre)],
    with: {
      rama: true,
    },
  });

  const total = await db.$count(competencias);

  return {
    data: lista,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getCompetenciaById(id: number) {
  return db.query.competencias.findFirst({
    where: eq(competencias.id, id),
    with: {
      rama: true,
      competenciaNiveles: {
        with: {
          nivel: true,
        },
      },
    },
  });
}

export async function getAllCompetencias() {
  return db.query.competencias.findMany({
    where: eq(competencias.estado, "activa"),
    orderBy: [asc(competencias.nombre)],
    with: {
      rama: true,
    },
  });
}

export async function crearCompetencia(data: CompetenciaInput) {
  const result = await db.insert(competencias).values({
    nombre: data.nombre,
    descripcion: data.descripcion || null,
    tipo: data.tipo,
    ramaId: data.ramaId || null,
    transversal: data.transversal || false,
    estado: "activa",
  }).returning();

  return { success: true, data: result[0] };
}

export async function actualizarCompetencia(id: number, data: Partial<CompetenciaInput>) {
  await db.update(competencias)
    .set({
      nombre: data.nombre,
      descripcion: data.descripcion,
      tipo: data.tipo,
      ramaId: data.ramaId,
      transversal: data.transversal,
    })
    .where(eq(competencias.id, id));

  return { success: true };
}

export async function eliminarCompetencia(id: number) {
  await db.update(competencias)
    .set({ estado: "inactiva" })
    .where(eq(competencias.id, id));

  return { success: true };
}

export async function getCompetenciaNiveles(competenciaId: number) {
  return db.query.competenciaNiveles.findMany({
    where: eq(competenciaNiveles.competenciaId, competenciaId),
    with: {
      nivel: true,
    },
  });
}

export async function guardarContenidoNivel(
  competenciaId: number,
  nivelId: number,
  comportamientos: string,
  resultadosEsperados: string
) {
  const existente = await db.query.competenciaNiveles.findFirst({
    where: and(
      eq(competenciaNiveles.competenciaId, competenciaId),
      eq(competenciaNiveles.nivelId, nivelId)
    ),
  });

  if (existente) {
    await db.update(competenciaNiveles)
      .set({ comportamientos, resultadosEsperados })
      .where(eq(competenciaNiveles.id, existente.id));
  } else {
    await db.insert(competenciaNiveles).values({
      competenciaId,
      nivelId,
      comportamientos,
      resultadosEsperados,
    });
  }

  return { success: true };
}

export async function getRamas() {
  return db.query.ramas.findMany({
    where: eq(ramas.activo, true),
    orderBy: [asc(ramas.nombre)],
  });
}

export async function getNiveles() {
  return db.query.niveles.findMany({
    orderBy: [asc(niveles.numero)],
  });
}