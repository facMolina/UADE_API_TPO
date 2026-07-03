# Sistema de Gestión de Liga de Básquet

Aplicación web full-stack para la gestión integral de ligas de básquet. Permite organizar torneos por **temporada** y **categoría**, inscribir equipos, armar planteles, generar el fixture (todos contra todos) y los playoffs, cargar resultados con actualización automática de la tabla de posiciones y de las estadísticas individuales de cada jugador, y consultar toda esa información desde una interfaz pública y un panel de administración.

El proyecto es un **monorepo** con dos aplicaciones independientes:

- **`server/`** — API REST en Node.js + Express + Sequelize sobre MySQL.
- **`client/`** — SPA en React + Vite + Tailwind CSS (frontend público + panel admin).

---

## 📚 Mapa de documentación

La documentación está dividida en **doc operativa** (dentro del repo, para
desarrollar) y un **informe técnico** (entregable, con la justificación de diseño):

| Querés… | Andá a |
|---------|--------|
| Levantar y probar todo rápido | [Inicio rápido](#inicio-rápido) (abajo) |
| El contrato de la API (endpoints, bodies, errores) | [API Reference](#api-reference) (en este README) |
| El modelo de datos (tablas, campos, relaciones) | [Modelo de datos](#modelo-de-datos) (en este README) |
| Trabajar el **backend** (scripts, estructura MVC, seeds) | [`server/README.md`](server/README.md) |
| Trabajar el **frontend** (rutas, capa de API, build) | [`client/README.md`](client/README.md) |
| Entender el **porqué** del diseño (arquitectura, seguridad, motor de resultados) y un **manual de uso paso a paso** | [`informe/informe-tecnico.md`](informe/informe-tecnico.md) — informe entregable |
| Probar la API a mano | [`testplan.md`](testplan.md) · [`postman/README.md`](postman/README.md) |
| Ver los diagramas (arquitectura, DER, relacional, secuencia) | [`docs/diagrams/`](docs/diagrams/) |

---

## Inicio rápido

Pre-requisitos: Node 18+, MySQL 8+, npm.

```bash
# 1. Backend
cd server && npm install
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS liga_basquet;"
cp .env.example .env         # editar valores (ver "Configuración del entorno")
npm run seed                 # admin + datos demo (una sola vez)
npm run dev                  # API en http://localhost:3000

# 2. Frontend (en otra terminal)
cd client && npm install
npm run dev                  # SPA en http://localhost:5173
```

- API health check: http://localhost:3000/api/health
- Frontend: http://localhost:5173 · Panel admin: http://localhost:5173/admin
- Login admin: `admin` / `adminpassword`

> **Windows:** los comandos usan sintaxis Unix. `cp .env.example .env` → en PowerShell es `Copy-Item .env.example .env` (o `copy` en cmd). `mysql`, `npm`, `npx` y `git` funcionan igual si están en el `PATH`. Alternativamente, usar Git Bash o WSL para copiar y pegar los bloques tal cual.

Detalle completo de instalación, variables de entorno y troubleshooting en [Instalación](#instalación) y [Configuración del entorno](#configuración-del-entorno). La documentación específica del frontend está en [`client/README.md`](client/README.md).

---

## Tabla de Contenidos

- [Arquitectura técnica](#arquitectura-técnica)
- [Modelo de datos](#modelo-de-datos)
- [API Reference](#api-reference)
- [Frontend](#frontend)
- [Seguridad](#seguridad)
- [Instalación](#instalación)
- [Configuración del entorno](#configuración-del-entorno)
- [Cómo probar con Postman](#cómo-probar-con-postman)
- [Comportamiento ante errores](#comportamiento-ante-errores)
- [Plan de Pruebas](#plan-de-pruebas)

---

## Arquitectura técnica

### Stack

**Backend**

| Capa | Tecnología | Versión |
|------|-----------|---------|
| Runtime | Node.js | 18+ |
| Framework web | Express | 5.2+ |
| ORM | Sequelize | 6.37+ |
| Driver DB | mysql2 | 3.20+ |
| Base de datos | MySQL | 8.0+ |
| Autenticación | JWT (jsonwebtoken) | 9.0+ |
| Cifrado | bcryptjs | 3.0+ |
| Validación | Zod | 3.23+ |
| Rate limiting | express-rate-limit | 8.3+ |
| CORS | cors | 2.8+ |

**Frontend**

| Capa | Tecnología | Versión |
|------|-----------|---------|
| Librería UI | React | 19.2+ |
| Bundler / dev server | Vite | 5.4+ |
| Ruteo | react-router-dom | 6.18+ |
| Estilos | Tailwind CSS | 4.2+ |
| Componentes | shadcn/ui (Radix + Tailwind) | — |
| Íconos | lucide-react | 1.18+ |

### Estructura del proyecto

```
tpo-liga-basquet/
├── server/                    # Backend Express (MVC)
│   ├── config/database.js     # Conexión Sequelize
│   ├── models/                # 11 modelos Sequelize + relaciones (index.js)
│   ├── controllers/           # Lógica de negocio + validación Zod
│   ├── routes/                # Definición de rutas por recurso
│   ├── middleware/            # auth (JWT) y validateId
│   ├── scripts/               # seedAdmin, seedLiga (demo) y reseed (drop+seed)
│   └── .env.example           # Plantilla de variables de entorno
├── client/                    # Frontend React + Vite + Tailwind
│   └── src/
│       ├── pages/             # Páginas públicas (Home, Clasificación, Partidos, Equipos, Jugadores…)
│       │   └── admin/         # Panel de administración (Ligas, Temporadas, Categorías, Estadios…)
│       ├── components/        # Navbar, Footer, MatchCard, PlayoffBracket…
│       │   ├── admin/         # AdminLayout, RequireAuth, OnboardingCard
│       │   └── ui/            # Librería de componentes (shadcn/ui)
│       ├── lib/               # api.js (cliente HTTP), auth.jsx (sesión), stats.js, utils.js
│       └── hooks/             # Hooks reutilizables
├── docs/diagrams/             # Diagramas Mermaid (.mmd) + PNG renderizados
├── postman/                   # Colección end-to-end (Postman + Newman)
├── specs/                     # Especificaciones por issue
├── informe/                   # Informe técnico entregable (arquitectura, seguridad, motor de resultados, manual de uso)
└── testplan.md                # Plan de pruebas manual de la API
```

El backend sigue una arquitectura **MVC estricta**: `models/` define las entidades y relaciones, `controllers/` contiene la lógica de negocio y la validación con Zod, `routes/` expone los endpoints. La autenticación se aplica como middleware en las rutas de escritura. El frontend consume la API vía la capa `client/src/lib/api.js`.

---

## Modelo de datos

El esquema modela **ligas por temporada y categoría**. Un equipo y un jugador son entidades **permanentes** que se inscriben en cada liga a través de tablas intermedias, de modo que su historial atraviesa múltiples temporadas.

### Catálogos

#### Temporada (`temporadas`)
| Campo | Tipo | Restricciones |
|-------|------|---------------|
| idTemporada | INTEGER | PK, auto-incremental |
| nombre | STRING | NOT NULL, UNIQUE (ej. `1C 2026`, `2024`) |
| anio | INTEGER | Permite NULL — clave numérica para ordenar cronológicamente |

#### Categoria (`categorias`)
| Campo | Tipo | Restricciones |
|-------|------|---------------|
| idCategoria | INTEGER | PK, auto-incremental |
| nombre | STRING | NOT NULL, UNIQUE (ej. `U17`, `U19`, `Mayores`) |

#### Estadio (`estadios`)
| Campo | Tipo | Restricciones |
|-------|------|---------------|
| idEstadio | INTEGER | PK, auto-incremental |
| nombre | STRING | NOT NULL |
| direccion | STRING | Permite NULL |

#### Usuario (`usuarios`)
| Campo | Tipo | Restricciones |
|-------|------|---------------|
| idUsuario | INTEGER | PK, auto-incremental |
| usuario | STRING | NOT NULL, UNIQUE |
| password_hash | STRING | NOT NULL |

### Entidades principales

#### Liga (`ligas`)
| Campo | Tipo | Restricciones |
|-------|------|---------------|
| idLiga | INTEGER | PK, auto-incremental |
| nombre | STRING | NOT NULL |
| idTemporada | INTEGER | FK → Temporada, NOT NULL, ON DELETE RESTRICT |
| idCategoria | INTEGER | FK → Categoria, NOT NULL, ON DELETE RESTRICT |
| descripcion | TEXT | Permite NULL |
| estado | ENUM(`activa`,`finalizada`) | NOT NULL, default `activa` |

> **Único (temporada, categoría)**: no puede existir más de una liga para la misma combinación de temporada y categoría (409).

#### Equipo (`equipos`)
| Campo | Tipo | Restricciones |
|-------|------|---------------|
| idEquipo | INTEGER | PK, auto-incremental |
| nombre | STRING | NOT NULL, único a nivel aplicación (409 si se repite) |
| entrenador | STRING | NOT NULL |

> Las **estadísticas del equipo ya no viven acá**: se guardan por liga en `Participacion`. Un mismo equipo puede jugar varias ligas.

#### Jugador (`jugadores`)
| Campo | Tipo | Restricciones |
|-------|------|---------------|
| idJugador | INTEGER | PK, auto-incremental |
| nombre | STRING | NOT NULL |
| apellido | STRING | NOT NULL |
| fechaNacimiento | DATEONLY | Permite NULL (la edad se calcula al vuelo) |
| altura | INTEGER | Permite NULL (cm) |
| posicion | ENUM(`Base`,`Escolta`,`Alero`,`Ala-Pívot`,`Pívot`) | Permite NULL |
| torneosJugados | INTEGER | Default 0 (se incrementa al finalizar una liga) |
| torneosGanados | INTEGER | Default 0 (se incrementa si su equipo salió campeón) |

> El jugador **no pertenece directamente a un equipo**: su pertenencia por liga se define en `Plantel`.

#### Partido (`partidos`)
| Campo | Tipo | Restricciones |
|-------|------|---------------|
| idPartido | INTEGER | PK, auto-incremental |
| idLiga | INTEGER | FK → Liga, NOT NULL, ON DELETE RESTRICT |
| fecha | DATEONLY | NOT NULL |
| hora | TIME | NOT NULL |
| idEstadio | INTEGER | FK → Estadio, NOT NULL, ON DELETE RESTRICT |
| idLocal | INTEGER | FK → Equipo, NOT NULL, ON DELETE RESTRICT |
| idVisitante | INTEGER | FK → Equipo, NOT NULL, ON DELETE RESTRICT |
| puntosLocal | INTEGER | Permite NULL (null = pendiente) |
| puntosVisitante | INTEGER | Permite NULL (null = pendiente) |
| fase | ENUM(`liga`,`cuartos`,`semifinal`,`final`) | NOT NULL, default `liga` |
| ordenLlave | INTEGER | Permite NULL — posición en la llave de playoff |

### Tablas intermedias

#### Participacion (`participaciones`) — inscripción de un Equipo en una Liga + su tabla
PK compuesta **(idLiga, idEquipo)**. Guarda las estadísticas del equipo **en esa liga**:

`partidosGanados`, `partidosEmpatados`, `partidosPerdidos`, `partidosJugados`, `puntosFavor`, `puntosEnContra`, `puntosTotales`, `diferenciaPuntos` (todos INTEGER, default 0).

#### Plantel (`plantel`) — jugadores de un Equipo en una Liga
PK compuesta **(idLiga, idJugador)** + `idEquipo` (FK, NOT NULL) + `numero` (dorsal, INTEGER null). Un jugador no puede estar en dos equipos dentro de la misma liga.

#### EstadisticaJugadorPartido (`estadisticas_partido`) — stats individuales por partido
PK compuesta **(idPartido, idJugador)**. Campos (INTEGER, default 0): `puntos`, `rebotes`, `asistencias`, `robos`, `tapones`, `perdidas`, `faltas`.

### Relaciones

| Relación | Cardinalidad | FK | ON DELETE |
|----------|--------------|----|-----------|
| Temporada → Liga | 1:N | `idTemporada` | RESTRICT |
| Categoria → Liga | 1:N | `idCategoria` | RESTRICT |
| Liga ↔ Equipo (vía Participacion) | M:N | `idLiga` / `idEquipo` | Liga: CASCADE · Equipo: RESTRICT |
| Liga + Equipo + Jugador (vía Plantel) | M:N | `idLiga` / `idJugador` / `idEquipo` | Liga: CASCADE · Equipo/Jugador: RESTRICT |
| Liga → Partido | 1:N | `idLiga` | RESTRICT |
| Estadio → Partido | 1:N | `idEstadio` | RESTRICT |
| Equipo → Partido (Local) | 1:N | `idLocal` (alias `equipoLocal`/`partidosLocal`) | RESTRICT |
| Equipo → Partido (Visitante) | 1:N | `idVisitante` (alias `equipoVisitante`/`partidosVisitante`) | RESTRICT |
| Partido → EstadisticaJugadorPartido | 1:N | `idPartido` | CASCADE |
| Jugador → EstadisticaJugadorPartido | 1:N | `idJugador` | RESTRICT |

> `Usuario` está fuera del grafo de dominio deportivo: solo habilita el control de acceso administrativo.

### Reglas de puntuación (fase de liga)

| Resultado | Puntos |
|-----------|--------|
| Partido ganado | 3 |
| Partido empatado | 1 |
| Partido perdido | 0 |

**Desempate en la clasificación:** 1) mayor `puntosTotales`; 2) mayor diferencia de tantos; 3) mayor cantidad de tantos a favor.

### Fases y playoffs

- **Fase de liga** (`fase = 'liga'`): todos contra todos a una rueda (round-robin). Solo esta fase alimenta la tabla de posiciones (`Participacion`).
- **Playoffs** (`cuartos` → `semifinal` → `final`): eliminación directa sembrada por la tabla (≥8 equipos → cuartos, ≥4 → semifinal, ≥2 → final). No pueden terminar empatados. Al completarse una ronda, la siguiente se genera automáticamente emparejando ganadores por `ordenLlave`. Los playoffs no modifican la tabla, pero sí suman a las estadísticas individuales.

---

## API Reference

Base URL: `http://localhost:3000/api`. Todas las rutas de **escritura** (POST/PUT/DELETE) requieren `Authorization: Bearer <token>`; las de **lectura** (GET) son públicas.

### Autenticación

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| POST | `/auth/login` | No | Login. Devuelve token JWT (12h) |
| GET | `/auth/me` | Sí | Verifica token y devuelve datos del usuario |

### Temporadas · Categorías · Estadios (catálogos)

Los tres exponen el mismo CRUD. GET público; POST/PUT/DELETE con auth. DELETE falla con 409 si hay registros que dependen del catálogo (ligas o partidos).

| Método | Ruta | Auth | Body |
|--------|------|------|------|
| GET | `/temporadas` · `/categorias` · `/estadios` | No | — |
| GET | `/{recurso}/:id` | No | — |
| POST | `/temporadas` | Sí | `{ nombre, anio? }` |
| POST | `/categorias` | Sí | `{ nombre }` |
| POST | `/estadios` | Sí | `{ nombre, direccion? }` |
| PUT | `/{recurso}/:id` | Sí | campos parciales |
| DELETE | `/{recurso}/:id` | Sí | — |

### Ligas

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| GET | `/ligas` | No | Listar ligas (incluye Temporada y Categoría). Query opcional `?idCategoria=` |
| GET | `/ligas/activa` | No | Devuelve la liga activa con más equipos inscriptos |
| GET | `/ligas/:id` | No | Obtener liga por ID |
| POST | `/ligas` | Sí | Crear liga. Body: `{ nombre, idTemporada, idCategoria, descripcion? }` |
| PUT | `/ligas/:id` | Sí | Actualizar liga |
| DELETE | `/ligas/:id` | Sí | Eliminar liga (409 si tiene partidos) |

**Inscripciones (Participación)**

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| GET | `/ligas/:id/participaciones` | No | Equipos inscriptos en la liga |
| POST | `/ligas/:id/participaciones` | Sí | Inscribir equipo. Body: `{ idEquipo }` |
| DELETE | `/ligas/:id/participaciones/:idEquipo` | Sí | Desinscribir (409 si tiene partidos en la liga) |

**Plantel (jugadores por equipo en la liga)**

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| GET | `/ligas/:id/plantel` | No | Plantel completo de la liga |
| POST | `/ligas/:id/plantel` | Sí | Agregar jugador. Body: `{ idJugador, idEquipo, numero? }` |
| PUT | `/ligas/:id/plantel/:idJugador` | Sí | Cambiar dorsal. Body: `{ numero }` |
| DELETE | `/ligas/:id/plantel/:idJugador` | Sí | Quitar jugador del plantel |

**Fixture, playoffs y ciclo de vida**

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| POST | `/ligas/:id/fixture` | Sí | Generar fase de liga (round-robin); reemplaza los partidos previos sin resultado (409 si ya hay resultados cargados). Body: `{ fecha, hora, idEstadio, diasEntreFechas? }` |
| POST | `/ligas/:id/playoffs` | Sí | Generar 1ª ronda de playoffs (tras completar la fase de liga). Body: `{ fecha, hora, idEstadio }` |
| POST | `/ligas/:id/clonar` | Sí | Clonar liga (copia inscripciones y planteles con stats en 0). Body: `{ nombre, idTemporada, idCategoria, descripcion? }` |
| POST | `/ligas/:id/finalizar` | Sí | Cerrar liga: determina campeón y actualiza `torneosJugados`/`torneosGanados` |

### Equipos

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| GET | `/equipos` | No | Listar equipos (orden alfabético) |
| GET | `/equipos/:id` | No | Detalle: equipo con sus `Participacions` (una por liga) y `partidosJugados`/`partidosPendientes` (cada partido con `condicion: "Local"\|"Visitante"`) |
| POST | `/equipos` | Sí | Crear equipo. Body: `{ nombre, entrenador }` |
| PUT | `/equipos/:id` | Sí | Actualizar nombre/entrenador |
| DELETE | `/equipos/:id` | Sí | Eliminar (409 si tiene partidos, participaciones o planteles) |

### Jugadores

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| GET | `/jugadores` | No | Listar jugadores (orden alfabético) con su historial de planteles y edad. Query opcional `?idCategoria=` |
| GET | `/jugadores/:id` | No | Detalle con historial + estadísticas agregadas (totales, promedios, valoración). Query opcional `?idTemporada=` |
| POST | `/jugadores` | Sí | Crear jugador. Body: `{ nombre, apellido, fechaNacimiento?, altura?, posicion? }` |
| PUT | `/jugadores/:id` | Sí | Actualizar datos del jugador |
| DELETE | `/jugadores/:id` | Sí | Eliminar (409 si está en el plantel de alguna liga) |

### Partidos

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| GET | `/partidos` | No | Listar partidos ordenados por fecha/hora. Query opcionales combinables: `?estado=pendiente\|jugado`, `?desde=YYYY-MM-DD`, `?hasta=YYYY-MM-DD`, `?idLiga=` |
| GET | `/partidos/:id` | No | Detalle del partido (equipos, liga, estadio, estadísticas por jugador) |
| POST | `/partidos` | Sí | Programar partido. Body: `{ idLiga, fecha, hora, idEstadio, idLocal, idVisitante }` (valida liga activa, estadio y que ambos equipos estén inscriptos) |
| PUT | `/partidos/:id` | Sí | Editar partido (solo si no tiene resultado) |
| DELETE | `/partidos/:id` | Sí | Eliminar partido (solo si no tiene resultado) |
| POST | `/partidos/:id/resultado` | Sí | Cargar/re-cargar resultado. Body: `{ puntosLocal, puntosVisitante, estadisticas?[] }` |
| DELETE | `/partidos/:id/resultado` | Sí | Revertir el resultado a pendiente: revierte la tabla y elimina las estadísticas individuales del partido. En playoffs, 409 si la ronda siguiente ya fue generada |

**Body de estadísticas por jugador** (opcional en `POST /partidos/:id/resultado`):

```json
{
  "puntosLocal": 85,
  "puntosVisitante": 72,
  "estadisticas": [
    { "idJugador": 1, "puntos": 20, "rebotes": 8, "asistencias": 5, "robos": 2, "tapones": 1, "perdidas": 3, "faltas": 2 }
  ]
}
```

Si la suma de `puntos` por equipo no coincide con el resultado cargado, la respuesta incluye un array `warnings` (no bloquea la carga).

### Clasificación y rankings

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| GET | `/clasificacion?idLiga=` | No | Tabla de posiciones de la liga (requiere `idLiga`) |
| GET | `/clasificacion/rankings?idLiga=` | No | Top jugadores de la liga por puntos, rebotes y asistencias |

**Respuesta de `/clasificacion?idLiga=`:**
```json
{
  "liga": { "idLiga": 1, "nombre": "Liga de Basquet Juvenil", "estado": "activa" },
  "tabla": [
    {
      "posicion": 1, "idEquipo": 2, "nombre": "Los Tigres",
      "puntosTotales": 9, "PJ": 3, "PG": 3, "PE": 0, "PP": 0,
      "tantosFavor": 250, "tantosEnContra": 210, "diferenciaPuntos": 40
    }
  ]
}
```

### Health check

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| GET | `/health` | No | `{ "status": "OK", "message": "Backend funcionando correctamente" }` |

---

## Frontend

SPA en React (Vite + Tailwind) que consume la API. Dos zonas:

- **Público** (`/`): Home, Clasificación, Partidos (y detalle), Equipos (y detalle), Jugadores (y detalle).
- **Admin** (`/admin`, protegido por login): Dashboard, Ligas (+ detalle con inscripciones, plantel, fixture y playoffs), Temporadas, Categorías, Estadios, Equipos, Jugadores y Partidos.

La sesión se maneja con un JWT persistido en `localStorage` (`client/src/lib/auth.jsx`) y todas las llamadas pasan por `client/src/lib/api.js`, cuya URL base se configura con `VITE_API_URL` (default `http://localhost:3000/api`).

Documentación detallada (rutas, capa de API, build) en [`client/README.md`](client/README.md).

---

## Seguridad

- **Autenticación JWT**: las rutas de escritura requieren `Authorization: Bearer <token>`. El token expira en 12 horas.
- **Cifrado de contraseñas**: bcryptjs con salt rounds = 10.
- **Rate limiting**:
  - **Global**: máximo 300 solicitudes por IP cada 15 minutos sobre `/api` (429 al excederse).
  - **Login**: máximo 20 intentos por IP cada 15 minutos sobre `/api/auth/login` (429).
- **CORS restringido**: solo acepta orígenes de `CORS_ORIGIN` (default `localhost:5173` y `localhost:3000`). En desarrollo (`NODE_ENV != production`) también acepta cualquier `http://localhost:<puerto>` para tolerar puertos alternativos de Vite.
- **Validación de entradas**: todos los endpoints usan schemas Zod con `.strict()` — rechazan campos desconocidos y aplican límites de tamaño.
- **Validación de IDs**: middleware `validateId` en toda ruta con `:id` — rechaza IDs no enteros o negativos con 400.
- **Integridad referencial**: FKs con `ON DELETE RESTRICT`/`CASCADE` (ver [Modelo de datos](#modelo-de-datos)) que impiden borrados que dejarían datos huérfanos o corromperían el historial (409).
- **Transacciones**: la carga y reversión de resultados usan `sequelize.transaction()` con `SELECT ... FOR UPDATE` sobre las filas de `Participacion` para garantizar consistencia bajo concurrencia.

---

## Instalación

### Requisitos previos

- Node.js v18+
- MySQL v8.0+
- npm

### Pasos

```bash
# 1. Backend
cd server && npm install
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS liga_basquet;"
cp .env.example .env          # completar JWT_SECRET, DB_PASSWORD, etc.
npm run seed                  # crea admin + datos demo (seedAdmin + seedLiga)
npm run dev                   # sincroniza tablas y levanta la API (puerto 3000)

# 2. Frontend
cd client && npm install
npm run dev                   # Vite dev server (puerto 5173)
```

- **Backend:** `http://localhost:3000`
- **Frontend:** `http://localhost:5173`

### Cambio de rama con cambios de schema

`sequelize.sync()` (que corre al iniciar el server) **crea tablas nuevas pero no altera columnas de tablas existentes**. Si traés cambios de schema desde otra rama, la DB local puede quedar mezclada (columnas viejas + tablas nuevas vacías). Síntoma típico: la clasificación devuelve todo en `0` aunque haya partidos jugados, o errores `Unknown column`.

Solución: dropear y recrear la DB antes de levantar el server.

```bash
mysql -u root -p -e "DROP DATABASE liga_basquet; CREATE DATABASE liga_basquet;"
cd server && npm run seed && npm run dev
```

Aplicá este paso cada vez que hagas `git pull`/`git checkout` sobre una rama que toque `server/models/*.js`. Alternativa rápida para desarrollo: `npm run reseed` limpia y recarga los datos demo (nunca correr en producción).

---

## Configuración del entorno

Copiar la plantilla `server/.env.example` a `server/.env` y completar los valores:

```env
NODE_ENV=development
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=liga_basquet
DB_PORT=3306
JWT_SECRET=tu_secreto_jwt_super_seguro
ADMIN_USER=admin
ADMIN_PASSWORD=adminpassword
CORS_ORIGIN=http://localhost:5173,http://localhost:3000
```

La descripción completa de cada variable está en `server/.env.example`. El frontend usa opcionalmente `VITE_API_URL` (ver `client/.env.example`).

**Credenciales de prueba (entorno de evaluación):**
- Usuario: `admin`
- Contraseña: `adminpassword`

---

## Cómo probar con Postman

Postman es un cliente HTTP para probar APIs. La colección y el environment están versionados en `postman/` (detalle en [`postman/README.md`](postman/README.md)).

### Configuración inicial

1. Instalar **Postman** (desktop o extensión web).
2. **Import** → seleccionar `postman/liga-basquet.postman_collection.json` y `postman/liga-basquet.postman_environment.json`.
3. En el dropdown de environments → seleccionar `liga-basquet (local)`.
4. La variable `token` se setea automáticamente al correr el request de login del folder `1. Auth`.

Para correr toda la colección: click derecho sobre la colección → **Run collection**.

### Por CLI con Newman

```bash
cd postman
npx --yes newman@6 run liga-basquet.postman_collection.json -e liga-basquet.postman_environment.json
```

Exit code `0` = todos los assertions OK.

### Re-ejecución sobre una base limpia

```bash
mysql -u root -e "DROP DATABASE liga_basquet; CREATE DATABASE liga_basquet;"
cd server && npm run seed   # vuelve a crear admin + datos demo
```

---

## Comportamiento ante errores

| Situación | Código | Respuesta (`error`) |
|-----------|--------|----------|
| Ruta protegida sin token | 401 | `Autenticación requerida` |
| Header mal formado (no Bearer) | 401 | `Formato de autorización inválido. Use Bearer <token>` |
| Token inválido o expirado | 403 | `Token inválido o expirado` |
| Demasiados intentos de login | 429 | `Demasiados intentos de login. Intentá de nuevo en 15 minutos.` |
| Límite global de solicitudes | 429 | `Demasiadas solicitudes. Intentá de nuevo más tarde.` |
| ID no entero positivo en la URL | 400 | `El ID debe ser un entero positivo` |
| Recurso no encontrado | 404 | `... no encontrado` |
| Body inválido, campos faltantes o extra | 400 | `{ "errors": [...] }` (detalle Zod) |
| Liga duplicada (misma temporada+categoría) | 409 | `Ya existe una liga para esa temporada y categoría` |
| Nombre de equipo duplicado | 409 | `Ya existe un equipo con ese nombre` |
| Equipo/jugador con dependencias (DELETE) | 409 | mensaje específico según la dependencia |
| Crear partido en liga finalizada | 400 | `No se pueden crear partidos en una liga finalizada` |
| Equipo no inscripto al programar partido | 400 | `El equipo local/visitante no está inscripto en esta liga` |
| Partido con resultado (PUT/DELETE) | 400 | `No se puede modificar/eliminar un partido con resultado cargado` |
| Re-carga de resultado | 200 | Stats anteriores revertidas y nuevas aplicadas atómicamente |
| Local = Visitante en partido | 400 | `Un equipo no puede jugar contra sí mismo` |
| Empate en playoff | 400 | `Un partido de playoff no puede terminar empatado` |
| Revertir resultado de playoff con la ronda siguiente ya generada | 409 | `Ya se generó la ronda de ... Revertí primero los partidos de esa ronda.` |
| Partido sin liga asignada (DB migrada) | 422 | `Este partido no tiene liga asignada...` |

---

## Plan de Pruebas

El plan de pruebas manual de la API está en [`testplan.md`](testplan.md). La verificación automatizada end-to-end vive en la colección Postman/Newman (ver [Cómo probar con Postman](#cómo-probar-con-postman)), pero esa colección está desactualizada respecto al modelo actual — ver [`postman/README.md`](postman/README.md).

---

## Equipo

- **Facundo** — Full Stack Developer
- **Mateo** — Full Stack Developer

---

## Licencia

Proyecto de código cerrado para uso académico (TPO).
