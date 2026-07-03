<div align="center">

# Informe Técnico

## Sistema de Gestión de Liga de Básquet

**Trabajo Práctico Obligatorio — Aplicaciones Interactivas**

<br>

Aplicación web full-stack para la gestión integral de ligas de básquet:
organización de torneos por temporada y categoría, inscripción de equipos,
armado de planteles, generación de fixture y playoffs, carga transaccional de
resultados y consulta de clasificación y estadísticas.

<br>

**Integrantes:** Facundo · Mateo
**Fecha de entrega:** _(completar)_

</div>

<div style="page-break-after: always;"></div>

---

## Índice

1. [Introducción y objetivo del sistema](#1-introducción-y-objetivo-del-sistema)
2. [Arquitectura del backend](#2-arquitectura-del-backend)
3. [Seguridad y autenticación](#3-seguridad-y-autenticación)
4. [Modelo de datos y persistencia](#4-modelo-de-datos-y-persistencia)
5. [Integridad referencial](#5-integridad-referencial)
6. [Motor de resultados](#6-motor-de-resultados)
7. [Configuración y despliegue del entorno](#7-configuración-y-despliegue-del-entorno)
8. [Entorno de evaluación (seeds)](#8-entorno-de-evaluación-seeds)
9. [Manual de uso de la API](#9-manual-de-uso-de-la-api)
10. [Conclusiones](#10-conclusiones)

> **Documentación operativa complementaria (en el repositorio):** el contrato
> completo de la API, el modelo de datos tabulado, la guía de instalación y el
> plan de pruebas viven en el `README.md` raíz, `client/README.md`,
> `server/README.md` y `testplan.md`. Este informe se centra en la justificación
> de las decisiones de diseño y en el manual de uso end-to-end.

<div style="page-break-after: always;"></div>

---

## 1. Introducción y objetivo del sistema

El sistema resuelve la gestión integral de una liga de básquet organizada por
**temporada** y **categoría**. Permite inscribir equipos, armar sus planteles,
generar el fixture (todos contra todos) y los playoffs, cargar resultados con
actualización automática de la tabla de posiciones y de las estadísticas
individuales de cada jugador, y consultar toda esa información desde una interfaz
pública y un panel de administración.

El proyecto es un **monorepo full-stack** con dos aplicaciones independientes:

- **`server/`** — API REST en Node.js + Express + Sequelize sobre MySQL.
- **`client/`** — SPA en React + Vite + Tailwind CSS (frontend público + panel admin).

Este informe se centra en el **backend**, donde reside la lógica de negocio y las
garantías de consistencia. La arquitectura del frontend está documentada en
`client/README.md` dentro del repositorio.

---

## 2. Arquitectura del backend

El servidor se desarrolló en Node.js utilizando Express.js. Esta selección
tecnológica responde a la necesidad de gestionar múltiples solicitudes
concurrentes mediante el modelo de entrada/salida asíncrono no bloqueante de
Node.js.

El diseño sigue el patrón de separación por capas: **modelos**, **controladores**,
**rutas** y **middleware**. Este enfoque desacopla la lógica de negocio de la capa
de transporte HTTP y facilita el mantenimiento del código.

### Diagrama de capas

![Diagrama de capas del backend](assets/01-arquitectura-capas.png)

Cada solicitud entrante atraviesa la cadena de **routing → middleware →
controller → modelo → base de datos**. Las respuestas regresan por el mismo
camino. Esta linealidad simplifica el seguimiento de errores y el testeo manual
mediante la colección Postman provista en el repositorio.

---

## 3. Seguridad y autenticación

El sistema restringe el acceso a las funciones administrativas mediante
autenticación sin estado y criptografía. Las rutas de lectura (`GET`) sobre los
recursos son públicas; las operaciones de escritura (`POST`, `PUT`, `DELETE`)
requieren un token JWT válido.

### Stack tecnológico

- **Express.js**: provee el enrutamiento HTTP y la ejecución en cadena de middlewares.
- **Zod**: implementa validación estricta de esquemas en tiempo de ejecución. Todos los schemas usan `.strict()`, lo que sanitiza los payloads de entrada y mitiga vulnerabilidades por inyección de datos malformados antes de alcanzar los controladores.
- **Sequelize**: actúa como mapeador objeto-relacional frente a MySQL. Abstrae las consultas y previene inyección SQL de forma nativa mediante consultas parametrizadas.
- **mysql2**: driver utilizado por Sequelize para comunicarse con la instancia MySQL.
- **Bcryptjs y JWT**: gestionan el cifrado de credenciales y la autorización.
- **CORS**: middleware que aplica una lista blanca de orígenes permitidos, configurable mediante `CORS_ORIGIN`.
- **express-rate-limit**: aplica límites de tasa (globales y sobre el login) para mitigar abuso y ataques de fuerza bruta.
- **dotenv**: carga las variables de entorno definidas en el archivo `.env`.

### Tratamiento de credenciales

Para evitar el almacenamiento de contraseñas en texto plano, se emplea
**Bcryptjs** para generar un hash irreversible por cada contraseña, con un
**salt** aleatorio único por credencial. La inclusión del salt mitiga ataques de
precomputación (rainbow tables) y de diccionario. Durante la autenticación, la
función comparativa verifica el ingreso contra el hash almacenado incorporando
protección contra ataques de tiempo.

### Flujo JSON Web Tokens

La gestión de sesiones emplea arquitectura **stateless** mediante JWT, lo que
elimina la necesidad de almacenar el estado de la sesión en el servidor y facilita
la escalabilidad horizontal.

- **Generación**: tras validar credenciales, el servidor emite un token firmado con una clave privada. El token incluye una expiración estricta de **12 horas** para acotar la ventana de vulnerabilidad ante un robo.
- **Validación**: el middleware de autenticación intercepta las solicitudes a endpoints protegidos. Requiere la cabecera `Authorization` bajo el estándar **RFC 6750** con esquema `Bearer`.
- **Verificación**: el servidor recalcula la firma con la clave secreta. Si coincide, se garantiza que el payload no fue alterado. El ID del usuario contenido en el token se inyecta en la solicitud.

### Defensas adicionales

- **Rate limiting global**: todas las rutas bajo `/api` están limitadas a **300 solicitudes por IP cada 15 minutos** (`429 Too Many Requests` al excederse).
- **Rate limiting en login**: el endpoint `POST /api/auth/login` tiene un límite más estricto de **20 intentos por IP cada 15 minutos**.
- **CORS con whitelist**: solo se aceptan solicitudes de los orígenes definidos en `CORS_ORIGIN`. En desarrollo (`NODE_ENV != production`) se acepta además cualquier `http://localhost:<puerto>` para tolerar puertos alternativos del dev server de Vite.
- **Validación de IDs en rutas**: el middleware `validateId` rechaza cualquier parámetro `:id` que no sea un entero positivo antes de que la solicitud alcance el controlador.

---

## 4. Modelo de datos y persistencia

El repositorio de datos reside en MySQL. El esquema modela **ligas por temporada
y categoría**, con equipos y jugadores como entidades permanentes que se inscriben
en cada liga mediante tablas intermedias. Esto permite que el historial de un
equipo o jugador atraviese múltiples temporadas y categorías.

### Entidades

- **Catálogos**: `Temporada` (con `anio` para ordenar cronológicamente), `Categoria` y `Estadio`.
- **Liga**: pertenece a una temporada y una categoría (combinación única). Tiene `estado` (`activa`/`finalizada`).
- **Equipo** y **Jugador**: entidades permanentes, sin dependencia directa de una liga.
- **Partido**: pertenece a una liga y a un estadio, enfrenta a un equipo local y uno visitante, y tiene una `fase` (`liga`, `cuartos`, `semifinal`, `final`).
- **Tablas intermedias**:
  - `Participacion` (PK `idLiga`+`idEquipo`): inscribe un equipo en una liga y almacena **sus estadísticas en esa liga** (PG, PE, PP, PJ, puntos a favor/en contra, puntos totales, diferencia).
  - `Plantel` (PK `idLiga`+`idJugador`): define el equipo y el dorsal de un jugador en una liga.
  - `EstadisticaJugadorPartido` (PK `idPartido`+`idJugador`): estadísticas individuales por partido (puntos, rebotes, asistencias, robos, tapones, pérdidas, faltas).

> **Decisión de diseño**: mover las estadísticas del equipo desde `Equipo` hacia
> `Participacion` desacopla al equipo de una liga específica. Un mismo `Equipo`
> puede competir en varias ligas simultáneamente sin colisión de contadores, y la
> tabla de posiciones se calcula por liga.

### Diagramas de diseño

#### Diagrama Entidad-Relación (DER) — Vista conceptual

El DER expresa el modelo de dominio: las **entidades** como rectángulos, las
**relaciones** como rombos y las **cardinalidades** sobre las aristas. Comunica el
modelo lógico sin comprometerse con tipos de datos ni implementación física.

![Diagrama Entidad-Relación (DER)](assets/02-der.png)

La entidad `Usuario` queda fuera del grafo de dominio deportivo: su único propósito
es habilitar el control de acceso al área administrativa.

#### Modelo relacional — Vista física

El modelo relacional expresa el esquema tal como existe en MySQL, con **tipos SQL
exactos**, **claves primarias** (`PK`, incluidas las compuestas de las tablas
intermedias) y **foráneas** (`FK`) por columna.

![Modelo Relacional](assets/03-modelo-relacional.png)

---

## 5. Integridad referencial

Las claves foráneas se declaran a nivel motor con directivas `ON DELETE` que
preservan la coherencia del torneo:

- **Temporada/Categoria → Liga**: `RESTRICT`. No se puede borrar un catálogo mientras existan ligas que lo referencien.
- **Liga → Participacion / Plantel**: `CASCADE`. Borrar una liga elimina sus inscripciones y planteles (datos que solo tienen sentido dentro de esa liga).
- **Equipo → Participacion / Plantel**: `RESTRICT`. No se puede borrar un equipo inscripto o con jugadores en algún plantel.
- **Jugador → Plantel**: `RESTRICT`. No se puede borrar un jugador que figura en el plantel de alguna liga.
- **Liga / Estadio → Partido**: `RESTRICT`. No se puede borrar una liga o un estadio con partidos asociados.
- **Equipo → Partido** (local y visitante): `RESTRICT`. Protege la integridad matemática de la tabla y del historial.
- **Partido → EstadisticaJugadorPartido**: `CASCADE`. Borrar un partido elimina sus estadísticas individuales.
- **Jugador → EstadisticaJugadorPartido**: `RESTRICT`.

Estas restricciones se traducen en respuestas `409 Conflict` con mensajes
específicos cuando el usuario intenta un borrado bloqueado.

---

## 6. Motor de resultados

La carga de resultados es la operación de mayor criticidad del sistema: modifica
múltiples registros y una falla parcial dejaría la tabla de posiciones corrupta.

### Reglas de puntaje (fase de liga)

| Resultado | Puntos otorgados |
|-----------|------------------|
| Partido ganado | 3 |
| Partido empatado | 1 |
| Partido perdido | 0 |

En cada carga se actualizan los contadores de la `Participacion` de ambos equipos:
`puntosTotales` se calcula como `PG * 3 + PE`, y `diferenciaPuntos` acumula la
diferencia neta entre tantos a favor y en contra. **La clasificación refleja
únicamente la fase de liga**: los partidos de playoff no modifican `Participacion`
(pero sí suman a las estadísticas individuales).

### Reglas de negocio sobre partidos

- Un partido no puede tener al mismo equipo como local y visitante.
- Al crear un partido, ambos equipos deben estar inscriptos (`Participacion`) en la liga y la liga debe estar `activa`.
- Un partido con resultado cargado no puede modificarse (`PUT`) ni eliminarse (`DELETE`). Para cambiarlo hay dos vías: volver a invocar `POST /api/partidos/:id/resultado` (reaplica la lógica de reversión y suma), o `DELETE /api/partidos/:id/resultado` para revertirlo a **pendiente** (revierte las estadísticas de la tabla y elimina las estadísticas individuales del partido).
- Un resultado de playoff no puede revertirse si la ronda siguiente ya fue generada a partir de él (409): primero hay que revertir los partidos de esa ronda.
- Un partido de playoff no puede terminar empatado (eliminación directa).

### Transacciones ACID y bloqueos

El cálculo estadístico se ejecuta íntegramente dentro de una transacción
controlada por Sequelize, garantizando atomicidad, consistencia, aislamiento y
durabilidad.

- **Aislamiento por bloqueo de fila**: al iniciar la transacción, el controlador ejecuta `SELECT ... FOR UPDATE` sobre el partido y sobre las filas de `Participacion` de los equipos local y visitante. Este bloqueo exclusivo impide condiciones de carrera: si dos usuarios modifican el mismo partido simultáneamente, la segunda transacción espera, evitando lecturas sucias y deltas estadísticos erróneos.
- **Idempotencia y reversión lógica**: cuando se modifica un resultado ya cargado, el algoritmo primero **resta** las estadísticas del resultado anterior y luego **suma** las del nuevo, sin requerir tablas de auditoría. En una re-carga, `partidosJugados` no se incrementa (se considera el mismo encuentro).
- **Estadísticas individuales**: si el body incluye el array `estadisticas`, se reemplazan las filas de `EstadisticaJugadorPartido` del partido (validando que cada jugador pertenezca al plantel de la liga). Si la suma de puntos individuales por equipo no coincide con el marcador, la respuesta agrega `warnings` sin bloquear la carga.
- **Avance de playoffs**: al cargar el resultado de un partido de playoff, si todos los partidos de esa ronda quedaron completos, se genera automáticamente la ronda siguiente emparejando ganadores por `ordenLlave`, dentro de la misma transacción.
- **Control de errores y rollback**: ante cualquier excepción se ejecuta `ROLLBACK` y la base retorna a su estado previo. Solo tras el éxito completo se hace `COMMIT`.

### Diagrama de secuencia — `POST /api/partidos/:id/resultado`

![Diagrama de secuencia de carga de resultado](assets/04-secuencia-cargar-resultado.png)

El diagrama consolida las garantías técnicas: **bloqueo exclusivo** sobre partido
y participaciones, **reversión idempotente** condicional (re-carga), actualización
de estadísticas individuales y **rollback ante fallas**.

---

## 7. Configuración y despliegue del entorno

### Requisitos del sistema

- **Node.js**: versión 18 o superior (backend y frontend).
- **Servidor MySQL**: instancia relacional operativa.

### Inicialización del backend

1. Acceder al directorio `server/`.
2. Instalar dependencias con `npm install`.
3. Copiar la plantilla `cp .env.example .env` (en Windows PowerShell: `Copy-Item .env.example .env`) y completar los valores (credenciales MySQL y `JWT_SECRET`).
4. Ejecutar el poblamiento inicial con `npm run seed`.
5. Levantar el servicio con `npm run dev`.

El frontend se levanta por separado desde `client/` con `npm install && npm run dev`
(ver `client/README.md`).

> **Nota sobre el esquema**: la sincronización al iniciar usa `sequelize.sync()`,
> que crea las tablas faltantes pero **no aplica cambios estructurales sobre tablas
> existentes**. Si la instancia ya contiene un esquema de una versión anterior, debe
> recrearse (`DROP DATABASE liga_basquet; CREATE DATABASE liga_basquet;`) antes de
> iniciar. Para desarrollo, `npm run reseed` limpia y recarga los datos demo
> (bloqueado en producción).

### Variables de entorno críticas

| Variable | Descripción | Default |
|----------|-------------|---------|
| `DB_NAME` | Identificador del esquema de base de datos | — |
| `DB_USER` | Usuario MySQL | — |
| `DB_PASSWORD` | Contraseña MySQL | — |
| `DB_HOST` | Host del servidor MySQL | `localhost` |
| `DB_PORT` | Puerto MySQL | `3306` |
| `JWT_SECRET` | Clave criptográfica para la firma de los JWT | — |
| `ADMIN_USER` | Usuario administrador inicial (seed) | `admin` |
| `ADMIN_PASSWORD` | Contraseña del administrador inicial (seed) | `adminpassword` |
| `PORT` | Puerto del servidor Node | `3000` |
| `CORS_ORIGIN` | Orígenes permitidos, separados por coma | `http://localhost:5173,http://localhost:3000` |
| `LIGA_NAME` | Nombre de la liga vigente creada por el seed (opcional) | `Liga de Basquet Juvenil` |
| `LIGA_TEMPORADA` | Nombre de la temporada vigente (opcional) | `1C 2026` |
| `LIGA_DESCRIPCION` | Descripción de la liga vigente (opcional) | `Liga oficial TPO` |

El frontend usa opcionalmente `VITE_API_URL` (default `http://localhost:3000/api`).

---

## 8. Entorno de evaluación (seeds)

`npm run seed` encadena dos scripts:

- **`seedAdmin.js`**: crea el usuario administrador a partir de `ADMIN_USER`/`ADMIN_PASSWORD`. Es idempotente (no duplica si ya existe) y advierte si se usan las credenciales por defecto.
- **`seedLiga.js`**: construye un contexto funcional completo y realista:
  - **Temporadas**: `1C 2026` (vigente), `2024` y `2025`.
  - **Categorías**: `U19`, `U17` y `Mayores`.
  - **Estadios**: 4 sedes.
  - **Liga vigente** (`activa`): con **10 equipos** inscriptos, **5 jugadores por equipo** (50 en total, con atributos físicos), y un fixture con partidos ya jugados (con estadísticas por jugador) y partidos pendientes futuros.
  - **Ligas históricas** (`finalizadas`): cuatro ligas de temporadas pasadas (U17 2024, Mayores 2024, U19 2025, Mayores 2025), con fase de liga completa, playoffs resueltos y campeón. Reutilizan los mismos equipos (con un plantel reducido de 3 jugadores por equipo), de modo que el **historial** de esos jugadores muestra distintas categorías y temporadas, con `torneosJugados`/`torneosGanados` actualizados.

El conjunto habilita la verificación inmediata de todas las vistas (clasificación,
calendario, detalle de equipo/jugador, rankings) y del comportamiento
transaccional de la carga de resultados.

Para un reset rápido durante el desarrollo, **`npm run reseed`** borra los datos
deportivos (ligas, equipos, jugadores, partidos, inscripciones y planteles;
conserva usuarios y catálogos) y recrea una única liga activa con 10 equipos y 50
jugadores, sin partidos ni ligas históricas. Nunca debe ejecutarse en producción
(el script aborta si `NODE_ENV=production`).

### Credenciales de prueba

Las credenciales del administrador se generan al ejecutar `npm run seed`. Si
`ADMIN_USER`/`ADMIN_PASSWORD` no están definidas en `.env`, se aplican los defaults
y se emite una advertencia:

| Campo | Valor por defecto |
|-------|-------------------|
| Usuario | `admin` |
| Contraseña | `adminpassword` |

> **Nota de seguridad**: estas credenciales son exclusivamente para el entorno de
> evaluación. En producción deben sobrescribirse mediante variables de entorno antes
> de ejecutar el seed.

El endpoint de autenticación es `POST /api/auth/login` y devuelve un JWT con
vigencia de doce horas, que debe incluirse en el header
`Authorization: Bearer <token>` para toda operación de escritura.

---

## 9. Manual de uso de la API

Flujo end-to-end típico para montar una liga y verificar la API. Cada paso indica
método, ruta, autorización y un ejemplo de payload. El contrato completo de todos
los endpoints está en el `README.md` raíz del repositorio.

### Paso 1 — Verificar disponibilidad

```http
GET /api/health
```
Respuesta `200 OK`: `{ "status": "OK", "message": "Backend funcionando correctamente" }`

### Paso 2 — Login del administrador

```http
POST /api/auth/login
Content-Type: application/json

{ "usuario": "admin", "password": "adminpassword" }
```
Guardar el campo `token`.

### Paso 3 — Crear catálogos (temporada, categoría, estadio)

```http
POST /api/temporadas      { "nombre": "1C 2026", "anio": 2026 }
POST /api/categorias      { "nombre": "U19" }
POST /api/estadios        { "nombre": "Polideportivo Municipal", "direccion": "Av. San Martín 1450" }
```
(Todos con `Authorization: Bearer <token>`.) Guardar `idTemporada`, `idCategoria`, `idEstadio`.

### Paso 4 — Crear la liga

```http
POST /api/ligas
Authorization: Bearer <token>

{ "nombre": "Liga TPO", "idTemporada": 1, "idCategoria": 1, "descripcion": "Liga de prueba" }
```
Respuesta `201`. La combinación (temporada, categoría) debe ser única. Guardar `idLiga`.

### Paso 5 — Crear equipos e inscribirlos en la liga

```http
POST /api/equipos                       { "nombre": "Halcones", "entrenador": "C. Méndez" }
POST /api/ligas/1/participaciones        { "idEquipo": 1 }
```
Repetir para cada equipo. La inscripción (`Participacion`) es la que habilita al
equipo a jugar y crea su fila en la tabla.

### Paso 6 — Crear jugadores y armar el plantel

```http
POST /api/jugadores                      { "nombre": "Lucas", "apellido": "García", "posicion": "Base" }
POST /api/ligas/1/plantel                { "idJugador": 1, "idEquipo": 1, "numero": 7 }
```
El jugador se crea una sola vez y se asocia a un equipo **por liga** vía el plantel.

### Paso 7 — Generar el fixture (fase de liga)

```http
POST /api/ligas/1/fixture
Authorization: Bearer <token>

{ "fecha": "2026-05-04", "hora": "20:00", "idEstadio": 1, "diasEntreFechas": 7 }
```
Genera todos-contra-todos a una rueda. Requiere ≥2 equipos inscriptos y que la
liga no tenga resultados cargados.

### Paso 8 — Cargar el resultado de un partido

```http
POST /api/partidos/1/resultado
Authorization: Bearer <token>

{
  "puntosLocal": 85,
  "puntosVisitante": 72,
  "estadisticas": [
    { "idJugador": 1, "puntos": 20, "rebotes": 8, "asistencias": 5 }
  ]
}
```
Actualiza atómicamente la tabla (`Participacion`) y las estadísticas individuales.
El array `estadisticas` es opcional.

### Paso 9 — Consultar la clasificación (público)

```http
GET /api/clasificacion?idLiga=1
```
Devuelve `{ liga, tabla }`, ordenada por `puntosTotales`, luego `diferenciaPuntos`,
luego `tantosFavor`. Para el ranking de jugadores:
`GET /api/clasificacion/rankings?idLiga=1`.

### Paso 10 — Generar playoffs y finalizar la liga

```http
POST /api/ligas/1/playoffs      { "fecha": "2026-08-01", "hora": "20:00", "idEstadio": 1 }
POST /api/ligas/1/finalizar
```
`playoffs` requiere la fase de liga completa; siembra la primera ronda según la
tabla. `finalizar` determina el campeón (ganador de la final si hubo playoffs, o
método olímpico si no) y actualiza `torneosJugados`/`torneosGanados` de los
planteles.

### Paso 11 — Consultar el detalle de un equipo (público)

```http
GET /api/equipos/1
```
Devuelve los datos del equipo, sus `Participacions` (una por liga con las
estadísticas de esa liga), y los arreglos consolidados `partidosJugados` y
`partidosPendientes`, cada partido con un campo `condicion` (`"Local"`/`"Visitante"`).

### Revertir un resultado

- **Re-carga**: `POST /api/partidos/:id/resultado` sobre un partido ya jugado revierte las stats anteriores y aplica las nuevas en una sola transacción (`partidosJugados` no se incrementa).
- **A pendiente**: `DELETE /api/partidos/:id/resultado` revierte el marcador a `null`, descuenta las estadísticas de la tabla y elimina las estadísticas individuales del partido, dejándolo nuevamente editable. En playoffs, si la ronda siguiente ya fue generada, responde 409 hasta que se reviertan primero los partidos de esa ronda.

---

## 10. Conclusiones

El sistema cumple el objetivo de gestionar ligas de básquet de forma íntegra y
consistente. Las decisiones de diseño más relevantes —modelar equipos y jugadores
como entidades permanentes desacopladas de la liga, concentrar las estadísticas de
cada torneo en las tablas intermedias, y ejecutar la carga de resultados dentro de
transacciones con bloqueo de fila— apuntan a un mismo principio: **preservar la
integridad de la tabla de posiciones y del historial** frente a operaciones
concurrentes, re-cargas y borrados.

La separación en capas (modelos, controladores, rutas, middleware), la validación
estricta con Zod y las defensas de seguridad (JWT, bcrypt, rate limiting, CORS,
integridad referencial a nivel motor) dan como resultado una API mantenible,
verificable de punta a punta y robusta ante entradas malformadas o abusivas.

---

<div align="center">
<sub>La documentación operativa (contrato de la API, guía de instalación, plan de
pruebas y colección Postman) se encuentra versionada en el repositorio.</sub>
</div>
