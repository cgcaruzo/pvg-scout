# Sistema Web de Gestión del Proceso Formativo de Adultos Voluntarios

## Plataforma Virtual de Gestión (PVG)

---

## 1. Objetivo del sistema

Desarrollar una aplicación web que cumpla dos funciones:

### 1. Sitio institucional (ruta raíz `/`)

* Página pública del grupo scout
* Información general, contacto, actividades, etc.

### 2. Sistema interno (ruta `/pvg`)

* Plataforma Virtual de Gestión (PVG)
* Gestión del proceso formativo de adultos voluntarios
* Basado en Rutas de Aprendizaje
* Integrado con el sistema externo Cruz del Sur

---

## 2. Estructura de la aplicación

### 2.1 Rutas principales

* `/` → Sitio institucional público
* `/pvg` → Sistema PVG (requiere autenticación)

---

### 2.2 Separación de contextos

#### Sitio institucional

* Público
* Sin autenticación

#### PVG

* Privado
* Requiere login

---

## 3. Alcance del sistema PVG

### Incluye:

* Importación de miembros desde Cruz del Sur
* Gestión de voluntarios (subconjunto de miembros)
* Gestión configurable de competencias, niveles y actividades
* Generación de Agenda de Formación
* Seguimiento del progreso
* Evaluación y validación

### No incluye:

* Gestión administrativa institucional completa
* Carga de evidencias

---

## 4. Modelo conceptual clave

### 4.1 Miembro vs Voluntario

El sistema debe diferenciar:

#### Miembro

* Toda persona importada desde Cruz del Sur

#### Voluntario

* Miembro cuya **Categoría es distinta de "Protagonista"**

---

### 4.2 Reglas

* Se deben importar **todos los miembros**
* Solo los voluntarios:

  * Acceden al PVG
  * Tienen Agenda de Formación

---

### 4.3 Ramas

* Lobatos y Lobeznas
* Scouts
* Caminantes
* Rovers
* Ninguna

---

### 4.4 Identidad

* Identificador único: **DNI**
* No se crean registros manualmente

---

## 5. Integración con Cruz del Sur

### 5.1 Importación

Menú:
**"Importar miembros"**

---

### 5.2 Campos CSV

```id="import-csv"
Tipo Documento
DNI
Nombre
Sexo
Fecha Nacimiento
Provincia
Localidad
Calle
Codigo Postal
Estado Civil
Telefono
Celular
Email
Religion
Religion Descripcion
Estudio
Titulo
Empresa
Discapacidad
Nacionalidad
Funcion
Detalle Discapacidad
Categoria
Rama
Zona
Distrito
Organismo
Fecha Primer Afiliacion
```

---

### 5.3 Reglas de importación

* Importar TODOS los registros
* DNI como clave única
* Insertar o actualizar
* Detectar cambios
* Registrar fecha de importación

---

## 6. Modelo de datos principal

### 6.1 Entidad: miembros

Campos:

* dni (PK)
* nombre
* email
* telefono
* celular
* fecha_nacimiento
* rama
* funcion
* categoria
* zona
* distrito
* organismo
* activo (boolean)
* es_voluntario (boolean derivado)

---

### 6.2 Regla clave

```
es_voluntario = categoria != "Protagonista"
```

---

## 7. Roles del sistema

### Voluntario

* Accede al PVG
* Gestiona su Agenda de Formación

---

### APF

* Acompaña voluntarios

---

### Administrador

* Importa miembros
* Configura sistema

---

## 8. Acceso al sistema

* Solo miembros con `es_voluntario = true` pueden acceder a `/pvg`
* Otros miembros:

  * No acceden (en esta versión)

---

## 9. Configuración del sistema formativo (ADMIN)

⚠️ Todo configurable

---

### 9.1 Ramas

* CRUD

---

### 9.2 Competencias

* nombre
* descripción
* tipo
* rama / transversal
* estado

---

### 9.3 Niveles

* 1, 2, 3
* configurables

---

### 9.4 Contenido por nivel

Competencia + Nivel:

* comportamientos
* resultados esperados

---

### 9.5 Actividades

* nombre
* descripción
* tipo
* rama
* estado

Relaciones:

* competencia
* nivel

---

## 10. Agenda de Formación

### 10.1 Definición

Estructura asignada a voluntarios:

* Competencias
* Niveles
* Actividades

---

### 10.2 Generación

* Solo para miembros donde `es_voluntario = true`
* Automática por rama

---

### 10.3 Estados

* pendiente
* en progreso
* completada
* validada

---

## 11. Seguimiento

Dashboard:

* progreso
* nivel
* pendientes

---

## 12. Evaluación

* APF valida actividades
* Comentarios simples

---

## 13. Validación de niveles

Flujo:

1. Solicitud
2. Aval APF
3. Aprobación admin

---

## 14. Modelo de datos (alto nivel)

* miembros
* usuarios
* roles
* ramas
* competencias
* niveles
* competencia_niveles
* actividades
* agendas_formacion
* agenda_actividades
* evaluaciones
* validaciones
* apf_asignaciones

---

## 15. Flujos principales

### Importación

* CSV → miembros

---

### Clasificación automática

* Determinar voluntarios

---

### Inicio

* Generar agenda solo a voluntarios

---

### Ejecución

* Avance + validación

---

## 16. Requisitos no funcionales

### Usabilidad

* Separación clara entre sitio y PVG

---

### Escalabilidad

* Modelo preparado para futuros módulos:

  * jóvenes
  * actividades
  * eventos

---

### Seguridad

* PVG protegido
* Control por rol

---

## 17. Reglas de negocio clave

* DNI único
* Todos los miembros se importan
* Voluntario = categoría ≠ "Protagonista"
* Solo voluntarios usan PVG
* Agenda automática

---

## 18. Simplificaciones

* Sin evidencias
* Evaluación simple
* Sin módulos para jóvenes (por ahora)
* Sin acceso para no voluntarios

---

## 19. Stack tecnológico (OBLIGATORIO)

* Next.js (última versión, App Router)
* Tailwind CSS
* PostgreSQL
* Vercel

---

## 20. Consideraciones técnicas

* `/` público
* `/pvg` protegido
* Middleware de auth
* Preparado para futuros módulos sobre miembros

---

## 21. Nota para el agente de IA

Diseñar el sistema pensando que:

* "miembros" es la entidad base
* "voluntarios" es un subconjunto
* El sistema crecerá hacia otros módulos

Evitar:

* Modelar voluntarios como entidad separada sin relación
* Duplicar datos de personas
* Hardcodear lógica de categoría

---
