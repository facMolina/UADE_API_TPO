# Especificacion de Feature: Reemplazar Select por Combobox en Planteles

**Rama de Feature**: `spec/issue-22`  
**Creado**: 2026-06-19  
**Estado**: Terminada  
**Entrada**: Descripcion del usuario: "Asignar jugadores requiere buscar en un `<Select>` nativo que muestra todos los jugadores de la base de datos sin capacidad de búsqueda por texto. Impacto: Insostenible a medida que crece el padrón de jugadores."

## Escenarios de Usuario y Pruebas *(obligatorio)*

### Historia de Usuario 1 - Buscar y Asignar Jugador por Nombre (Prioridad: P0)

Como administrador, quiero buscar un jugador por su nombre o apellido usando un campo de texto para poder asignarlo rápidamente a un plantel sin tener que hacer scroll por toda la lista.

**Por que esta prioridad**: Es una mejora UX crítica (P0) que resuelve el problema de usabilidad insostenible al manejar un padrón de jugadores grande.

**Prueba Independiente**: Se puede testear renderizando de forma aislada el componente `Combobox` con un listado mock de jugadores y verificando que el input de búsqueda filtra las opciones correctamente.

**Escenarios de Aceptacion**:

1. **Dado** que estoy en la pestaña de "Plantel" de la pantalla de administración de Ligas, **Cuando** escribo el nombre de un jugador en el Combobox, **Entonces** la lista de opciones se filtra mostrando solo los jugadores que coincidan.
2. **Dado** que veo al jugador deseado en los resultados, **Cuando** lo selecciono, **Entonces** se establece como el jugador a agregar.

### Casos Borde

- ¿Que pasa cuando la búsqueda no coincide con ningún jugador? Debería mostrar un mensaje de "No se encontraron jugadores".
- ¿Como maneja el sistema la búsqueda si se introducen mayúsculas o acentos? (Debería ser case-insensitive y tolerante a acentos si es posible).
- ¿Que pasa si la lista de jugadores cargados en memoria es excesivamente grande? (Podría requerir virtualización a futuro, pero inicialmente se asume factible).

## Requisitos *(obligatorio)*

### Requisitos Funcionales

- **RF-001**: El sistema DEBE reemplazar el componente `Select` nativo por un componente `Combobox` en la asignación de jugadores en `LigaDetalle` (`/admin/ligas/:id` - Tab Plantel).
- **RF-002**: El componente `Combobox` DEBE permitir ingresar texto libre para filtrar la lista de opciones disponibles.
- **RF-003**: El filtrado DEBE ser insensible a mayúsculas y minúsculas.

### Entidades Clave

- **Jugador**: Entidad que provee los datos (nombre, apellido, ID) para mostrar en la lista desplegable.

## Criterios de Exito *(obligatorio)*

### Resultados Medibles

- **CE-001**: Tiempo necesario para encontrar un jugador específico en un padrón de 100+ jugadores se reduce a menos de 5 segundos.
- **CE-002**: Uso exitoso y sin errores del nuevo `Combobox` para asignar al menos 1 jugador.

## Supuestos

- Se asume que la lista de jugadores a mostrar ya se encuentra cargada en el cliente por completo (como sucedía con el Select original) y el filtrado se realizará en el lado del cliente.
