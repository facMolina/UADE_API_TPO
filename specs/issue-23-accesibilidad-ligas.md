# Especificacion de Feature: Inaccesibilidad de teclado en filas interactivas (Admin Ligas)

**Rama de Feature**: `spec/issue-23`  
**Creado**: 2026-06-19  
**Estado**: Terminada  
**Entrada**: Descripcion del usuario: "Las filas clickeables carecen de `tabIndex={0}`, `role=\"button\"` y `onKeyDown`, impidiendo a usuarios de lectores de pantalla y teclado interactuar con ellas."

## Escenarios de Usuario y Pruebas *(obligatorio)*

### Historia de Usuario 1 - Navegación por teclado en tabla de ligas (Prioridad: P1)

Como usuario que utiliza navegación por teclado o lector de pantalla, quiero poder interactuar con las filas de la tabla de ligas en la vista de administrador para poder acceder al detalle de cada liga sin necesidad de usar un mouse.

**Por que esta prioridad**: La accesibilidad es fundamental para que todos los usuarios puedan operar la plataforma de forma autónoma. Impedir la navegación por teclado bloquea funcionalmente el uso de la pantalla `/admin/ligas` para este segmento de usuarios.

**Prueba Independiente**: Se puede testear navegando únicamente con la tecla `Tab` a través de la pantalla `/admin/ligas` y presionando `Enter` o `Espacio` al tener el foco sobre una fila de la tabla.

**Escenarios de Aceptacion**:

1. **Dado** un usuario navegando en la pantalla `/admin/ligas`, **Cuando** presiona la tecla `Tab`, **Entonces** el foco debe detenerse en las filas de la tabla correspondientes a cada liga.
2. **Dado** que el foco se encuentra sobre una fila de liga, **Cuando** el usuario presiona la tecla `Enter` o `Espacio`, **Entonces** se debe activar la acción de la fila (redirección al detalle o apertura de menú).

### Casos Borde

- ¿Qué pasa si la tabla está vacía? (No debe haber elementos interactivos en la tabla, el foco pasa al siguiente elemento lógico).
- ¿Cómo se comporta el foco visual al navegar por la fila? (Debe existir un estilo `:focus-visible` o similar que indique claramente en qué fila se encuentra el foco).

## Requisitos *(obligatorio)*

### Requisitos Funcionales

- **RF-001**: El sistema DEBE asignar un `tabIndex={0}` a las filas interactivas de la tabla en `/admin/ligas`.
- **RF-002**: El sistema DEBE incluir el atributo `role=\"button\"` en dichas filas para semántica correcta ante lectores de pantalla.
- **RF-003**: El sistema DEBE implementar un manejador `onKeyDown` que capture las teclas `Enter` y `Space` para ejecutar la misma acción que el evento de click.

### Entidades Clave

- **Fila de Liga**: Elemento de la interfaz de usuario en la tabla de `/admin/ligas` que permite seleccionar una liga.

## Criterios de Exito *(obligatorio)*

### Resultados Medibles

- **CE-001**: 100% de las filas de ligas son accesibles mediante la tecla `Tab`.
- **CE-002**: 100% de las filas de ligas ejecutan su acción principal al presionar `Enter` o `Space` cuando tienen foco.

## Supuestos

- Se asume que la acción actual del click sobre la fila (redirección) está bien definida y solo falta acoplarla a los eventos de teclado.
- Se asume que existe soporte base para estilos de foco (`:focus`) que permitirán visualizar la selección de la fila en la UI.
