# Especificacion de Feature: Estandarización de Campo "Categoría" de Jugador
**Rama de Feature**: `spec/issue-28`  
**Creado**: 2026-06-19  
**Estado**: Borrador  
**Entrada**: Descripcion del usuario: "El campo Categoría es un texto libre (<Input>), lo que genera errores tipográficos ("U15", "u-15", "Mayores "). Se requiere estandarizar el ingreso de datos para evitar fragmentación."

## Escenarios de Usuario y Pruebas *(obligatorio)*
### Historia de Usuario 1 - Evitar Fragmentación de Datos (Prioridad: P1)
El administrador al crear o editar un jugador, necesita seleccionar la categoría desde una lista controlada (Select o Dropdown) en lugar de ingresar texto libre, para asegurar que todos los registros utilicen la misma nomenclatura.

**Por que esta prioridad**: Soluciona el problema crítico de fragmentación de datos y errores tipográficos ("U15", "u-15", "Mayores ") al forzar un conjunto de valores válidos.
**Prueba Independiente**: Verificar que en el modal/formulario de Jugadores, el campo "Categoría" es un componente Select y no permite la entrada de texto libre no estandarizado.

**Escenarios de Aceptacion**:
1. **Dado** el formulario de creación/edición de jugador, **Cuando** el usuario interactúa con el campo "Categoría", **Entonces** se despliega una lista de opciones predefinidas.
2. **Dado** el formulario de jugador, **Cuando** se intenta enviar un valor que no pertenece a la lista controlada, **Entonces** el sistema no permite avanzar y muestra un error de validación.

### Casos Borde
- **Migración de datos históricos:** Los jugadores actuales que ya tienen texto libre (ej. "u-15", " U15") deberán mapearse a los valores correctos de la lista estandarizada o generar inconsistencias en los reportes hasta que se actualicen.
- **Nueva categoría requerida:** Si el sistema usa un `Enum` fijo, un cambio en la estructura de la liga requerirá modificar el código. Si es dinámica (ABM), el usuario puede resolverlo. *Falta decisión de diseño pendiente.*

## Requisitos *(obligatorio)*
### Requisitos Funcionales
- **RF-001**: El sistema DEBE restringir la selección de categoría a un conjunto de valores válidos.
- **RF-002**: El sistema DEBE definir y documentar si "Categoría" es un catálogo fijo en código (`Enum`) o una entidad gestionada por el administrador en base de datos.
- **RF-003**: El sistema DEBE aplicar validación estricta de formato si se habilita la creación dinámica de categorías por el admin (relacionado con Issue #37).

### Entidades Clave
- **Jugador**: Entidad principal cuyo atributo `categoria` dejará de ser texto libre.
- **Categoria**: Nueva entidad (o Enum) que representa las clasificaciones válidas en el sistema (ej. Juvenil, Senior, U15, U17, etc.).

## Criterios de Exito *(obligatorio)*
### Resultados Medibles
- **CE-001**: 100% de los nuevos jugadores o actualizaciones de jugadores existentes guardan una categoría estandarizada.
- **CE-002**: Eliminación total (0%) de errores tipográficos ("u-15") en el campo de categoría a partir de la implementación de esta feature.

## Supuestos
- Se debe resolver la decisión de diseño pendiente: ¿Enum fijo vs. Admin puede crear categorías? (Fusiona los requerimientos de #36 y #33).
- Existen entidades en la base de datos con información ya fragmentada que requerirán un script de migración y limpieza de datos posterior.
