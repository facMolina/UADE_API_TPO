# Colección Postman — API Liga de Básquet

Colección end-to-end para verificar que la app esté levantada, hacer login, probar el CRUD de los recursos base y validar reglas de negocio (auth, validaciones Zod, conflictos, partidos con resultado, etc).

> ⚠️ **La colección está desactualizada respecto de la API actual.** Fue generada contra el modelo de datos previo (5 entidades: Liga/Equipo/Jugador/Partido/Usuario) y **todavía no refleja el refactor** a temporadas/categorías/estadios/planteles/participaciones ni las fases de liga/playoffs. En concreto:
>
> - Requests que asumen la forma vieja **fallarán** contra el backend actual: crear partido con `lugar` (hoy usa `idLiga` + `idEstadio`), crear equipo con `idLiga`, jugador con `categoria`, y `GET /clasificacion` sin `idLiga` (hoy es obligatorio y devuelve `{ liga, tabla }`).
> - **No hay cobertura** de: `/temporadas`, `/categorias`, `/estadios`, `/ligas/:id/participaciones`, `/ligas/:id/plantel`, `/ligas/:id/fixture`, `/ligas/:id/playoffs`, `/ligas/:id/clonar`, `/ligas/:id/finalizar`, `/clasificacion/rankings` ni `DELETE /partidos/:id/resultado`.
>
> Regenerar la colección con `_generate.js` para el modelo actual es **trabajo pendiente** (issue aparte). La [API Reference del README raíz](../README.md#api-reference) es la fuente de verdad del contrato actual.

---

## Archivos

- `liga-basquet.postman_collection.json` — colección Postman v2.1 (sidecar exportado; el que importás en Postman / consume Newman)
- `liga-basquet.postman_environment.json` — environment local (`baseUrl`, credenciales admin)
- `_generate.js` — script Node que regenera ambos sidecars a partir de plantillas internas
- `collections/Liga Básquet — API completa/` — spec-as-code (YAMLs por request) que usa Postman desktop. No se importan a Newman directamente; el sidecar v2.1 es la fuente para CLI.

El workspace de Postman está declarado en `.postman/resources.yaml`.

---

## Pre-requisitos

1. MySQL corriendo y DB `liga_basquet` creada (`CREATE DATABASE IF NOT EXISTS liga_basquet;`)
2. Backend corriendo: `cd server && npm run dev` (puerto 3000)
3. Admin sembrado: `cd server && npm run seed`

> Si el schema de la DB está desactualizado (columnas faltantes), drop y recreá: `DROP DATABASE liga_basquet; CREATE DATABASE liga_basquet;`. Sequelize `sync()` recrea las tablas al arrancar el server.

---

## Cómo importar

### En Postman (UI)
1. **Import** → seleccionar `liga-basquet.postman_collection.json` y `liga-basquet.postman_environment.json`.
2. En el dropdown de environments (arriba a la derecha) → seleccionar `liga-basquet (local)`.
3. Click derecho sobre la colección → **Run collection**.

### Por CLI con Newman
```bash
cd postman
npx --yes newman@6 run liga-basquet.postman_collection.json -e liga-basquet.postman_environment.json
```
Exit code `0` = todos los assertions OK.

---

## Estructura de la colección (cobertura histórica — API previa)

| Folder | Cubre |
|--------|-------|
| 0. Smoke Test | `GET /health` |
| 1. Auth | login OK + fallos (body inválido, credenciales mal, sin token, header malformado, token inválido) |
| 2. Ligas (CRUD) | POST/GET/PUT/DELETE + fallos 400/401/404 |
| 3. Equipos (CRUD) | crea equipos + fallos: 401, body vacío, sin entrenador, mass assignment, nombre duplicado (409), update vacío, 404 |
| 4. Jugadores (CRUD) | alta/edición + fallos: no entero, 404 |
| 5. Partidos | crea partidos + fallos: local==visitante, equipos inexistentes, fecha/hora mal formateadas, RESTRICT (409) |
| 6. Resultado | primera carga, re-carga (revierte stats), empate + fallos: puntaje negativo/no entero |
| 7. Clasificación | público, valida campos y orden |

> Las columnas anteriores describen la colección **tal como está**. Varias assertions asumen la forma de respuesta previa al refactor y deben revisarse al regenerarla.

Convención de nombres:
- `[OK] METHOD path` — caso feliz, espera 2xx
- `[FAIL 4xx] METHOD path` — caso que debe fallar, espera el status code indicado

---

## IDs dinámicos (variables de colección)

La colección NO asume IDs fijos del seed: cada POST extrae el ID del response (`pm.collectionVariables.set(...)`) y lo reusa. Los nombres de equipo incluyen `{{$timestamp}}` para evitar 409 de duplicado al re-correr.

---

## Si algún test falla

| Síntoma | Diagnóstico |
|---------|-------------|
| `[OK] ...` con 4xx/5xx | La colección asume la API previa (ver aviso arriba) o hay un bug. Comparar con el response real (`curl ...`). |
| `[FAIL 4xx] ...` con 200 | Regresión: el backend dejó de validar algo que antes validaba. |
| 401 generalizado | El token expiró (12h) o el extract del login falló. Re-correr desde el folder `1. Auth`. |
| 500 con "Unknown column" en logs | DB con schema viejo. Drop y recrear (ver Pre-requisitos). |
