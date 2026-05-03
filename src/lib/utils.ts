import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function esVoluntario(categoria: string): boolean {
  return categoria !== "Protagonista";
}

export function generarPasswordInicial(nombre: string, dni: string): string {
  const primeras4Letras = nombre
    .toUpperCase()
    .replace(/[^A-ZÁÉÍÓÚÑ]/g, "")
    .slice(0, 4);
  
  const primeros4Digitos = dni.replace(/\D/g, "").slice(0, 4);
  
  return `${primeras4Letras}${primeros4Digitos}`;
}

export function normalizarTexto(texto: string | null | undefined): string {
  if (!texto) return "";
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

export function formatearFecha(date: Date | string | null | undefined): string {
  if (!date) return "";
  const d = new Date(date);
  return d.toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function obtenerInitiales(nombre: string): string {
  return nombre
    .split(" ")
    .map((word) => word[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}