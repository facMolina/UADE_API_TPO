import { Link } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Trophy, Users } from 'lucide-react'

export function OnboardingCard() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] animate-in fade-in zoom-in duration-500">
      <div className="bg-primary/10 p-4 rounded-full mb-6">
        <Trophy className="size-12 text-[#ffb599]" />
      </div>

      <h2 className="text-4xl font-extrabold tracking-tight mb-4 text-center">¡Bienvenido a tu Dashboard!</h2>

      <p className="text-xl text-muted-foreground mb-8 text-center max-w-2xl">
        Parece que aún no tienes datos registrados. Comienza configurando tu entorno para gestionar tu liga de básquet de manera profesional.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full max-w-2xl">
        <Card className="flex flex-col h-full hover:border-[#ffb599]/50 transition-colors">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="size-5 text-[#ffb599]" />
              Crea tu primera liga
            </CardTitle>
            <CardDescription>
              Define el formato, temporada y configura tu primera competición.
            </CardDescription>
          </CardHeader>
          <CardContent className="mt-auto pt-4">
            <Button asChild className="w-full bg-[#ffb599] text-black hover:bg-[#ffb599]/90 font-semibold">
              <Link to="/admin/ligas">Crear liga</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="flex flex-col h-full hover:border-primary/50 transition-colors">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="size-5 text-primary" />
              Registra los equipos
            </CardTitle>
            <CardDescription>
              Da de alta a los equipos participantes y a sus jugadores.
            </CardDescription>
          </CardHeader>
          <CardContent className="mt-auto pt-4">
            <Button asChild variant="outline" className="w-full">
              <Link to="/admin/equipos">Registrar equipos</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
