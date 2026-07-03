# Plan de Pruebas — API Liga de Básquet

Base URL: `http://localhost:3000/api`

Plan de pruebas manual de la API sobre el modelo actual (11 entidades, ligas por temporada/categoría, fixture y playoffs). La verificación automatizada end-to-end vive en la colección Postman/Newman (`postman/`), aunque esa colección está pendiente de actualizar al modelo actual (ver `postman/README.md`).

## Pre-condiciones

1. MySQL corriendo con DB `liga_basquet` creada.
2. `cd server && npm run seed` ejecutado (crea admin + datos demo: temporadas, categorías, estadios, liga vigente con fixture e historial).
3. `cd server && npm run dev` — servidor en `localhost:3000`.
4. Token JWT válido en la variable `{{token}}`.

**Obtener token:**
```
POST /api/auth/login
Body: {"usuario":"admin","password":"adminpassword"}
→ copiar "token"
```

Convención: las rutas de escritura (POST/PUT/DELETE) requieren el header `Authorization: Bearer {{token}}`.

---

## 1. Health Check

| ID | Método | URL | Esperado |
|----|--------|-----|----------|
| H1 | GET | `/api/health` | 200 `{"status":"OK","message":"Backend funcionando correctamente"}` |

---

## 2. Autenticación — `/api/auth`

| ID | Método | Body / Header | Esperado |
|----|--------|---------------|----------|
| A1 | POST `/auth/login` | `{"usuario":"admin","password":"adminpassword"}` | 200 + token JWT |
| A2 | POST `/auth/login` | `{}` | 400 — ambos campos requeridos |
| A3 | POST `/auth/login` | `{"usuario":"admin","password":"mal"}` | 401 — credenciales inválidas |
| A4 | POST `/auth/login` | campo extra `{"usuario":"admin","password":"x","rol":"x"}` | 400 — `.strict()` |
| A5 | GET `/auth/me` | sin header | 401 — autenticación requerida |
| A6 | GET `/auth/me` | header `Bearer {{token}}` | 200 — usuario |
| A7 | GET `/auth/me` | header `Basic xxx` | 401 — formato inválido |
| A8 | GET `/auth/me` | `Bearer token.invalido` | 403 — token inválido |
| A9 | POST `/auth/login` × 21 veces | mismo body | 429 tras 20 intentos (rate limit login) |

---

## 3. Catálogos — Temporadas, Categorías, Estadios

Los tres comparten el mismo CRUD. Ejemplos con Temporadas; replicar para Categorías (`{nombre}`) y Estadios (`{nombre, direccion?}`).

| ID | Método | URL / Body | Esperado |
|----|--------|-----------|----------|
| C1 | GET | `/temporadas` | 200 — array (público) |
| C2 | POST | `/temporadas` `{"nombre":"2C 2026","anio":2026}` | 201 |
| C3 | POST | `/temporadas` `{}` (sin nombre) | 400 |
| C4 | POST | `/temporadas` sin token | 401 |
| C5 | GET | `/temporadas/:id` | 200 / 404 |
| C6 | PUT | `/temporadas/:id` `{"anio":2027}` | 200 |
| C7 | DELETE | `/temporadas/:id` con ligas asociadas | 409 (RESTRICT) |
| C8 | DELETE | `/estadios/:id` con partidos asociados | 409 (RESTRICT) |
| C9 | GET | `/categorias/:id` con id no entero | 400 (validateId) |

---

## 4. Ligas — `/api/ligas`

### CRUD
| ID | Método | URL / Body | Esperado |
|----|--------|-----------|----------|
| L1 | GET | `/ligas` | 200 — array con Temporada y Categoría |
| L2 | GET | `/ligas?idCategoria=1` | 200 — filtrado por categoría |
| L3 | GET | `/ligas/activa` | 200 — liga activa con más equipos / 404 si no hay |
| L4 | GET | `/ligas/:id` | 200 / 404 |
| L5 | POST | `/ligas` `{"nombre":"Liga X","idTemporada":1,"idCategoria":1}` | 201 |
| L6 | POST | `/ligas` combinación (temporada,categoría) ya usada | 409 — liga duplicada |
| L7 | POST | `/ligas` `idTemporada` inexistente | 404 — temporada no encontrada |
| L8 | POST | `/ligas` sin `idCategoria` | 400 |
| L9 | PUT | `/ligas/:id` `{"nombre":"Nuevo"}` | 200 |
| L10 | DELETE | `/ligas/:id` con partidos | 409 (RESTRICT) |

