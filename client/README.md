# Frontend — Liga de Básquet

SPA en **React 19 + Vite + Tailwind CSS 4** que consume la API REST del backend (`../server`). Ofrece una zona pública de consulta y un panel de administración protegido por login.

---

## Stack

| Área | Tecnología |
|------|-----------|
| Librería UI | React 19 |
| Bundler / dev server | Vite 5 |
| Ruteo | react-router-dom 6 |
| Estilos | Tailwind CSS 4 (`@tailwindcss/postcss`) |
| Componentes | shadcn/ui (Radix UI + Tailwind), configurados en `components.json` |
| Íconos | lucide-react |
| Notificaciones | sonner (toasts) |

Alias de importación: `@` → `src/` (definido en `vite.config.js` y `jsconfig.json`).

---

## Inicio rápido

```bash
cd client
npm install
npm run dev        # http://localhost:5173
```

Requiere el **backend corriendo** (por defecto en `http://localhost:3000`). Ver la puesta en marcha del backend en el [README raíz](../README.md).

### Scripts

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Dev server con HMR (puerto 5173, `host: true`) |
| `npm run build` | Build de producción en `dist/` |
| `npm run preview` | Sirve el build de `dist/` localmente |

---

## Configuración

La URL base de la API se toma de `VITE_API_URL` y, si no está definida, usa `http://localhost:3000/api`.

```bash
cp .env.example .env    # editar VITE_API_URL si el backend no está en localhost:3000
```

> **Windows:** `cp` es sintaxis Unix; en PowerShell usar `Copy-Item .env.example .env` (o `copy` en cmd), o correr el comando desde Git Bash / WSL.

Las variables deben tener el prefijo `VITE_` para que Vite las exponga al cliente.

---

## Estructura

```
src/
├── main.jsx              # Punto de entrada (monta <App/> con BrowserRouter)
├── App.jsx              # Definición de rutas (público + /admin)
├── index.css           # Estilos base de Tailwind + tema
├── pages/              # Páginas públicas
│   └── admin/          # Páginas del panel de administración
├── components/
│   ├── admin/          # AdminLayout, RequireAuth, OnboardingCard
│   └── ui/             # Librería de componentes shadcn/ui
├── lib/
│   ├── api.js          # Cliente HTTP (fetch + manejo de errores + token)
│   ├── auth.jsx        # AuthProvider / useAuth (sesión JWT)
│   ├── stats.js        # Helpers de estadísticas
│   └── utils.js        # Utilidades varias (cn, useDocumentTitle…)
└── hooks/              # Hooks reutilizables (use-mobile…)
```

---

## Rutas

### Público (layout con Navbar + Footer)

| Ruta | Página | Descripción |
|------|--------|-------------|
| `/` | Home | Landing con liga vigente y próximos partidos |
| `/clasificacion` | Clasificación | Tabla de posiciones de una liga |
| `/partidos` | Partidos | Calendario, con filtros por estado/liga |
| `/partidos/:id` | PartidoDetalle | Detalle del partido y estadísticas |
| `/equipos` | Equipos | Listado de equipos |
| `/equipos/:id` | EquipoDetalle | Plantel, partidos jugados y pendientes |
| `/jugadores` | Jugadores | Listado con buscador |
| `/jugadores/:id` | JugadorDetalle | Historial y estadísticas del jugador |

### Autenticación

| Ruta | Página |
|------|--------|
| `/login` | Login (formulario admin) |

### Admin (`/admin`, protegido por `RequireAuth`, layout con sidebar)

| Ruta | Página |
|------|--------|
| `/admin` | Dashboard |
| `/admin/ligas` · `/admin/ligas/:id` | Ligas y detalle (inscripciones, plantel, fixture, playoffs, finalizar/clonar) |
| `/admin/temporadas` | Temporadas |
| `/admin/categorias` | Categorías |
| `/admin/estadios` | Estadios |
| `/admin/equipos` | Equipos |
| `/admin/jugadores` | Jugadores |
| `/admin/partidos` | Partidos (crear, cargar/revertir resultado, filtros, paginado) |

---

## Capa de API y sesión

- **`lib/api.js`** centraliza todas las llamadas HTTP. Expone funciones tipadas por recurso (`getLigas`, `createPartido`, `cargarResultado`, etc.), construye las requests contra `VITE_API_URL`, adjunta el header `Authorization: Bearer <token>` en las rutas protegidas y traduce los errores HTTP a una clase `ApiError` (`{ message, status, data }`). Si el backend responde 401/403 en una ruta protegida, emite el evento `auth:expired`.
- **`lib/auth.jsx`** expone `<AuthProvider>` y el hook `useAuth()` (`{ auth, isAuthenticated, login, logout }`). La sesión (token + usuario) se persiste en `localStorage` bajo la clave `liga_admin_auth` y se limpia automáticamente al recibir `auth:expired`.

> **Trade-off de seguridad**: el JWT se guarda en `localStorage`, lo que lo expone a XSS. Alternativas más seguras (cookies `httpOnly` + refresh) requieren cambios en el backend. Para este TPO el riesgo se asume; revisar antes de un despliegue productivo real.

---

## Build de producción

```bash
npm run build      # genera dist/
npm run preview    # verifica el build localmente
```

El `dist/` resultante es estático y puede servirse desde cualquier hosting de archivos o detrás del backend. Recordá setear `VITE_API_URL` apuntando a la API productiva **antes** del build (Vite inyecta las variables en tiempo de compilación).
