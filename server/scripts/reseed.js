const sequelize = require('../config/database');
const { Liga, Equipo, Jugador, Participacion, Plantel, Partido, Temporada, Categoria } = require('../models');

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
      { nombre: 'Lucas', apellido: 'García', categoria: 'Juvenil' },
      { nombre: 'Mateo', apellido: 'Fernández', categoria: 'Juvenil' },
      { nombre: 'Tomás', apellido: 'López', categoria: 'Juvenil' },
      { nombre: 'Joaquín', apellido: 'Ramírez', categoria: 'Juvenil' },
      { nombre: 'Bruno', apellido: 'Suárez', categoria: 'Juvenil' },
    ],
  },
  {
    nombre: 'Tigres Azules',
    entrenador: 'Roberto Álvarez',
    jugadores: [
      { nombre: 'Diego', apellido: 'Martínez', categoria: 'Juvenil' },
      { nombre: 'Nicolás', apellido: 'Ruiz', categoria: 'Juvenil' },
      { nombre: 'Santiago', apellido: 'Pereyra', categoria: 'Juvenil' },
      { nombre: 'Facundo', apellido: 'Romero', categoria: 'Juvenil' },
      { nombre: 'Ignacio', apellido: 'Torres', categoria: 'Juvenil' },
    ],
  },
  {
    nombre: 'Águilas Doradas',
    entrenador: 'Javier Sosa',
    jugadores: [
      { nombre: 'Agustín', apellido: 'Gómez', categoria: 'Juvenil' },
      { nombre: 'Manuel', apellido: 'Díaz', categoria: 'Juvenil' },
      { nombre: 'Valentín', apellido: 'Rojas', categoria: 'Juvenil' },
      { nombre: 'Emiliano', apellido: 'Castro', categoria: 'Juvenil' },
      { nombre: 'Gonzalo', apellido: 'Vega', categoria: 'Juvenil' },
    ],
  },
  {
    nombre: 'Lobos Plateados',
    entrenador: 'Hernán Acosta',
    jugadores: [
      { nombre: 'Franco', apellido: 'Molina', categoria: 'Juvenil' },
      { nombre: 'Julián', apellido: 'Herrera', categoria: 'Juvenil' },
      { nombre: 'Lautaro', apellido: 'Ortiz', categoria: 'Juvenil' },
      { nombre: 'Maximiliano', apellido: 'Silva', categoria: 'Juvenil' },
      { nombre: 'Benjamín', apellido: 'Cabrera', categoria: 'Juvenil' },
    ],
  },
  {
    nombre: 'Cóndores Negros',
    entrenador: 'Sergio Paredes',
    jugadores: [
      { nombre: 'Tobías', apellido: 'Aguirre', categoria: 'Juvenil' },
      { nombre: 'Iván', apellido: 'Benítez', categoria: 'Juvenil' },
      { nombre: 'Ramiro', apellido: 'Cabral', categoria: 'Juvenil' },
      { nombre: 'Lisandro', apellido: 'Domínguez', categoria: 'Juvenil' },
      { nombre: 'Thiago', apellido: 'Escobar', categoria: 'Juvenil' },
    ],
  },
  {
    nombre: 'Panteras Verdes',
    entrenador: 'Daniel Quiroga',
    jugadores: [
      { nombre: 'Felipe', apellido: 'Figueroa', categoria: 'Juvenil' },
      { nombre: 'Mariano', apellido: 'Godoy', categoria: 'Juvenil' },
      { nombre: 'Pablo', apellido: 'Heredia', categoria: 'Juvenil' },
      { nombre: 'Cristian', apellido: 'Ibañez', categoria: 'Juvenil' },
      { nombre: 'Andrés', apellido: 'Juárez', categoria: 'Juvenil' },
    ],
  },
  {
    nombre: 'Rinocerontes Grises',
    entrenador: 'Marcelo Vidal',
    jugadores: [
      { nombre: 'Hernán', apellido: 'Lacroix', categoria: 'Juvenil' },
      { nombre: 'Esteban', apellido: 'Martín', categoria: 'Juvenil' },
      { nombre: 'Damián', apellido: 'Núñez', categoria: 'Juvenil' },
      { nombre: 'Sebastián', apellido: 'Olivera', categoria: 'Juvenil' },
      { nombre: 'Leonardo', apellido: 'Páez', categoria: 'Juvenil' },
    ],
  },
  {
    nombre: 'Búhos Blancos',
    entrenador: 'Fernando Ledesma',
    jugadores: [
      { nombre: 'Rodrigo', apellido: 'Quintana', categoria: 'Juvenil' },
      { nombre: 'Alan', apellido: 'Reyes', categoria: 'Juvenil' },
      { nombre: 'Gastón', apellido: 'Sandoval', categoria: 'Juvenil' },
      { nombre: 'Matías', apellido: 'Tapia', categoria: 'Juvenil' },
      { nombre: 'Federico', apellido: 'Urquiza', categoria: 'Juvenil' },
    ],
  },
  {
    nombre: 'Serpientes Doradas',
    entrenador: 'Gustavo Peralta',
    jugadores: [
      { nombre: 'Camilo', apellido: 'Valdez', categoria: 'Juvenil' },
      { nombre: 'Marcos', apellido: 'Weber', categoria: 'Juvenil' },
      { nombre: 'Ezequiel', apellido: 'Ybarra', categoria: 'Juvenil' },
      { nombre: 'Alejo', apellido: 'Zambrano', categoria: 'Juvenil' },
      { nombre: 'Nahuel', apellido: 'Arce', categoria: 'Juvenil' },
    ],
  },
  {
    nombre: 'Tortugas Azules',
    entrenador: 'Pablo Bustamante',
    jugadores: [
      { nombre: 'Brian', apellido: 'Brizuela', categoria: 'Juvenil' },
      { nombre: 'Kevin', apellido: 'Coronel', categoria: 'Juvenil' },
      { nombre: 'Axel', apellido: 'Duarte', categoria: 'Juvenil' },
      { nombre: 'Dylan', apellido: 'Espíndola', categoria: 'Juvenil' },
      { nombre: 'Lautaro', apellido: 'Funes', categoria: 'Juvenil' },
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

      for (const jugador of data.jugadores) {
        const j = await Jugador.create(jugador);
        await Plantel.create({ idLiga: liga.idLiga, idJugador: j.idJugador, idEquipo: equipo.idEquipo });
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