### Participaciones (inscripción de equipos)
| ID | Método | URL / Body | Esperado |
|----|--------|-----------|----------|
| P1 | GET | `/ligas/:id/participaciones` | 200 — equipos inscriptos |
| P2 | POST | `/ligas/:id/participaciones` `{"idEquipo":1}` | 201 |
| P3 | POST | idem con equipo ya inscripto | 409 |
| P4 | POST | inscribir en liga finalizada | 409 |
| P5 | DELETE | `/ligas/:id/participaciones/:idEquipo` sin partidos | 200 |
| P6 | DELETE | idem con partidos en la liga | 409 |

### Plantel
| ID | Método | URL / Body | Esperado |
|----|--------|-----------|----------|
| PL1 | GET | `/ligas/:id/plantel` | 200 — jugadores con equipo |
| PL2 | POST | `/ligas/:id/plantel` `{"idJugador":1,"idEquipo":1,"numero":7}` | 201 |
| PL3 | POST | jugador ya en la liga (otro equipo) | 409 |
| PL4 | POST | equipo no inscripto en la liga | 409 |
| PL5 | PUT | `/ligas/:id/plantel/:idJugador` `{"numero":10}` | 200 |
| PL6 | DELETE | `/ligas/:id/plantel/:idJugador` | 200 |

### Fixture, playoffs y ciclo de vida
| ID | Método | URL / Body | Esperado |
|----|--------|-----------|----------|
| F1 | POST | `/ligas/:id/fixture` `{"fecha":"2026-05-04","hora":"20:00","idEstadio":1}` | 201 — fase de liga generada |
| F2 | POST | `/ligas/:id/fixture` con <2 equipos | 409 |
| F3 | POST | `/ligas/:id/fixture` con resultados ya cargados | 409 |
| F4 | POST | `/ligas/:id/playoffs` `{"fecha":"2026-08-01","hora":"20:00","idEstadio":1}` con fase de liga completa | 201 |
| F5 | POST | `/ligas/:id/playoffs` con fase de liga incompleta | 409 |
| F6 | POST | `/ligas/:id/clonar` `{"nombre":"...","idTemporada":2,"idCategoria":1}` | 201 — copia inscripciones y plantel |
| F7 | POST | `/ligas/:id/finalizar` con partidos pendientes | 409 |
| F8 | POST | `/ligas/:id/finalizar` liga completa | 200 — campeón + `torneos*` actualizados |

---

## 5. Equipos — `/api/equipos`

| ID | Método | URL / Body | Esperado |
|----|--------|-----------|----------|
| E1 | GET | `/equipos` | 200 — array ordenado por nombre |
| E2 | GET | `/equipos/:id` | 200 — con `Participacions`, `partidosJugados`, `partidosPendientes` |
| E3 | POST | `/equipos` `{"nombre":"Los Tigres","entrenador":"Juan"}` | 201 |
| E4 | POST | nombre duplicado | 409 |
| E5 | POST | `{"nombre":"X"}` (sin entrenador) | 400 |
| E6 | PUT | `/equipos/:id` `{"nombre":"Otro"}` | 200 / 409 si nombre en uso |
| E7 | DELETE | `/equipos/:id` con partidos | 409 |
| E8 | DELETE | `/equipos/:id` inscripto en ligas | 409 |

---

## 6. Jugadores — `/api/jugadores`

| ID | Método | URL / Body | Esperado |
|----|--------|-----------|----------|
| J1 | GET | `/jugadores` | 200 — orden alfabético, con `Plantels` y `edad` |
| J2 | GET | `/jugadores?idCategoria=1` | 200 — filtrado |
| J3 | GET | `/jugadores/:id` | 200 — con historial + `estadisticas` (totales/promedios/valoración) |
| J4 | GET | `/jugadores/:id?idTemporada=1` | 200 — estadísticas acotadas a la temporada |
| J5 | POST | `/jugadores` `{"nombre":"L","apellido":"G","posicion":"Base"}` | 201 |
| J6 | POST | `posicion` inválida | 400 (enum) |
| J7 | POST | `altura` fuera de rango (ej. 10) | 400 |
| J8 | PUT | `/jugadores/:id` `{"altura":190}` | 200 |
| J9 | DELETE | `/jugadores/:id` en plantel de alguna liga | 409 |

