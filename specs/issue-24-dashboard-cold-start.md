# Especificacion de Feature: Dashboard administrativo "cold-start"

**Rama de Feature**: `spec/issue-24`  
**Creado**: 2026-06-19  
**Estado**: Terminada  
**Entrada**: Descripcion del usuario: "Un admin nuevo que inicia sesión se encuentra con un dashboard vacío y ninguna indicación de qué debe hacer primero. Reemplazar los gráficos vacíos con una card de onboarding."

## Escenarios de Usuario y Pruebas *(obligatorio)*

### Historia de Usuario 1 - Onboarding Inicial de Administrador (Prioridad: P1)

Como administrador nuevo, quiero ver una guía de inicio en mi dashboard vacío para saber cuáles son los primeros pasos a realizar (por ejemplo, crear una liga o registrar equipos).

**Por que esta prioridad**: Es fundamental para la experiencia de usuario (UX) que un administrador que ingresa por primera vez no se encuentre frente a un dashboard vacío o gráficos sin datos sin llamadas a la acción claras. Esto evita confusión o abandono.

**Prueba Independiente**: Se puede testear de forma independiente iniciando sesión con una cuenta de administrador recién creada que no tenga ninguna liga ni equipos asociados, y verificando la renderización de la tarjeta de onboarding.

**Escenarios de Aceptacion**:

1. **Dado** un administrador nuevo sin datos registrados, **Cuando** ingresa al dashboard principal, **Entonces** observa una tarjeta de onboarding en lugar de gráficos vacíos invitándolo a "Crea tu primera liga" o "Registra los equipos".
2. **Dado** un administrador con al menos una liga o equipo creados, **Cuando** ingresa al dashboard principal, **Entonces** observa los gráficos y estadísticas correspondientes a sus datos.

### Casos Borde

- ¿Qué pasa si el administrador tiene entidades creadas pero están todas eliminadas o inactivas? ¿Debería ver el dashboard normal o la tarjeta de onboarding?
- ¿Qué ocurre si ocurre un error temporal al intentar cargar los datos del dashboard y parece que el administrador no tiene datos, por error de red?

## Requisitos *(obligatorio)*

### Requisitos Funcionales

- **RF-001**: El sistema DEBE identificar de forma proactiva si un administrador no tiene información ingresada (cold-start) en el momento de renderizar el dashboard.
- **RF-002**: El sistema DEBE renderizar una tarjeta o componente de onboarding con botones de acción (CTAs) para la creación de la primera liga o equipo cuando se detecte un cold-start.
- **RF-003**: El sistema NO DEBE mostrar gráficos en blanco o con errores de estado "sin datos" cuando detecta que el usuario está en estado de onboarding/cold-start.

### Entidades Clave *(incluir si la feature involucra datos)*

- **Administrador**: Representa al usuario autenticado, del cual se verifica si posee ligas o equipos.
- **Liga / Equipo**: Entidades base del sistema cuya existencia o ausencia determina el estado del dashboard.

## Criterios de Exito *(obligatorio)*

### Resultados Medibles

- **CE-001**: Reducción del tiempo promedio que le toma a un administrador nuevo crear su primera liga/equipo.
- **CE-002**: Que al menos un 80% de los usuarios nuevos interactúe con los botones de la tarjeta de onboarding.

## Supuestos

- Se asume que el backend o estado global del frontend proveerá la información para determinar eficientemente si un administrador tiene o no entidades creadas.
- Los botones de acción de la tarjeta de onboarding redirigirán correctamente a los formularios o modales existentes de creación de ligas y equipos.
