import { db } from "./index";
import { ramas, niveles, competencias } from "./schema";

export async function seedDatabase() {
  console.log("Iniciando seed de la base de datos...");

  const ramasExistentes = await db.query.ramas.findMany();
  if (ramasExistentes.length === 0) {
    console.log("Insertando ramas...");
    await db.insert(ramas).values([
      { nombre: "Lobatos y Lobeznas", nombreNormalizado: "lobatos", activo: true },
      { nombre: "Scouts", nombreNormalizado: "scouts", activo: true },
      { nombre: "Caminantes", nombreNormalizado: "caminantes", activo: true },
      { nombre: "Rovers", nombreNormalizado: "rovers", activo: true },
    ]);
  }

  const nivelesExistentes = await db.query.niveles.findMany();
  if (nivelesExistentes.length === 0) {
    console.log("Insertando niveles...");
    await db.insert(niveles).values([
      { numero: 1, nombre: "Nivel 1 - Inicial", descripcion: "Introducción a la competencia" },
      { numero: 2, nombre: "Nivel 2 - Intermedio", descripcion: "Desarrollo de la competencia" },
      { numero: 3, nombre: "Nivel 3 - Avanzado", descripcion: "Dominio de la competencia" },
    ]);
  }

  console.log("Seed completado!");
}

seedDatabase()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });