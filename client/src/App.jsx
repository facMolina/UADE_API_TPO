import { Navbar } from '@/components/Navbar'
import { HeroSection } from '@/components/HeroSection'
import { MatchCard } from '@/components/MatchCard'
import { Footer } from '@/components/Footer'

const SAMPLE_MATCHES = [
  {
    date: 'SÁB, 24 OCT',
    time: '20:00',
    localTeam: { initials: 'MC', name: 'Metro City' },
    visitorTeam: { initials: 'BA', name: 'Bay Area' },
    venue: 'Arena Central',
  },
  {
    date: 'DOM, 25 OCT',
    time: '18:00',
    localTeam: { initials: 'LP', name: 'Lake Palms' },
    visitorTeam: { initials: 'NE', name: 'North Eagles' },
    venue: 'Palms Arena',
  },
  {
    date: 'LUN, 26 OCT',
    time: '21:30',
    localTeam: { initials: 'RK', name: 'Rock Kings' },
    visitorTeam: { initials: 'SF', name: 'South Fire' },
    venue: 'Kings Dome',
  },
]

export default function App() {
  return (
    <div className="min-h-screen bg-[#09090b]">
      <Navbar />
      <HeroSection />

      {/* Próximos Partidos */}
      <section className="max-w-[1280px] mx-auto px-8 py-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-bold text-[#fafafa] text-2xl m-0">Próximos Partidos</h2>
          <a href="#" className="text-[#ffb599] text-sm hover:underline transition-colors">
            Ver todos →
          </a>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SAMPLE_MATCHES.map((match, i) => (
            <MatchCard key={i} {...match} />
          ))}
        </div>
      </section>

      <Footer />
    </div>
  )
}
