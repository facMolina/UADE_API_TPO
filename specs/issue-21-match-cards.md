# Especificacion de Feature: Match Cards Enlazables a Perfiles de Equipos

**Rama de Feature**: spec/issue-21  
**Creado**: 2026-06-19  
**Estado**: Terminada  
**Entrada**: Descripcion del usuario: "El componente MatchCard muestra a los equipos pero no son clickeables. Los usuarios no pueden navegar directamente al perfil de un equipo tras ver un partido; deben buscarlo manualmente. Propuesta de solución: Envolver el interior de TeamBadge en un componente <Link>."

## Escenarios de Usuario y Pruebas *(obligatorio)*

### Historia de Usuario 1 - Navegar a perfil de equipo desde partido (Prioridad: P1)

Como usuario, quiero poder hacer clic en el nombre o logo de un equipo dentro de una tarjeta de partido (MatchCard) para navegar rápidamente a su perfil y ver más detalles sobre el equipo.

**Por que esta prioridad**: Mejora significativamente la experiencia del usuario (UX) al facilitar la navegación intuitiva entre partidos y perfiles de equipos, reduciendo la fricción de tener que buscarlos manualmente.

**Prueba Independiente**: Se puede probar visualizando una tarjeta de partido y verificando que el área del equipo funciona como un enlace (el cursor cambia a pointer) y que al hacer clic redirige a la ruta correcta del perfil del equipo (ej. /equipos/:id).

**Escenarios de Aceptacion**:

1. **Dado** un componente MatchCard renderizado con la información de los equipos, **Cuando** el usuario hace clic sobre el escudo o nombre de un equipo, **Entonces** la aplicación redirige a la página de detalle de dicho equipo.
2. **Dado** un MatchCard, **Cuando** el usuario pasa el mouse sobre un equipo, **Entonces** se debe mostrar un feedback visual (ej. cursor pointer o leve efecto hover) indicando que es interactivo.

### Casos Borde

- ¿Qué pasa cuando la tarjeta de partido no tiene el ID del equipo disponible? El enlace no debe generarse o debe estar deshabilitado para evitar errores 404.
- ¿Cómo maneja el sistema la navegación en dispositivos móviles? El área táctil (tap target) debe ser lo suficientemente grande para permitir hacer tap en el equipo sin accionar accidentalmente otras áreas de la tarjeta de partido.

## Requisitos *(obligatorio)*

### Requisitos Funcionales

- **RF-001**: El componente TeamBadge (o el contenido relevante de equipo en MatchCard) DEBE estar envuelto en un <Link> de React Router que apunte a /equipos/:id.
- **RF-002**: El componente DEBE mantener los estilos actuales pero agregar indicadores de interactividad (cursor pointer en hover).

### Entidades Clave *(incluir si la feature involucra datos)*

- **Equipo**: Representa al equipo en el partido. Atributos clave necesarios para la navegación: id, 
ombre.
- **Partido**: Representa el encuentro. Contiene las referencias a los equipos (local y visitante).

## Criterios de Exito *(obligatorio)*

### Resultados Medibles

- **CE-001**: Reducción de los clics necesarios para navegar de un partido al perfil de un equipo de 3-4 clics (búsqueda manual) a 1 clic.

## Supuestos

- Se asume que el ID del equipo ya está disponible en la información provista al componente MatchCard o TeamBadge.
- Se asume que la ruta /equipos/:id es la correcta y ya está implementada en el enrutamiento de la aplicación.
