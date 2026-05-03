"use server";

import { db } from "@/lib/db";
import { usuarios, miembros } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import bcrypt from "bcrypt";
import { establecerSesion, obtenerSesion, destruirSesion } from "@/lib/auth/cookies";
import { esVoluntario } from "@/lib/utils";

export async function login(dni: string, password: string) {
  const usuario = await db.query.usuarios.findFirst({
    where: eq(usuarios.miembroDni, dni),
    with: {
      miembro: true,
    },
  });

  if (!usuario) {
    return { success: false, error: "Usuario no encontrado" };
  }

  const passwordValida = await bcrypt.compare(password, usuario.passwordHash);
  if (!passwordValida) {
    return { success: false, error: "Password incorrecta" };
  }

  const miembro = usuario.miembro;
  if (!miembro) {
    return { success: false, error: "Error al obtener datos del miembro" };
  }

  if (!miembro.activo) {
    return { success: false, error: "Usuario inactivo" };
  }

  if (!esVoluntario(miembro.categoria)) {
    return { success: false, error: "No tienes acceso al sistema" };
  }

  await establecerSesion({
    dni: usuario.miembroDni,
    nombre: miembro.nombre,
    rol: usuario.rol as "admin" | "apf" | "voluntario",
  });

  return { 
    success: true, 
    debeCambiarPassword: usuario.debeCambiarPassword,
    nombre: miembro.nombre,
    rol: usuario.rol 
  };
}

export async function logout() {
  await destruirSesion();
  return { success: true };
}

export async function getSession() {
  return obtenerSesion();
}

export async function cambiarPassword(
  passwordActual: string,
  passwordNueva: string,
  passwordConfirmacion: string
) {
  if (passwordNueva !== passwordConfirmacion) {
    return { success: false, error: "Las passwords no coinciden" };
  }

  if (passwordNueva.length < 6) {
    return { success: false, error: "La password debe tener al menos 6 caracteres" };
  }

  const sesion = await obtenerSesion();
  if (!sesion) {
    return { success: false, error: "No autenticado" };
  }

  const usuario = await db.query.usuarios.findFirst({
    where: eq(usuarios.miembroDni, sesion.dni),
  });

  if (!usuario) {
    return { success: false, error: "Usuario no encontrado" };
  }

  const passwordValida = await bcrypt.compare(passwordActual, usuario.passwordHash);
  if (!passwordValida) {
    return { success: false, error: "Password actual incorrecta" };
  }

  const hash = await bcrypt.hash(passwordNueva, 10);
  await db.update(usuarios)
    .set({ passwordHash: hash, debeCambiarPassword: false })
    .where(eq(usuarios.miembroDni, sesion.dni));

  return { success: true };
}