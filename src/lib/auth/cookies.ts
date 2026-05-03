import { cookies } from "next/headers";
import { jwtVerify, SignJWT } from "jose";

const secret = new TextEncoder().encode(process.env.AUTH_SECRET || "default-secret-change-me");

export interface SesionPayload {
  dni: string;
  nombre: string;
  rol: "admin" | "apf" | "voluntario";
  exp: number;
}

export async function crearTokenSesion(payload: Omit<SesionPayload, "exp">): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret);
}

export async function verificarToken(token: string): Promise<SesionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload as SesionPayload;
  } catch {
    return null;
  }
}

export async function obtenerSesion(): Promise<SesionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("sesion")?.value;
  
  if (!token) return null;
  
  return verificarToken(token);
}

export async function establecerSesion(payload: Omit<SesionPayload, "exp">): Promise<void> {
  const token = await crearTokenSesion(payload);
  const cookieStore = await cookies();
  
  cookieStore.set("sesion", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 días
    path: "/",
  });
}

export async function destruirSesion(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete("sesion");
}

export async function cambiarPassword(
  dni: string,
  passwordActual: string,
  passwordNueva: string
): Promise<{ success: boolean; error?: string }> {
  const bcrypt = await import("bcrypt");
  const { db } = await import("@/lib/db");
  const { usuarios } = await import("@/lib/db/schema");
  import { eq } from "drizzle-orm";

  const usuario = await db.query.usuarios.findFirst({
    where: eq(usuarios.miembroDni, dni),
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
    .where(eq(usuarios.miembroDni, dni));

  return { success: true };
}