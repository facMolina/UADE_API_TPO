# Backend — Liga de Básquet

API REST en **Node.js + Express 5 + Sequelize 6 sobre MySQL** que gestiona ligas de básquet por temporada y categoría: inscripción de equipos, planteles, fixture, playoffs, carga transaccional de resultados y clasificación. Expone rutas públicas de lectura y rutas de escritura protegidas con JWT.

> El **contrato completo de la API** (todos los endpoints, bodies y códigos de error) vive en el [README raíz → API Reference](../README.md#api-reference). Este README cubre cómo levantar y trabajar el backend; no duplica el contrato.

---

## Stack

| Área | Tecnología |
|------|-----------|
| Runtime | Node.js 18+ |
| Framework web | Express 5 |
| ORM | Sequelize 6 |
| Driver DB | mysql2 |
| Base de datos | MySQL 8 |
| Autenticación | JWT (jsonwebtoken) |
| Cifrado | bcryptjs |
| Validación | Zod (`.strict()`) |
| Rate limiting | express-rate-limit |
| CORS | cors |

---

## Inicio rápido

```bash
cd server
npm install
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS liga_basquet;"
cp .env.example .env         # completar JWT_SECRET, DB_PASSWORD, etc.
npm run seed                 # crea admin + datos demo (una sola vez)
npm run dev                  # API en http://localhost:3000
```

Health check: `curl http://localhost:3000/api/health` → `{ "status": "OK", ... }`.

Login admin por defecto: `admin` / `adminpassword` (ver [Configuración](#configuración)).

> **Windows:** `cp .env.example .env` es sintaxis Unix; en PowerShell usar `Copy-Item .env.example .env` (o `copy` en cmd). `npm`, `mysql` y `curl` funcionan igual desde el `PATH`. También podés usar Git Bash o WSL para los bloques tal cual.

---

## Scripts

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Servidor con recarga automática (nodemon) |
| `npm start` | Servidor en modo producción (`node app.js`) |
| `npm run seed` | `seedAdmin` + `seedLiga`: admin + datos demo completos (temporadas, categorías, estadios, liga vigente con fixture e historial) |
| `npm run reseed` | Reset rápido de desarrollo: borra los datos deportivos (conserva usuarios y catálogos) y recrea una liga activa con 10 equipos y 50 jugadores. **Abortado si `NODE_ENV=production`.** |

Al iniciar, `sequelize.sync()` crea las tablas faltantes pero **no altera columnas de tablas existentes**. Tras traer cambios de modelo desde otra rama, recrear la DB: `DROP DATABASE liga_basquet; CREATE DATABASE liga_basquet;` y volver a sembrar. Detalle en el [README raíz](../README.md#cambio-de-rama-con-cambios-de-schema).

---

## Configuración

Las variables se cargan desde `server/.env` (copiar de [`.env.example`](.env.example), que documenta cada una):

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

> Las credenciales de `ADMIN_*` son solo para el entorno de evaluación. En producción, sobrescribirlas antes de correr el seed.

---

## Estructura

Arquitectura **MVC estricta**: cada request atraviesa `routes → middleware → controller → model → MySQL`.

```
server/
├── app.js                 # Monta las rutas bajo /api, rate limiter global, CORS
├── config/database.js     # Conexión Sequelize a MySQL
├── models/                # 11 modelos + relaciones en index.js
│   ├── index.js           # Define TODAS las relaciones y alias (equipoLocal, etc.)
│   ├── Temporada.js  Categoria.js  Estadio.js  Usuario.js
│   ├── Liga.js  Equipo.js  Jugador.js  Partido.js
│   └── Participacion.js  Plantel.js  EstadisticaJugadorPartido.js
├── controllers/           # Lógica de negocio + validación Zod (uno por recurso)
├── routes/                # Definición de endpoints por recurso
├── middleware/
│   ├── auth.js            # authenticateJWT (401/403)
│   └── validateId.js      # rechaza :id no entero positivo (400)
└── scripts/
    ├── seedAdmin.js       # crea el usuario admin (idempotente)
    ├── seedLiga.js        # datos demo completos (liga vigente + históricas)
    └── reseed.js          # reset rápido de desarrollo
```

### Puntos clave del modelo

- **`Equipo` y `Jugador` son permanentes**: no dependen de una liga. Se inscriben en cada liga vía tablas intermedias, de modo que su historial atraviesa temporadas.
- **`Participacion`** (PK `idLiga`+`idEquipo`) inscribe un equipo en una liga y **guarda sus estadísticas de esa liga** (PG/PE/PP/PJ, puntos a favor/en contra, totales, diferencia). Las stats ya **no** viven en `Equipo`.
- **`Plantel`** (PK `idLiga`+`idJugador`) define el equipo y dorsal de un jugador en una liga.
- **`EstadisticaJugadorPartido`** (PK `idPartido`+`idJugador`) guarda las stats individuales por partido.
- **`Partido`** tiene `fase` (`liga`/`cuartos`/`semifinal`/`final`); solo `fase='liga'` alimenta la tabla de posiciones.
- La carga de resultados (`POST /api/partidos/:id/resultado`) usa transacción con `SELECT ... FOR UPDATE` sobre `Participacion` y es idempotente en re-carga. Ver el detalle del motor de resultados en el [informe técnico](../informe/informe-tecnico.md).

---

## Seguridad

- **JWT** en rutas de escritura (`Authorization: Bearer <token>`, expira 12h); GET públicas.
- **bcryptjs** para el hash de contraseñas (salt por credencial).
- **Rate limiting**: 300 req/15 min global sobre `/api`; 20 intentos/15 min en `/api/auth/login`.
- **CORS** con whitelist (`CORS_ORIGIN`); en desarrollo acepta cualquier `localhost:<puerto>`.
- **Zod `.strict()`** en todos los endpoints (rechaza campos desconocidos, body vacío en updates).
- **Integridad referencial** con `ON DELETE RESTRICT`/`CASCADE`; los borrados bloqueados devuelven 409.

La justificación de estas decisiones está en el [informe técnico](../informe/informe-tecnico.md).

---

## Documentación relacionada

- [README raíz](../README.md) — API Reference completa, modelo de datos y setup del monorepo.
- [Informe técnico](../informe/informe-tecnico.md) — arquitectura, seguridad razonada, motor de resultados y manual de uso paso a paso.
- [`testplan.md`](../testplan.md) — plan de pruebas manual de la API.
- [`../postman/README.md`](../postman/README.md) — colección Postman/Newman.