---

## 7. Partidos — `/api/partidos`

### CRUD y filtros
| ID | Método | URL / Body | Esperado |
|----|--------|-----------|----------|
| M1 | GET | `/partidos` | 200 — ordenado por fecha/hora, con equipos/liga/estadio |
| M2 | GET | `/partidos?estado=pendiente` | 200 — solo sin resultado |
| M3 | GET | `/partidos?estado=jugado&idLiga=1` | 200 — combinables |
| M4 | GET | `/partidos?desde=2026-05-01&hasta=2026-05-31` | 200 — rango de fechas |
| M5 | GET | `/partidos?estado=xxx` | 400 — valor inválido |
| M6 | POST | `/partidos` `{"idLiga":1,"fecha":"2026-05-15","hora":"19:00","idEstadio":1,"idLocal":1,"idVisitante":2}` | 201 |
| M7 | POST | `idLocal == idVisitante` | 400 |
| M8 | POST | equipo no inscripto en la liga | 400 |
| M9 | POST | liga finalizada | 400 |
| M10 | POST | `idEstadio` inexistente | 400 |
| M11 | PUT | `/partidos/:id` (sin resultado) `{"hora":"21:00"}` | 200 |
| M12 | PUT | `/partidos/:id` con resultado cargado | 400 |
| M13 | DELETE | `/partidos/:id` con resultado cargado | 400 |

### Carga y reversión de resultado
| ID | Método | URL / Body | Esperado |
|----|--------|-----------|----------|
| R1 | POST | `/partidos/:id/resultado` `{"puntosLocal":85,"puntosVisitante":72}` | 200 — tabla actualizada |
| R2 | POST | idem con `estadisticas:[{idJugador,puntos,...}]` | 200 — stats individuales guardadas |
| R3 | POST | `estadisticas` de jugador fuera del plantel | 400 |
| R4 | POST | suma de puntos ≠ marcador | 200 + `warnings[]` |
| R5 | POST | re-carga sobre partido ya jugado | 200 — revierte y reaplica, `PJ` no sube |
| R6 | POST | puntaje negativo o no entero | 400 |
| R7 | POST | empate en partido de playoff | 400 |
| R8 | DELETE | `/partidos/:id/resultado` (partido jugado) | 200 — vuelve a pendiente, descuenta tabla y borra stats individuales |
| R9 | DELETE | `/partidos/:id/resultado` (partido pendiente) | 400 — no tiene resultado |
| R10 | DELETE | `/partidos/:id/resultado` (playoff con ronda siguiente ya generada) | 409 — revertir primero la ronda siguiente |

---

## 8. Clasificación y Rankings — `/api/clasificacion`

| ID | Método | URL | Esperado |
|----|--------|-----|----------|
| CL1 | GET | `/clasificacion?idLiga=1` | 200 — `{ liga, tabla }` ordenada por puntosTotales, dif, tantosFavor |
| CL2 | GET | `/clasificacion` (sin idLiga) | 400 — idLiga requerido |
| CL3 | GET | `/clasificacion?idLiga=99999` | 404 — liga no encontrada |
| CL4 | GET | `/clasificacion/rankings?idLiga=1` | 200 — `{ liga, rankings }` (puntos/rebotes/asistencias) |

---

## 9. Seguridad transversal

| ID | Caso | Esperado |
|----|------|----------|
| S1 | Cualquier POST/PUT/DELETE sin token | 401 |
| S2 | `:id` no entero en cualquier ruta con `:id` | 400 (validateId) |
| S3 | Body con campos no declarados | 400 (`.strict()`) |
| S4 | Update con body vacío `{}` | 400 |
| S5 | >300 requests en 15 min desde una IP | 429 (rate limit global) |
