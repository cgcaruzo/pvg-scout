import { pgTable, serial, varchar, boolean, timestamp, date, text, integer, primaryKey, uniqueIndex } from "drizzle-orm/pg-core";

export const ramas = pgTable("ramas", {
  id: serial("id").primaryKey(),
  nombre: varchar("nombre", { length: 100 }).notNull().unique(),
  nombreNormalizado: varchar("nombre_normalizado", { length: 100 }).notNull(),
  activo: boolean("activo").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const miembros = pgTable("miembros", {
  dni: varchar("dni", { length: 20 }).primaryKey(),
  nombre: varchar("nombre", { length: 255 }).notNull(),
  nombreNormalizado: varchar("nombre_normalizado", { length: 255 }),
  email: varchar("email", { length: 255 }),
  telefono: varchar("telefono", { length: 50 }),
  celular: varchar("celular", { length: 50 }),
  fechaNacimiento: date("fecha_nacimiento"),
  sexo: varchar("sexo", { length: 20 }),
  direccion: varchar("direccion", { length: 255 }),
  provincia: varchar("provincia", { length: 100 }),
  localidad: varchar("localidad", { length: 100 }),
  codigoPostal: varchar("codigo_postal", { length: 20 }),
  estadoCivil: varchar("estado_civil", { length: 50 }),
  religion: varchar("religion", { length: 100 }),
  nivelEstudio: varchar("nivel_estudio", { length: 100 }),
  titulo: varchar("titulo", { length: 255 }),
  empresa: varchar("empresa", { length: 255 }),
  tieneDiscapacidad: boolean("tiene_discapacidad").default(false),
  detalleDiscapacidad: text("detalle_discapacidad"),
  nacionalidad: varchar("nacionalidad", { length: 100 }),
  funcion: varchar("funcion", { length: 100 }),
  categoria: varchar("categoria", { length: 50 }).notNull(),
  ramaId: integer("rama_id").references(() => ramas.id),
  zona: varchar("zona", { length: 100 }),
  distrito: varchar("distrito", { length: 100 }),
  organismo: varchar("organismo", { length: 100 }),
  fechaPrimerAfiliacion: date("fecha_primer_afiliacion"),
  activo: boolean("activo").default(true).notNull(),
  ultimoImport: date("ultimo_import"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const usuarios = pgTable("usuarios", {
  id: serial("id").primaryKey(),
  miembroDni: varchar("miembro_dni", { length: 20 })
    .notNull()
    .references(() => miembros.dni, { onDelete: "cascade" })
    .unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  rol: varchar("rol", { length: 20 }).notNull(),
  debeCambiarPassword: boolean("debe_cambiar_password").default(true).notNull(),
  ultimoLogin: timestamp("ultimo_login"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const niveles = pgTable("niveles", {
  id: serial("id").primaryKey(),
  numero: integer("numero").notNull().unique(),
  nombre: varchar("nombre", { length: 100 }).notNull(),
  descripcion: text("descripcion"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const competencias = pgTable("competencias", {
  id: serial("id").primaryKey(),
  nombre: varchar("nombre", { length: 255 }).notNull(),
  descripcion: text("descripcion"),
  tipo: varchar("tipo", { length: 50 }).notNull(),
  ramaId: integer("rama_id").references(() => ramas.id),
  transversal: boolean("transversal").default(false).notNull(),
  estado: varchar("estado", { length: 20 }).default("activa").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const competenciaNiveles = pgTable("competencia_niveles", {
  id: serial("id").primaryKey(),
  competenciaId: integer("competencia_id")
    .notNull()
    .references(() => competencias.id, { onDelete: "cascade" }),
  nivelId: integer("nivel_id")
    .notNull()
    .references(() => niveles.id, { onDelete: "cascade" }),
  comportamientos: text("comportamientos"),
  resultadosEsperados: text("resultados_esperados"),
}, (table) => ({
  unq: uniqueIndex("competencia_nivel_unique").on(table.competenciaId, table.nivelId),
}));

export const actividades = pgTable("actividades", {
  id: serial("id").primaryKey(),
  nombre: varchar("nombre", { length: 255 }).notNull(),
  descripcion: text("descripcion"),
  tipo: varchar("tipo", { length: 50 }),
  ramaId: integer("rama_id").references(() => ramas.id),
  competenciaId: integer("competencia_id").references(() => competencias.id),
  nivelId: integer("nivel_id").references(() => niveles.id),
  estado: varchar("estado", { length: 20 }).default("activa").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const agendaFormacion = pgTable("agenda_formacion", {
  id: serial("id").primaryKey(),
  miembroDni: varchar("miembro_dni", { length: 20 })
    .notNull()
    .references(() => miembros.dni, { onDelete: "cascade" }),
  competenciaId: integer("competencia_id")
    .notNull()
    .references(() => competencias.id),
  nivelId: integer("nivel_id")
    .notNull()
    .references(() => niveles.id),
  estado: varchar("estado", { length: 30 }).default("pendiente").notNull(),
  progreso: integer("progreso").default(0).notNull(),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  unq: uniqueIndex("agenda_unique").on(table.miembroDni, table.competenciaId, table.nivelId),
}));

export const evaluaciones = pgTable("evaluaciones", {
  id: serial("id").primaryKey(),
  agendaId: integer("agenda_id")
    .notNull()
    .references(() => agendaFormacion.id, { onDelete: "cascade" }),
  evaluadorDni: varchar("evaluador_dni", { length: 20 }).references(() => miembros.dni),
  comentario: text("comentario"),
  calificacion: integer("calificacion"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const apfAsignaciones = pgTable("apf_asignaciones", {
  id: serial("id").primaryKey(),
  apfDni: varchar("apf_dni", { length: 20 })
    .notNull()
    .references(() => miembros.dni),
  voluntarioDni: varchar("voluntario_dni", { length: 20 })
    .notNull()
    .references(() => miembros.dni),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  unq: uniqueIndex("apf_unique").on(table.apfDni, table.voluntarioDni),
}));

export const importaciones = pgTable("importaciones", {
  id: serial("id").primaryKey(),
  archivo: varchar("archivo", { length: 255 }),
  totalRegistros: integer("total_registros"),
  insertados: integer("insertados"),
  actualizados: integer("actualizados"),
  errores: integer("errores"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type Rama = typeof ramas.$inferSelect;
export type Miembro = typeof miembros.$inferSelect;
export type Usuario = typeof usuarios.$inferSelect;
export type Nivel = typeof niveles.$inferSelect;
export type Competencia = typeof competencias.$inferSelect;
export type CompetenciaNivel = typeof competenciaNiveles.$inferSelect;
export type Actividad = typeof actividades.$inferSelect;
export type AgendaFormacion = typeof agendaFormacion.$inferSelect;
export type Evaluacion = typeof evaluaciones.$inferSelect;
export type ApfAsignacion = typeof apfAsignaciones.$inferSelect;
export type Importacion = typeof importaciones.$inferSelect;