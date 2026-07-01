# Especificacion de Feature: Generador automático de fixture
**Rama de Feature**: `spec/issue-30`  
**Creado**: 2026-06-19  
**Estado**: Terminada  
**Entrada**: Descripcion del usuario: "Crear ligas masivas (ej. 50 equipos) requiere generar encuentros uno por uno (1225 combinaciones)."

## Escenarios de Usuario y Pruebas *(obligatorio)*
### Historia de Usuario 1 - Generación Automática de Partidos (Prioridad: P1)
Como administrador de la liga, quiero poder generar automáticamente el fixture completo (todos contra todos) basado en los equipos inscritos, para no tener que cargar cientos de partidos manualmente.

**Por que esta prioridad**: Es la funcionalidad principal solicitada en el issue, ya que reduce drásticamente el trabajo manual en ligas masivas.
**Prueba Independiente**: Se puede probar el generador creando una liga temporal con 4 equipos, y verificando que se inserten en base de datos exactamente los 6 encuentros correspondientes.
**Escenarios de Aceptacion**:
1. **Dado** un torneo con N equipos inscritos y sin encuentros creados, **Cuando** se ejecuta la acción "Generar Fixture", **Entonces** el sistema programa todas las combinaciones posibles de enfrentamientos, creando los registros correspondientes.

### Casos Borde
- ¿Que pasa cuando hay un número impar de equipos en la liga? (Debe quedar un equipo libre por fecha).
- ¿Como maneja el sistema la regeneración si ya se crearon algunos encuentros previamente? (Debería limpiar y recrear, o impedir la acción).

## Requisitos *(obligatorio)*
### Requisitos Funcionales
- **RF-001**: El sistema DEBE implementar un algoritmo (ej. Round-Robin) para emparejar equipos automáticamente.
- **RF-002**: El sistema DEBE permitir la creación en lote de los partidos (bulk insert) para optimizar el rendimiento con ligas grandes.

### Entidades Clave
- **Torneo/Liga**: Contenedor de los equipos.
- **Encuentro**: Entidad que se debe instanciar y asociar a cada par de equipos emparejados.

## Criterios de Exito *(obligatorio)*
### Resultados Medibles
- **CE-001**: Tiempo de creación de partidos por parte del administrador reducido a un solo clic (menos de 5 segundos de espera para la respuesta del servidor).

## Supuestos
- El fixture base se asume "Todos contra todos" a una sola ronda. Modificadores como "ida y vuelta" quedarían fuera del alcance inicial o como flag adicional.
