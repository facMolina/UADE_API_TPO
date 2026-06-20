# Especificacion de Feature: Reversibilidad en carga de resultados

**Rama de Feature**: spec/issue-26  
**Creado**: 2026-06-19  
**Estado**: Borrador  
**Entrada**: Descripcion del usuario: "Una vez cargado un resultado, el partido solo se puede 'Modificar'. No hay forma de revertir el partido a estado 'Pendiente'."

## Escenarios de Usuario y Pruebas *(obligatorio)*

### Historia de Usuario 1 - Revertir partido a estado pendiente (Prioridad: P1)

Como administrador en la pantalla de gestión de partidos (/admin/partidos), quiero poder revertir el estado de un partido que ya tiene un resultado cargado para que vuelva a estar en estado "Pendiente", en caso de que el resultado haya sido cargado por error o el partido deba reiniciarse.

**Por que esta prioridad**: Es de severidad crítica porque actualmente la operación de carga de resultados es irreversible, lo que genera problemas graves de UX y altera los registros si un administrador se equivoca al guardar el resultado de un partido.

**Prueba Independiente**: Se puede testear mediante un botón o acción "Revertir a Pendiente" o "Borrar Resultado" en la interfaz de edición/modificación del partido. Al hacer click, el estado debe actualizarse en el backend y el partido debe reflejarse como "Pendiente" en el listado, sin datos de puntuación asociados.

**Escenarios de Aceptacion**:

1. **Dado** un partido con un resultado ya cargado, **Cuando** el administrador hace click en "Revertir a Pendiente" y confirma la acción, **Entonces** el sistema elimina el resultado registrado, cambia el estado del partido a "Pendiente" y actualiza la vista.
2. **Dado** la vista de /admin/partidos, **Cuando** un partido está "Pendiente", **Entonces** no se debe mostrar la opción de revertir el resultado.

### Casos Borde

- ¿Que pasa cuando se intenta revertir un partido en el cual ya han dependido otras lógicas (ej. clasificación a otra fase o cierre de torneo)? 
- ¿Como maneja el sistema un error de red al intentar revertir el estado del partido en el backend?

## Requisitos *(obligatorio)*

### Requisitos Funcionales

- **RF-001**: El sistema DEBE proporcionar una acción en la UI de /admin/partidos o en el modal de edición para limpiar el resultado de un partido y marcarlo como "Pendiente".
- **RF-002**: El sistema DEBE solicitar confirmación del usuario antes de ejecutar la acción destructiva de revertir el resultado.
- **RF-003**: El sistema DEBE actualizar el backend y la base de datos para borrar las puntuaciones (o dejarlas en null/0 dependiendo de la estructura) y actualizar el estado.

### Entidades Clave *(incluir si la feature involucra datos)*

- **Partido**: Representa el encuentro deportivo. Deberá permitir que su estado vuelva a "Pendiente" y que sus resultados (puntuaciones) queden nulos o vacíos.

## Criterios de Exito *(obligatorio)*

### Resultados Medibles

- **CE-001**: El 100% de los administradores pueden revertir exitosamente un resultado cargado por error sin necesidad de soporte técnico directo.
- **CE-002**: Cero errores de integridad de datos tras la eliminación de un resultado de partido.

## Supuestos

- Se asume que no existen implicaciones irreversibles de negocio asociadas a un partido ya finalizado que impidan su vuelta a "Pendiente" (por ejemplo, pagos o estadísticas cerradas irreversiblemente).
