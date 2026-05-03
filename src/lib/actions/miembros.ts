"use server";

import { db } from "@/lib/db";
import { miembros, usuarios, ramas, competencias, niveles, agendaFormacion, importaciones } from "@/lib/db/schema";
import { eq, and, not, asc } from "drizzle-orm";
import bcrypt from "bcrypt";
import { esVoluntario, generarPasswordInicial, normalizarTexto } from "@/lib/utils";

export interface ResultadoImportacion {
  total: number;
  insertados: number;
  actualizados: number;
  errores: number;
  detalles: string[];
}

interface MiembroCSV {
  tipoDocumento: string;
  documento: string;
  nombre: string;
  sexo: string;
  fechaNacimiento: string;
  provincia: string;
  localidad: string;
  calle: string;
  codigoPostal: string;
  estadoCivil: string;
  telefono: string;
  celular: string;
  email: string;
  religion: string;
  religionDescripcion: string;
  estudio: string;
  titulo: string;
  empresa: string;
  discapacidad: string;
  nacionalidad: string;
  funcion: string;
  detalleDiscapacidad: string;
  categoria: string;
  rama: string;
  zona: string;
  distrito: string;
  organismo: string;
  fechaPrimerAfiliacion: string;
}

function parsearCSV(csvText: string): MiembroCSV[] {
  const lineas = csvText.trim().split("\n");
  if (lineas.length < 2) return [];

  const headers = lineas[0].split(";").map((h) => h.trim());
  
  const resultados: MiembroCSV[] = [];
  
  for (let i = 1; i < lineas.length; i++) {
    const valores = lineas[i].split(";").map((v) => v.trim());
    const obj: Record<string, string> = {};
    
    headers.forEach((header, idx) => {
      obj[header] = valores[idx] || "";
    });
    
    resultados.push(obj as unknown as MiembroCSV);
  }
  
  return resultados;
}

function encontrarRamaId(nombreRama: string | null): number | null {
  if (!nombreRama) return null;
  
  const ramaNormalizada = normalizarTexto(nombreRama);
  
  const mapeo: Record<string, string> = {
    "lobatos y lobeznas": "lobatos",
    "lobatos": "lobatos",
    "lobeznas": "lobatos",
    "scouts": "scouts",
    "scout": "scouts",
    "caminantes": "caminantes",
    "caminante": "caminantes",
    "rovers": "rovers",
    "rover": "rovers",
  };
  
  const clave = mapeo[ramaNormalizada];
  if (!clave) return null;
  
  return clave === "lobatos" ? 1 : 
         clave === "scouts" ? 2 : 
         clave === "caminantes" ? 3 : 
         clave === "rovers" ? 4 : null;
}

