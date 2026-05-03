"use server";

import { db } from "@/lib/db";
import { agendaFormacion, miembros, competencias, niveles, evaluaciones } from "@/lib/db/schema";
import { eq, and, asc } from "drizzle-orm";
import { obtenerSesion } from "@/lib/auth/cookies";

export async function getAgendaVoluntario() {
  const sesion = await obtenerSesion();
  if (!sesion) {
    return null;
  }

  const agenda = await db.query.agendaFormacion.findMany({
    where: eq(agendaFormacion.miembroDni, sesion.dni),
    with: {
      competencia: {
        with: {
          rama: true,
        },
      },
      nivel: true,
      evaluaciones: {
        orderBy: [asc(evaluaciones.createdAt)],
      },
    },
    orderBy: [asc(agendaFormacion.estado), asc(agendaFormacion.createdAt)],
  });

  return agenda;
}

export async function getAgendaByDni(dni: string) {
  return db.query.agendaFormacion.findMany({
    where: eq(agendaFormacion.miembroDni, dni),
    with: {
      competencia: true,
      nivel: true,
    },
  });
}

export async function iniciarActividad(agendaId: number) {
  const sesion = await obtenerSesion();
  if (!sesion) {
    return { success: false, error: "No autenticado" };
  }

  await db.update(agendaFormacion)
    .set({
      estado: "en_progreso",
      startedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(agendaFormacion.id, agendaId));

  return { success: true };
}

export async function completarActividad(agendaId: number) {
  const sesion = await obtenerSesion();
  if (!sesion) {
    return { success: false, error: "No autenticado" };
  }

  await db.update(agendaFormacion)
    .set({
      estado: "completada",
      progreso: 100,
      completedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(agendaFormacion.id, agendaId));

  return { success: true };
}

export async function actualizarProgreso(agendaId: number, progreso: number) {
  const sesion = await obtenerSesion();
  if (!sesion) {
    return { success: false, error: "No autenticado" };
  }

  await db.update(agendaFormacion)
    .set({
      progreso,
      updatedAt: new Date(),
    })
    .where(eq(agendaFormacion.id, agendaId));

  return { success: true };
}

export async function validarActividad(agendaId: number, comentario?: string) {
  const sesion = await obtenerSesion();
  if (!sesion || sesion.rol !== "admin" && sesion.rol !== "apf") {
    return { success: false, error: "No autorizado" };
  }

  await db.update(agendaFormacion)
    .set({
      estado: "validada",
      updatedAt: new Date(),
    })
    .where(eq(agendaFormacion.id, agendaId));

  if (comentario) {
    await db.insert(evaluaciones).values({
      agendaId,
      evaluadorDni: sesion.dni,
      comentario,
    });
  }

  return { success: true };
}

export async function agregarComentario(agendaId: number, comentario: string) {
  const sesion = await obtenerSesion();
  if (!sesion) {
    return { success: false, error: "No autenticado" };
  }

  await db.insert(evaluaciones).values({
    agendaId,
    evaluadorDni: sesion.dni,
    comentario,
  });

  return { success: true };
}

export async function getEstadisticasVoluntario() {
  const sesion = await obtenerSesion();
  if (!sesion) {
    return null;
  }

  const agenda = await db.query.agendaFormacion.findMany({
    where: eq(agendaFormacion.miembroDni, sesion.dni),
  });

  const pendientes = agenda.filter(a => a.estado === "pendiente").length;
  const enProgreso = agenda.filter(a => a.estado === "en_progreso").length;
  const completadas = agenda.filter(a => a.estado === "completada").length;
  const validadas = agenda.filter(a => a.estado === "validada").length;
  const total = agenda.length;
  const progresoTotal = total > 0 ? Math.round(((completadas + validadas) / total) * 100) : 0;

  return {
    pendientes,
    enProgreso,
    completadas,
    validadas,
    total,
    progresoTotal,
  };
}

export async function getEstadisticasGlobales() {
  const totalMiembros = await db.$count(miembros, eq(miembros.activo, true));
  
  const agenda = await db.query.agendaFormacion.findMany();
  
  const pendientes = agenda.filter(a => a.estado === "pendiente").length;
  const enProgreso = agenda.filter(a => a.estado === "en_progreso").length;
  const completadas = agenda.filter(a => a.estado === "completada").length;
  const validadas = agenda.filter(a => a.estado === "validada").length;
  
  const voluntariosActivos = await db.$count(miembros, and(
    eq(miembros.activo, true),
    eq(miembros.categoria, "Activo")
  ));

  return {
    totalMiembros,
    voluntariosActivos,
    agenda: {
      pendientes,
      enProgreso,
      completadas,
      validadas,
      total: agenda.length,
    },
  };
}