# Especificacion de Feature: Edición de resultados inline (tabla masiva)
**Rama de Feature**: spec/issue-29  
**Creado**: 2026-06-19
**Estado**: Terminada  
**Entrada**: Descripcion del usuario: "Cargar una jornada de 20 partidos requiere más de 80 clics abriendo un modal por cada encuentro. Se necesita edición tipo 'spreadsheet' (Excel) directamente en la tabla, con navegación por teclado (Tab/Enter)."

## Escenarios de Usuario y Pruebas *(obligatorio)*
### Historia de Usuario 1 - Edición rápida de resultados (Prioridad: P3)
Como administrador de partidos, quiero poder editar los resultados directamente en las filas de la tabla y navegar entre los campos usando el teclado, para poder cargar múltiples resultados de una jornada de forma rápida y sin abrir modales.
**Por que esta prioridad**: Mejora drásticamente la eficiencia en la carga de datos masivos (ej. 20 partidos de una jornada), reduciendo la cantidad de clics.
**Prueba Independiente**: Se debe poder interactuar con los campos de "Resultado" directamente en la vista de lista de partidos. Al presionar "Tab" o "Enter", el foco debe cambiar al siguiente campo editable.
**Escenarios de Aceptacion**:
1. **Dado** que estoy en la pantalla de "Admin Partidos" viendo la tabla de partidos, **Cuando** hago clic en el campo de resultado de un equipo, **Entonces** el campo se vuelve editable.
2. **Dado** que estoy editando un resultado, **Cuando** presiono la tecla "Tab", **Entonces** el foco pasa al siguiente campo editable.
3. **Dado** que modifiqué un resultado en la tabla, **Cuando** presiono "Enter", **Entonces** el resultado se guarda.

### Casos Borde
- Ingreso de valores inválidos en los campos de resultado.
- Pérdida de conexión mientras se editan resultados.

## Requisitos *(obligatorio)*
### Requisitos Funcionales
- **RF-001**: El sistema DEBE permitir la edición de resultados directamente en las celdas de la tabla sin modales.
- **RF-002**: El sistema DEBE soportar navegación por teclado ("Tab" y "Enter").

### Entidades Clave
- **Partido**: Entidad cuyos resultados serán editados.

## Criterios de Exito *(obligatorio)*
### Resultados Medibles
- **CE-001**: Reducción del número de clics requeridos para cargar resultados.

## Supuestos
- La tabla actual soporta ser adaptada a inputs en línea sin problemas de rendimiento.
