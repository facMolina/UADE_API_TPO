const sequelize = require('../config/database');
const { Liga, Equipo, Jugador, Participacion, Plantel, Temporada, Categoria } = require('../models');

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
