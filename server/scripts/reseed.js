const sequelize = require('../config/database');
const { Liga, Equipo, Jugador, Participacion, Plantel, Partido, Temporada, Categoria } = require('../models');

// Dorsales realistas únicos por plantel (mismo criterio que seedLiga.js).
const DORSALES_POOL = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 20, 21, 22, 23, 24, 25, 30, 31, 32, 33, 34, 35, 40, 44, 45, 50, 55];
function dorsalUnico(usados) {
  const libres = DORSALES_POOL.filter((n) => !usados.has(n));
  const pool = libres.length ? libres : DORSALES_POOL;
  const numero = pool[Math.floor(Math.random() * pool.length)];
  usados.add(numero);
  return numero;
}

// Guardia contra ejecución accidental en producción.
// Este script borra TODO el contenido de la DB. NUNCA debe correrse en prod.
if (process.env.NODE_ENV === 'production') {
  console.error('reseed.js es un script destructivo (drop+seed). No se permite ejecutar en producción.');
  process.exit(1);
}

const equiposData = [
  {
    nombre: 'Halcones Rojos',
    entrenador: 'Carlos Méndez',
    jugadores: [
      { nombre: 'Lucas', apellido: 'García' },
      { nombre: 'Mateo', apellido: 'Fernández' },
      { nombre: 'Tomás', apellido: 'López' },
      { nombre: 'Joaquín', apellido: 'Ramírez' },
      { nombre: 'Bruno', apellido: 'Suárez' },
    ],
  },
  {
    nombre: 'Tigres Azules',
    entrenador: 'Roberto Álvarez',
    jugadores: [
      { nombre: 'Diego', apellido: 'Martínez' },
      { nombre: 'Nicolás', apellido: 'Ruiz' },
      { nombre: 'Santiago', apellido: 'Pereyra' },
      { nombre: 'Facundo', apellido: 'Romero' },
      { nombre: 'Ignacio', apellido: 'Torres' },
    ],
  },
  {
    nombre: 'Águilas Doradas',
    entrenador: 'Javier Sosa',
    jugadores: [
      { nombre: 'Agustín', apellido: 'Gómez' },
      { nombre: 'Manuel', apellido: 'Díaz' },
      { nombre: 'Valentín', apellido: 'Rojas' },
      { nombre: 'Emiliano', apellido: 'Castro' },
      { nombre: 'Gonzalo', apellido: 'Vega' },
    ],
  },
  {
    nombre: 'Lobos Plateados',
    entrenador: 'Hernán Acosta',
    jugadores: [
      { nombre: 'Franco', apellido: 'Molina' },
      { nombre: 'Julián', apellido: 'Herrera' },
      { nombre: 'Lautaro', apellido: 'Ortiz' },
      { nombre: 'Maximiliano', apellido: 'Silva' },
      { nombre: 'Benjamín', apellido: 'Cabrera' },
    ],
  },
  {
    nombre: 'Cóndores Negros',
    entrenador: 'Sergio Paredes',
    jugadores: [
      { nombre: 'Tobías', apellido: 'Aguirre' },
      { nombre: 'Iván', apellido: 'Benítez' },
      { nombre: 'Ramiro', apellido: 'Cabral' },
      { nombre: 'Lisandro', apellido: 'Domínguez' },
      { nombre: 'Thiago', apellido: 'Escobar' },
    ],
  },
  {
    nombre: 'Panteras Verdes',
    entrenador: 'Daniel Quiroga',
    jugadores: [
      { nombre: 'Felipe', apellido: 'Figueroa' },
      { nombre: 'Mariano', apellido: 'Godoy' },
      { nombre: 'Pablo', apellido: 'Heredia' },
      { nombre: 'Cristian', apellido: 'Ibañez' },
      { nombre: 'Andrés', apellido: 'Juárez' },
    ],
  },
  {
    nombre: 'Rinocerontes Grises',
    entrenador: 'Marcelo Vidal',
    jugadores: [
      { nombre: 'Hernán', apellido: 'Lacroix' },
      { nombre: 'Esteban', apellido: 'Martín' },
      { nombre: 'Damián', apellido: 'Núñez' },
      { nombre: 'Sebastián', apellido: 'Olivera' },
      { nombre: 'Leonardo', apellido: 'Páez' },
    ],
  },
  {
    nombre: 'Búhos Blancos',
    entrenador: 'Fernando Ledesma',
    jugadores: [
      { nombre: 'Rodrigo', apellido: 'Quintana' },
      { nombre: 'Alan', apellido: 'Reyes' },
      { nombre: 'Gastón', apellido: 'Sandoval' },
      { nombre: 'Matías', apellido: 'Tapia' },
      { nombre: 'Federico', apellido: 'Urquiza' },
    ],
  },
  {
    nombre: 'Serpientes Doradas',
    entrenador: 'Gustavo Peralta',
    jugadores: [
      { nombre: 'Camilo', apellido: 'Valdez' },
      { nombre: 'Marcos', apellido: 'Weber' },
      { nombre: 'Ezequiel', apellido: 'Ybarra' },
      { nombre: 'Alejo', apellido: 'Zambrano' },
      { nombre: 'Nahuel', apellido: 'Arce' },
    ],
  },
  {
    nombre: 'Tortugas Azules',
    entrenador: 'Pablo Bustamante',
    jugadores: [
      { nombre: 'Brian', apellido: 'Brizuela' },
      { nombre: 'Kevin', apellido: 'Coronel' },
      { nombre: 'Axel', apellido: 'Duarte' },
      { nombre: 'Dylan', apellido: 'Espíndola' },
      { nombre: 'Lautaro', apellido: 'Funes' },
    ],
  },
];

async function reseed() {
  if (process.env.NODE_ENV === 'production') {
    console.error('Abortando: reseed no puede ejecutarse en producci�n.');
    process.exit(1);
  }
  try {
    await sequelize.authenticate();
    console.log('Conexión establecida.');
    await sequelize.sync();

    // --- Limpieza en orden respetando FK ---
    console.log('\nLimpiando base de datos...');
    await Plantel.destroy({ where: {}, truncate: false });
    console.log('  Plantel eliminado.');
    await Participacion.destroy({ where: {}, truncate: false });
    console.log('  Participaciones eliminadas.');
    await Partido.destroy({ where: {}, truncate: false });
    console.log('  Partidos eliminados.');
    await Jugador.destroy({ where: {}, truncate: false });
    console.log('  Jugadores eliminados.');
    await Equipo.destroy({ where: {}, truncate: false });
    console.log('  Equipos eliminados.');
    await Liga.destroy({ where: {}, truncate: false });
    console.log('  Ligas eliminadas.');

    // --- Crear datos frescos ---
    console.log('\nCargando datos de prueba...');

    const [temporada] = await Temporada.findOrCreate({
      where: { nombre: process.env.LIGA_TEMPORADA || '1C 2026' },
    });
    const [categoria] = await Categoria.findOrCreate({ where: { nombre: 'Juvenil' } });

    const liga = await Liga.create({
      nombre: process.env.LIGA_NAME || 'Liga de Basquet Juvenil',
      idTemporada: temporada.idTemporada,
      idCategoria: categoria.idCategoria,
      descripcion: process.env.LIGA_DESCRIPCION || 'Liga oficial TPO',
      estado: 'activa',
    });
    console.log(`Liga creada: ${liga.nombre} (id: ${liga.idLiga})`);

    for (const data of equiposData) {
      const equipo = await Equipo.create({ nombre: data.nombre, entrenador: data.entrenador });
      await Participacion.create({ idLiga: liga.idLiga, idEquipo: equipo.idEquipo });
      console.log(`Equipo inscripto: ${equipo.nombre}`);

      const dorsalesUsados = new Set();
      for (const jugador of data.jugadores) {
        const j = await Jugador.create(jugador);
        await Plantel.create({ idLiga: liga.idLiga, idJugador: j.idJugador, idEquipo: equipo.idEquipo, numero: dorsalUnico(dorsalesUsados) });
      }
    }

    console.log('\nReseed completado. DB lista con datos limpios.');
    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error('Error durante el reseed:', error);
    try { await sequelize.close(); } catch (_) {}
    process.exit(1);
  }
}

reseed();
