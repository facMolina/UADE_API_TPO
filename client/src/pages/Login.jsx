import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { CircleDot, AlertCircle, ArrowLeft, Loader2 } from 'lucide-react'
import { useAuth } from '@/lib/auth'
import { useDocumentTitle } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function Login() {
  useDocumentTitle('Acceso administrador')
  const { isAuthenticated, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/admin'

  const [usuario, setUsuario] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  if (isAuthenticated) {
    return <Navigate to={from} replace />
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!usuario.trim() || !password) {
      setError('Completá usuario y contraseña.')
      return
    }
    setError(null)
    setLoading(true)
    try {
      await login(usuario.trim(), password)
      navigate(from, { replace: true })
    } catch (err) {
      setError(err.status === 401 ? 'Credenciales inválidas. Verificá usuario y contraseña.' : err.message)
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background grid lg:grid-cols-2">
      {/* Panel de marca */}
      <div className="relative hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-[#170b07] via-background to-background border-r overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-primary/10 blur-3xl"
        />
        <div className="flex items-center gap-3 relative">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
            <CircleDot className="w-6 h-6 text-primary-foreground" />
          </div>
          <span className="font-bold text-foreground text-lg tracking-tight">Liga de Básquet</span>
        </div>
        <div className="relative">
          <h1 className="text-4xl font-bold text-foreground leading-tight tracking-tight max-w-md">
            Precisión y control absoluto para la gestión de ligas profesionales.
          </h1>
          <p className="text-muted-foreground text-sm mt-6 font-medium tracking-wide uppercase">
            Panel de administración
          </p>
        </div>
      </div>

      {/* Formulario */}
      <div className="flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-3 mb-10 justify-center">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
              <CircleDot className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground text-lg tracking-tight">Liga de Básquet</span>
          </div>

          <h2 className="text-3xl font-bold text-foreground tracking-tight mb-2">Iniciar sesión</h2>
          <p className="text-muted-foreground text-sm mb-8">
            Ingresá tus credenciales para acceder al panel de administración.
          </p>

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="usuario">Usuario</Label>
              <Input
                id="usuario"
                name="username"
                autoComplete="username"
                autoFocus
                value={usuario}
                onChange={e => setUsuario(e.target.value)}
                placeholder="admin"
                disabled={loading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Contraseña</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                disabled={loading}
              />
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/5 px-3.5 py-3"
              >
                <AlertCircle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
                <p className="text-sm text-destructive">{error}</p>
              </div>
            )}

            <Button type="submit" disabled={loading} className="w-full font-semibold" size="lg">
              {loading && <Loader2 className="animate-spin" />}
              {loading ? 'Ingresando...' : 'Ingresar al sistema'}
            </Button>
          </form>

          <Button asChild variant="link" className="mt-6 w-full text-muted-foreground hover:text-foreground">
            <Link to="/">
              <ArrowLeft />
              Volver al sitio público
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
