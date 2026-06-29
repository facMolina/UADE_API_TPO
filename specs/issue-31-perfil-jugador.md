# Especificacion de Feature: Detalles individuales de jugador

**Rama de Feature**: `spec/issue-31`  
**Creado**: 2026-06-19  
**Estado**: Terminada  
**Entrada**: Descripcion del usuario: "No hay un directorio de jugadores público ni perfil para ver el rendimiento individual (puntos históricos, promedio). Incluye sección de jugadores con filtros de estadísticas, tabla de máximos anotadores y equipos inscriptos."

## Escenarios de Usuario y Pruebas *(obligatorio)*

### Historia de Usuario 1 - Directorio público de jugadores (Prioridad: P2)

Como usuario de la plataforma (jugador, hincha o administrador), quiero acceder a un directorio público de jugadores para buscar a un jugador específico y ver estadísticas agregadas (como los jugadores con más partidos jugados o más puntos).

**Por que esta prioridad**: Permite a la comunidad interactuar y reconocer a los jugadores de la liga. Fomenta el interés y es esencial para dar visibilidad al rendimiento individual.

**Prueba Independiente**: Se puede testear navegando a la nueva ruta pública `/jugadores`, aplicando diferentes filtros (equipo, temporada, categoría) y verificando que la lista resultante se actualiza de acuerdo a los criterios seleccionados.

**Escenarios de Aceptacion**:

1. **Dado** que me encuentro en la plataforma pública, **Cuando** navego a la sección "Directorio de Jugadores", **Entonces** veo una lista de jugadores con información básica y filtros disponibles.
2. **Dado** que estoy en el directorio, **Cuando** selecciono el filtro "Más Puntos", **Entonces** la lista se ordena por la suma histórica de puntos anotados por cada jugador en orden descendente.
3. **Dado** que estoy en el directorio, **Cuando** selecciono una temporada específica, **Entonces** la tabla de posiciones muestra únicamente las estadísticas de esa temporada.

### Historia de Usuario 2 - Perfil de Jugador y Estadísticas (Prioridad: P3)

Como usuario de la plataforma, quiero hacer clic en un jugador del directorio y ver su perfil público detallado, incluyendo equipos donde está inscripto y estadísticas personales.

**Por que esta prioridad**: Enriquece la experiencia de usuario proveyendo datos históricos e interés sobre la trayectoria individual en la liga. 

**Prueba Independiente**: Se puede testear ingresando a `/jugadores/:id`, y comprobando que los datos mostrados coincidan con los registros en la base de datos para ese jugador (puntos históricos, promedio, equipos inscriptos).

**Escenarios de Aceptacion**:

1. **Dado** que estoy viendo la lista de jugadores, **Cuando** hago clic sobre un jugador específico, **Entonces** navego a su perfil público.
2. **Dado** que estoy en el perfil del jugador, **Entonces** veo sus datos personales (nombre, foto si aplica), un listado de equipos donde está inscripto y sus estadísticas (partidos jugados, puntos totales, promedios).

### Casos Borde

- ¿Que pasa cuando un jugador recién creado no tiene historial de partidos jugados? El perfil y el directorio mostrarán estadísticas en 0, pero aún será visible con los equipos inscriptos.
- ¿Como maneja el sistema jugadores con el mismo nombre y apellido? El directorio se basará en el ID único o mostrará información contextual de equipo para diferenciarlos.
- ¿Qué pasa si el jugador fue deshabilitado o eliminado lógicamente? No debe figurar en el directorio público, salvo que se haya establecido una regla de preservación histórica de estadísticas.

## Requisitos *(obligatorio)*

### Requisitos Funcionales

- **RF-001**: El sistema DEBE proveer un endpoint público para listar jugadores con soporte de paginación y ordenamiento/filtro.
- **RF-002**: El sistema DEBE calcular dinámicamente o mantener sincronizadas estadísticas consolidadas por jugador (puntos históricos, promedios, cantidad de partidos).
- **RF-003**: El sistema DEBE exponer un endpoint para consultar el perfil individual de un jugador dado su identificador único.
- **RF-004**: El sistema DEBE permitir consultar los equipos a los cuales el jugador está inscripto.

### Entidades Clave *(incluir si la feature involucra datos)*

- **Jugador**: Representa el perfil individual, contiene datos personales básicos.
- **Estadística de Jugador (Vista/Proyección)**: Representación de estadísticas acumuladas vinculadas al jugador (puntos totales, partidos jugados, etc.) que se calcula a partir de las planillas de partido.
- **Inscripción de Jugador**: Asociación que relaciona a un Jugador con uno o más Equipos.

## Criterios de Exito *(obligatorio)*

### Resultados Medibles

- **CE-001**: Un usuario puede encontrar a un jugador por su nombre o estadísticas en menos de 3 clics o interacciones.
- **CE-002**: El tiempo de carga del directorio de jugadores, incluso calculando la tabla de máximos anotadores, debe ser inferior a 1.5 segundos en la carga inicial.
- **CE-003**: Todas las vistas de perfil de jugador muestran consistentemente los datos correctos al compararlos con los de los reportes por equipo.

## Supuestos

- Se asume que las estadísticas (partidos y puntos) ya están siendo recolectadas en el modelo de partidos de la base de datos y solo requieren ser consultadas o agregadas.
- Los jugadores inscriptos y registrados en el sistema consienten la visualización pública de estas estadísticas básicas en la plataforma.
