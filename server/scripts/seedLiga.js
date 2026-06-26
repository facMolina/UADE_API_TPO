const sequelize = require('../config/database');
const { Liga, Equipo, Jugador, Participacion, Plantel, Temporada, Categoria } = require('../models');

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

async function seed() {
  try {
    await sequelize.authenticate();
    console.log('Conexión establecida para el seed.');
    await sequelize.sync();

    const [temporada] = await Temporada.findOrCreate({
      where: { nombre: process.env.LIGA_TEMPORADA || '1C 2026' },
    });
    const [categoria] = await Categoria.findOrCreate({ where: { nombre: 'Juvenil' } });

    const ligaNombre = process.env.LIGA_NAME || 'Liga de Basquet Juvenil';
    const [liga, ligaCreated] = await Liga.findOrCreate({
      where: { nombre: ligaNombre },
      defaults: {
        idTemporada: temporada.idTemporada,
        idCategoria: categoria.idCategoria,
        descripcion: process.env.LIGA_DESCRIPCION || 'Liga oficial TPO',
        estado: 'activa',
      },
    });
    console.log(ligaCreated ? `Liga creada: ${liga.nombre}` : `Liga ya existía: ${liga.nombre}`);

    for (const data of equiposData) {
      // Equipo: entidad permanente, ya no tiene idLiga
      const [equipo, equipoCreated] = await Equipo.findOrCreate({
        where: { nombre: data.nombre },
        defaults: { nombre: data.nombre, entrenador: data.entrenador },
      });
      console.log(equipoCreated ? `Equipo creado: ${equipo.nombre}` : `Equipo ya existía: ${equipo.nombre}`);

      // Participacion: inscribe al equipo en la liga demo (stats en 0)
      const [, partCreated] = await Participacion.findOrCreate({
        where: { idLiga: liga.idLiga, idEquipo: equipo.idEquipo },
        defaults: { idLiga: liga.idLiga, idEquipo: equipo.idEquipo },
      });
      console.log(partCreated ? `  Inscripto en liga: ${equipo.nombre}` : `  Ya estaba inscripto: ${equipo.nombre}`);

      for (const jugador of data.jugadores) {
        // Jugador: entidad permanente, ya no tiene idEquipo.
        // findOrCreate por (nombre, apellido) asume el dataset fijo de este seed,
        // donde todos los nombres son únicos. La idempotencia real del flujo se
        // obtiene via DROP DATABASE + npm run seed (ver README), no via re-ejecución
        // contra DB poblada. No se agrega unique compuesto en el modelo Jugador
        // porque homónimos (mismo nombre+apellido) son legítimos en el dominio.
        const [j, jCreated] = await Jugador.findOrCreate({
          where: { nombre: jugador.nombre, apellido: jugador.apellido },
          defaults: jugador,
        });
        console.log(jCreated ? `    Jugador creado: ${j.nombre} ${j.apellido}` : `    Jugador ya existía: ${j.nombre} ${j.apellido}`);

        // Plantel: asocia jugador a equipo en la liga demo
        const [, plantelCreated] = await Plantel.findOrCreate({
          where: { idLiga: liga.idLiga, idJugador: j.idJugador },
          defaults: { idLiga: liga.idLiga, idJugador: j.idJugador, idEquipo: equipo.idEquipo },
        });
        if (plantelCreated) console.log(`      Plantel: ${j.nombre} ${j.apellido} -> ${equipo.nombre}`);
      }
    }

    console.log('Seed de liga, equipos, jugadores, participaciones y plantel finalizado correctamente.');
    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error('Error al hacer el seed:', error);
    try { await sequelize.close(); } catch (_) { /* swallow: ya estamos en error path */ }
    process.exit(1);
  }
}

seed();
