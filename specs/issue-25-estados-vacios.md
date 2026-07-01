# Especificacion de Feature: Callejones sin salida en búsquedas y estados vacíos

**Rama de Feature**: `spec/issue-25`  
**Creado**: 2026-06-19  
**Estado**: Terminada  
**Entrada**: Descripcion del usuario: "Al buscar y no obtener resultados, se muestra un estado vacío genérico sin un botón para 'Limpiar búsqueda', obligando a borrar manualmente el input."

## Escenarios de Usuario y Pruebas *(obligatorio)*

### Historia de Usuario 1 - Limpiar búsqueda sin resultados (Prioridad: P2)

Como administrador, cuando realizo una búsqueda de Equipos o Jugadores que no arroja ningún resultado, quiero ver un botón claro de "Limpiar búsqueda" para poder resetear los filtros rápidamente sin tener que borrar el texto manualmente.

**Por que esta prioridad**: Reduce la fricción cognitiva y la cantidad de clics/tecleos necesarios para volver a un estado útil, mejorando la experiencia de usuario.

**Prueba Independiente**: Puede probarse introduciendo una cadena de texto sin coincidencias en los buscadores de administración y verificando que el botón de limpieza aparezca, sea clickeable y restaure el estado original de la tabla y del input.

**Escenarios de Aceptacion**:

1. **Dado** que estoy en la pantalla de administración de Equipos o Jugadores con una búsqueda activa que no arroja resultados, **Cuando** visualizo el estado vacío, **Entonces** debo ver un botón visible para "Limpiar búsqueda".
2. **Dado** que veo el botón de "Limpiar búsqueda" en el estado vacío, **Cuando** hago clic en él, **Entonces** el input de búsqueda se debe vaciar y la tabla debe volver a mostrar todos los registros.

### Casos Borde

- ¿Que pasa cuando la búsqueda se realiza combinada con otros filtros activos? El botón de "Limpiar búsqueda" debe ser capaz de resetear todos los filtros relevantes de la vista de búsqueda.
- ¿Como maneja el sistema la carga visual mientras se están restaurando los resultados originales?

## Requisitos *(obligatorio)*

### Requisitos Funcionales

- **RF-001**: El sistema DEBE mostrar un botón interactivo de "Limpiar búsqueda" dentro del componente de estado vacío, exclusivamente cuando este estado se alcanzó debido a un filtro de búsqueda.
- **RF-002**: El sistema DEBE borrar el contenido actual del input de búsqueda al accionar dicho botón.
- **RF-003**: El sistema DEBE desencadenar una nueva petición o restaurar el estado local para volver a listar las entidades sin filtro.

### Entidades Clave

- **Componente Estado Vacío**: Interfaz que indica la ausencia de resultados, extendida ahora para soportar una acción (callback) de limpieza opcional.

## Criterios de Exito *(obligatorio)*

### Resultados Medibles

- **CE-001**: Reducción de las interacciones manuales necesarias para limpiar una búsqueda fallida a 1 clic.

## Supuestos

- Se asume que el panel de administración comparte un mismo patrón o componente reutilizable para los estados vacíos.
