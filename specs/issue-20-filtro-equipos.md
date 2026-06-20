# Especificacion de Feature: Filtro por equipo en la gestión de partidos
**Rama de Feature**: `spec/issue-20`  
**Creado**: 2026-06-19  
**Estado**: Borrador  
**Entrada**: Descripcion del usuario: "Solo se puede filtrar por Liga o Estado, haciendo imposible localizar rápidamente el partido de un equipo específico en una tabla con cientos de registros. Se requiere un input de texto que filtre instantáneamente la tabla por el nombre del equipo local o visitante."

## Escenarios de Usuario y Pruebas *(obligatorio)*
### Historia de Usuario 1 - Búsqueda rápida de partido por equipo (Prioridad: P0)
Como administrador, quiero poder filtrar la lista de partidos escribiendo el nombre de un equipo (local o visitante) para encontrar rápidamente los partidos específicos de ese equipo entre cientos de registros.
**Por que esta prioridad**: Alivia un dolor directo e importante (alta severidad) de los administradores que tienen que buscar manualmente. Es un "quick win" de UX.
**Prueba Independiente**: Se probará ingresando parte del nombre de un equipo existente y verificando que la tabla se actualice mostrando solo los partidos donde ese equipo sea local o visitante.
**Escenarios de Aceptacion**:
1. **Dado** que estoy en la pantalla de gestión de partidos (`/admin/partidos`), **Cuando** escribo el nombre de un equipo en el nuevo input de búsqueda, **Entonces** la tabla de partidos se actualiza instantáneamente para mostrar solo los partidos donde el equipo buscado es local o visitante.

### Casos Borde
- Búsqueda con sensibilidad a mayúsculas/minúsculas (debería ignorarlas).
- Búsqueda con espacios en blanco al inicio o al final.
- Búsqueda de un equipo que no tiene partidos (debería mostrar un estado vacío informativo).

## Requisitos *(obligatorio)*
### Requisitos Funcionales
- **RF-001**: El sistema DEBE proveer un campo de entrada de texto (input) en la vista `/admin/partidos`.
- **RF-002**: El sistema DEBE filtrar la tabla de partidos, comparando el texto ingresado con los nombres de los equipos locales y visitantes de forma insensible a mayúsculas/minúsculas.

### Entidades Clave
- **Partido**: Entidad principal en la tabla que contiene las referencias al equipo local y equipo visitante.

## Criterios de Exito *(obligatorio)*
### Resultados Medibles
- **CE-001**: El tiempo para que un administrador localice un partido específico por equipo se reduce al poder realizar la búsqueda directamente.
- **CE-002**: El filtro actúa correctamente sobre el nombre de ambos equipos (local o visitante).

## Supuestos
- Los datos de los partidos mostrados en la tabla ya contienen el nombre de los equipos (no solo sus IDs) para permitir el filtrado.
