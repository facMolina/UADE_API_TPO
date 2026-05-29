# Design: Ligas por temporada, plantel variable y estadísticas

**Fecha:** 2026-05-27  
**Estado:** Pendiente de implementación

---

## Objetivo

Permitir que el mismo `Equipo` y `Jugador` participen en múltiples ligas/temporadas sin duplicar objetos, con historial de stats por temporada y plantel variable entre temporadas.

---

## Decisiones de diseño

- **Liga = temporada.** Cada temporada es una fila en `Liga` (ej. "Liga Municipal 2024", "Liga Municipal 2025"). No se agrega una entidad `Competicion` separada — YAGNI.
- **Sin duplicación de objetos.** `Equipo` y `Jugador` son entidades permanentes. Lo que varía por temporada vive en tablas intermedias.
- **Stats de equipo → `Participacion`.** Se eliminan de `Equipo` y se mueven a la relación Equipo↔Liga.
- **Plantel → `Plantel`.** Se elimina `idEquipo` de `Jugador`. La pertenencia a un equipo pasa a ser por temporada.
- **Stats de jugador = agregados simples** (`torneosJugados`, `torneosGanados`). Se calculan al finalizar una liga. No hay stats individuales por partido.
- **Cambios entre temporadas permitidos:** solo modificación de plantel. Renombrar equipos/jugadores u otros datos es BONUS/NTH.

---

## Schema — cambios respecto al actual

### Liga *(modificado)*
| Campo | Cambio |
|-------|--------|
| idLiga, nombre, temporada, descripcion | sin cambio |
| `estado` | **nuevo** — `'activa' \| 'finalizada'` |

### Equipo *(modificado)*
| Campo | Cambio |
|-------|--------|
| idEquipo, nombre, entrenador | sin cambio |
| `idLiga` | **eliminado** |
| partidosGanados, partidosEmpatados, partidosPerdidos, puntosFavor, puntosEnContra, partidosJugados, puntosTotales, diferenciaPuntos | **movidos a `Participacion`** |

### Participacion *(nueva)*
| Campo | Detalle |
|-------|---------|
| `idLiga` | FK Liga — parte de PK compuesta |
| `idEquipo` | FK Equipo — parte de PK compuesta |
| partidosGanados | INT default 0 |
| partidosEmpatados | INT default 0 |
| partidosPerdidos | INT default 0 |
| puntosFavor | INT default 0 |
| puntosEnContra | INT default 0 |
| partidosJugados | INT default 0 |
| puntosTotales | INT default 0 |
| diferenciaPuntos | INT default 0 |

### Jugador *(modificado)*
| Campo | Cambio |
|-------|--------|
| idJugador, nombre, apellido, categoria | sin cambio |
| `idEquipo` | **eliminado** — pasa a Plantel |
| `torneosJugados` | **nuevo** — INT default 0 |
| `torneosGanados` | **nuevo** — INT default 0 |

### Plantel *(nueva)*
| Campo | Detalle |
|-------|---------|
| `idLiga` | FK Liga — parte de PK compuesta |
| `idEquipo` | FK Equipo — parte de PK compuesta |
| `idJugador` | FK Jugador — parte de PK compuesta |

### Partido *(modificado)*
| Campo | Cambio |
|-------|--------|
| idPartido, idLocal, idVisitante, fecha, hora, lugar, puntosLocal, puntosVisitante | sin cambio |
| `idLiga` | **nuevo** — FK Liga, ON DELETE RESTRICT |

### Usuario *(sin cambio)*

---

## Relaciones

```
Liga    N:M  Equipo    via Participacion   (stats de equipo por temporada)
Liga    N:M  Jugador   via Plantel         (plantel variable, + idEquipo)
Liga    1:N  Partido   idLiga en Partido   (ON DELETE RESTRICT)
Equipo  1:N  Partido   idLocal/idVisitante (sin cambio)
```

---

## Flujo: nueva temporada desde una existente

`POST /api/ligas/:id/clonar`

1. Crea nueva fila en `Liga` (nombre, temporada, estado='activa')
2. Copia todas las filas de `Participacion` de la liga origen → nueva liga (stats en 0)
3. Copia todas las filas de `Plantel` de la liga origen → nueva liga (mismo plantel inicial)
4. Devuelve la nueva liga con su id
5. Admin modifica plantel de la nueva liga sin afectar el histórico de la anterior

---

## Flujo: finalizar liga

`POST /api/ligas/:id/finalizar`

1. Marca `liga.estado = 'finalizada'`
2. Determina el equipo ganador: el de mayor `puntosTotales` en `Participacion` para esa liga (tie-break: `diferenciaPuntos`, luego `puntosFavor`)
3. Incrementa `torneosJugados` en todos los jugadores del `Plantel` de esa liga
4. Incrementa `torneosGanados` en los jugadores del equipo ganador

---

## Impacto en endpoints existentes

| Endpoint | Cambio |
|----------|--------|
| `GET /api/clasificacion` | Ahora requiere `?idLiga=X` — lee de `Participacion` en vez de `Equipo` |
| `POST /api/partidos/:id/resultado` | Actualiza stats en `Participacion` (filtrando por idLiga del partido) en vez de en `Equipo` |
| `GET /api/equipos/:id` | Puede incluir historial de `Participacion` con las ligas en que jugó |
| `GET /api/jugadores/:id` | Puede incluir historial de `Plantel` (en qué equipos/ligas jugó) |
| `POST /api/ligas` | Sin cambio funcional; `estado` default 'activa' |
| `GET/PUT/DELETE /api/equipos` | Eliminar `idLiga` del body; stats ya no viven aquí |
| `GET/POST/DELETE /api/jugadores` | Eliminar `idEquipo` del body |

### Endpoints nuevos

| Endpoint | Descripción |
|----------|-------------|
| `POST /api/ligas/:id/clonar` | Clona liga a nueva temporada |
| `POST /api/ligas/:id/finalizar` | Finaliza liga y calcula stats de jugador |
| `GET /api/ligas/:id/participaciones` | Equipos inscritos con sus stats en esa liga |
| `POST /api/ligas/:id/participaciones` | Inscribir un equipo en una liga |
| `DELETE /api/ligas/:id/participaciones/:idEquipo` | Desinscribir equipo |
| `GET /api/ligas/:id/plantel` | Plantel completo de la liga |
| `POST /api/ligas/:id/plantel` | Agregar jugador al plantel (body: idEquipo, idJugador) |
| `DELETE /api/ligas/:id/plantel/:idJugador` | Quitar jugador del plantel |

---

## Lo que NO cambia

- Lógica de `SELECT ... FOR UPDATE` en carga de resultado
- Motor de clasificación (ORDER BY puntosTotales DESC, diferenciaPuntos DESC, puntosFavor DESC) — solo cambia la tabla fuente
- Auth y rate limiting
- Validaciones Zod `.strict()`
- ON DELETE RESTRICT entre Equipo y Partido