export async function importarMiembros(csvContent: string, nombreArchivo: string): Promise<ResultadoImportacion> {
  const resultado: ResultadoImportacion = {
    total: 0,
    insertados: 0,
    actualizados: 0,
    errores: 0,
    detalles: [],
  };

  const registros = parsearCSV(csvContent);
  resultado.total = registros.length;

  if (registros.length === 0) {
    resultado.errores = 1;
    resultado.detalles.push("No se encontraron registros en el CSV");
    return resultado;
  }

  const today = new Date().toISOString().split("T")[0];

  for (const registro of registros) {
    try {
      const dni = registro.documento?.trim();
      if (!dni) {
        resultado.errores++;
        resultado.detalles.push(`Registro sin DNI, saltado`);
        continue;
      }

      const nombre = registro.nombre?.trim() || "";
      if (!nombre) {
        resultado.errores++;
        resultado.detalles.push(`DNI ${dni}: Sin nombre`);
        continue;
      }

      const ramaId = encontrarRamaId(registro.rama);
      const categoria = registro.categoria?.trim() || "Protagonista";

      const miembroExistente = await db.query.miembros.findFirst({
        where: eq(miembros.dni, dni),
      });

      const datosMiembro = {
        dni,
        nombre,
        nombreNormalizado: normalizarTexto(nombre),
        email: registro.email?.trim() || null,
        telefono: registro.telefono?.trim() || null,
        celular: registro.celular?.trim() || null,
        fechaNacimiento: registro.fechaNacimiento ? new Date(registro.fechaNacimiento) : null,
        sexo: registro.sexo?.trim() || null,
        direccion: registro.calle?.trim() || null,
        provincia: registro.provincia?.trim() || null,
        localidad: registro.localidad?.trim() || null,
        codigoPostal: registro.codigoPostal?.trim() || null,
        estadoCivil: registro.estadoCivil?.trim() || null,
        religion: registro.religion?.trim() || null,
        nivelEstudio: registro.estudio?.trim() || null,
        titulo: registro.titulo?.trim() || null,
        empresa: registro.empresa?.trim() || null,
        tieneDiscapacidad: registro.discapacidad === "SI",
        detalleDiscapacidad: registro.detalleDiscapacidad?.trim() || null,
        nacionalidad: registro.nacionalidad?.trim() || null,
        funcion: registro.funcion?.trim() || null,
        categoria,
        ramaId,
        zona: registro.zona?.trim() || null,
        distrito: registro.distrito?.trim() || null,
        organismo: registro.organismo?.trim() || null,
        fechaPrimerAfiliacion: registro.fechaPrimerAfiliacion ? new Date(registro.fechaPrimerAfiliacion) : null,
        ultimoImport: new Date(today),
        updatedAt: new Date(),
      };

      let esNuevo = false;

      if (miembroExistente) {
        await db.update(miembros)
          .set(datosMiembro)
          .where(eq(miembros.dni, dni));
        resultado.actualizados++;
      } else {
        await db.insert(miembros)
          .values({ ...datosMiembro, activo: true, createdAt: new Date() });
        resultado.insertados++;
        esNuevo = true;
      }

      if (esNuevo && esVoluntario(categoria)) {
        const passwordInicial = generarPasswordInicial(nombre, dni);
        const hash = await bcrypt.hash(passwordInicial, 10);
        
        const usuarioExistente = await db.query.usuarios.findFirst({
          where: eq(usuarios.miembroDni, dni),
        });

        if (!usuarioExistente) {
          await db.insert(usuarios).values({
            miembroDni: dni,
            passwordHash: hash,
            rol: "voluntario",
            debeCambiarPassword: true,
          });
          
          await generarAgendaInicial(dni, ramaId);
        }
      }

    } catch (error) {
      resultado.errores++;
      resultado.detalles.push(`Error procesando ${registro.documento}: ${error instanceof Error ? error.message : "Error desconocido"}`);
    }
  }

  await db.insert(importaciones).values({
    archivo: nombreArchivo,
    totalRegistros: resultado.total,
    insertados: resultado.insertados,
    actualizados: resultado.actualizados,
    errores: resultado.errores,
  });

  return resultado;
}

async function generarAgendaInicial(dni: string, ramaId: number | null) {
  const nivel1 = await db.query.niveles.findFirst({
    where: eq(niveles.numero, 1),
  });

  if (!nivel1) return;

  const competenciasNivel1 = await db.query.competencias.findMany({
    where: and(
      eq(competencias.estado, "activa"),
      or(
        eq(competencias.ramaId, ramaId),
        eq(competencias.transversal, true)
      )
    ),
    orderBy: [asc(competencias.nombre)],
  });

  for (const competencia of competenciasNivel1) {
    await db.insert(agendaFormacion).values({
      miembroDni: dni,
      competenciaId: competencia.id,
      nivelId: nivel1.id,
      estado: "pendiente",
      progreso: 0,
    }).catch(() => {});
  }
}

function or(...conditions: any[]) {
  return conditions;
}

export async function getMiembros(page = 1, limit = 20, search?: string, filtro?: "todos" | "voluntarios" | "no-voluntarios") {
  const offset = (page - 1) * limit;
  
  let whereCondition = undefined;
  
  if (search) {
    whereCondition = and(
      eq(miembros.activo, true),
      or(
        like(miembros.nombre, `%${search}%`),
        eq(miembros.dni, search)
      )
    );
  } else {
    whereCondition = eq(miembros.activo, true);
  }

  const lista = await db.query.miembros.findMany({
    where: whereCondition,
    limit,
    offset,
    orderBy: (miembros, { asc }) => [asc(miembros.nombre)],
  });

  const total = await db.$count(miembros, whereCondition);

  const listaConVoluntario = lista.map(m => ({
    ...m,
    esVoluntario: esVoluntario(m.categoria),
  }));

  let filtrados = listaConVoluntario;
  if (filtro === "voluntarios") {
    filtrados = listaConVoluntario.filter(m => m.esVoluntario);
  } else if (filtro === "no-voluntarios") {
    filtrados = listaConVoluntario.filter(m => !m.esVoluntario);
  }

  return {
    data: filtrados,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getMiembroByDni(dni: string) {
  return db.query.miembros.findFirst({
    where: eq(miembros.dni, dni),
  });
}

function like(column: any, value: string) {
  return { type: "like" as const, column, value };
}