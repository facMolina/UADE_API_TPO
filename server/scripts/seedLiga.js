const sequelize = require('../config/database');
const {
  Liga, Equipo, Jugador, Participacion, Plantel, Partido,
  Temporada, Categoria, Estadio, EstadisticaJugadorPartido,
} = require('../models');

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

const ESTADIOS = [
  { nombre: 'Polideportivo Municipal', direccion: 'Av. San Martín 1450' },
  { nombre: 'Club Atlético del Sur', direccion: null },
  { nombre: 'Coliseo Norte', direccion: 'Ruta 8 km 12' },
  { nombre: 'Estadio Cubierto Oeste', direccion: null },
];

const POSICIONES = ['Base', 'Escolta', 'Alero', 'Ala-Pívot', 'Pívot'];

// Atributos físicos variados y deterministas a partir del índice global del
// jugador, para que el seed tenga edad/altura/posición y no queden todos en '—'.
function atributosFisicos(idx) {
  const edad = 18 + (idx % 13); // 18..30
  const anioNac = 2026 - edad;
  const mes = String((idx % 12) + 1).padStart(2, '0');
  const dia = String((idx % 27) + 1).padStart(2, '0');
  return {
    fechaNacimiento: `${anioNac}-${mes}-${dia}`,
    altura: 175 + ((idx * 7) % 31), // 175..205 cm
    posicion: POSICIONES[idx % POSICIONES.length],
  };
}

// Aplica un resultado a las Participacion de ambos equipos (misma fórmula que
// partidoController.cargarResultado). El seed corre offline sobre una DB recién
// creada, así que no necesita transacción/lock: no hay concurrencia posible.
async function aplicarResultado(partLocal, partVisitante, puntosLocal, puntosVisitante) {
  let localPG = 0, localPE = 0, localPP = 0, visPG = 0, visPE = 0, visPP = 0;
  if (puntosLocal > puntosVisitante) { localPG = 1; visPP = 1; }
  else if (puntosLocal < puntosVisitante) { localPP = 1; visPG = 1; }
  else { localPE = 1; visPE = 1; }

  await partLocal.update({
    partidosGanados: partLocal.partidosGanados + localPG,
    partidosEmpatados: partLocal.partidosEmpatados + localPE,
    partidosPerdidos: partLocal.partidosPerdidos + localPP,
    puntosFavor: partLocal.puntosFavor + puntosLocal,
    puntosEnContra: partLocal.puntosEnContra + puntosVisitante,
    partidosJugados: partLocal.partidosJugados + 1,
    puntosTotales: partLocal.puntosTotales + (localPG * 3 + localPE),
    diferenciaPuntos: partLocal.diferenciaPuntos + (puntosLocal - puntosVisitante),
  });
  await partVisitante.update({
    partidosGanados: partVisitante.partidosGanados + visPG,
    partidosEmpatados: partVisitante.partidosEmpatados + visPE,
    partidosPerdidos: partVisitante.partidosPerdidos + visPP,
    puntosFavor: partVisitante.puntosFavor + puntosVisitante,
    puntosEnContra: partVisitante.puntosEnContra + puntosLocal,
    partidosJugados: partVisitante.partidosJugados + 1,
    puntosTotales: partVisitante.puntosTotales + (visPG * 3 + visPE),
    diferenciaPuntos: partVisitante.diferenciaPuntos + (puntosVisitante - puntosLocal),
  });
}

// Reparte el total de puntos del equipo entre el subconjunto de jugadores que
// disputó el partido, sin resto (la suma siempre coincide con el resultado).
function repartirPuntos(jugadores, totalPuntos) {
  const n = jugadores.length;
  const base = Math.floor(totalPuntos / n);
  const resto = totalPuntos - base * n;
  return jugadores.map((j, i) => ({
    idJugador: j.idJugador,
    puntos: base + (i < resto ? 1 : 0),
    rebotes: 2 + (i % 3),
    asistencias: 1 + (i % 2),
    robos: i % 2,
    tapones: i === 0 ? 1 : 0,
    perdidas: 1,
    faltas: 2,
  }));
}

// Dorsales realistas de básquet, únicos dentro de cada plantel. Se pasa un Set
// con los ya usados en el equipo; si se agota el pool, permite repetir (fallback).
const DORSALES_POOL = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 20, 21, 22, 23, 24, 25, 30, 31, 32, 33, 34, 35, 40, 44, 45, 50, 55];
function dorsalUnico(usados) {
  const libres = DORSALES_POOL.filter((n) => !usados.has(n));
  const pool = libres.length ? libres : DORSALES_POOL;
  const numero = pool[Math.floor(Math.random() * pool.length)];
  usados.add(numero);
  return numero;
}

const FASE_SIGUIENTE_PLAYOFF = { cuartos: 'semifinal', semifinal: 'final' };

// Bracket adaptativo (mismo criterio que ligaController.armarBracketInicial):
// >=8 cuartos, >=4 semifinal, >=2 final, sembrado por la tabla de la fase de liga.
function armarBracketInicial(seeds) {
  const s = (i) => seeds[i - 1];
  if (seeds.length >= 8) {
    return { fase: 'cuartos', llaves: [
      { ordenLlave: 1, local: s(1), visitante: s(8) },
      { ordenLlave: 2, local: s(4), visitante: s(5) },
      { ordenLlave: 3, local: s(2), visitante: s(7) },
      { ordenLlave: 4, local: s(3), visitante: s(6) },
    ] };
  }
  if (seeds.length >= 4) {
    return { fase: 'semifinal', llaves: [
      { ordenLlave: 1, local: s(1), visitante: s(4) },
      { ordenLlave: 2, local: s(2), visitante: s(3) },
    ] };
  }
  if (seeds.length >= 2) {
    return { fase: 'final', llaves: [{ ordenLlave: 1, local: s(1), visitante: s(2) }] };
  }
  return null;
}

// Juega y persiste una ronda de playoff (no toca Participacion: los playoffs no
// cuentan para la tabla, solo para las estadísticas individuales). Devuelve los
// inscriptos ganadores en el orden de ordenLlave, para emparejar la ronda siguiente.
async function jugarRondaPlayoff({ liga, idEstadio, fecha, fase, llaves, porEquipo }) {
  const ganadores = [];
  for (const ll of llaves) {
    const local = porEquipo.get(ll.local);
    const visitante = porEquipo.get(ll.visitante);
    let puntosLocal = 65 + ((ll.ordenLlave * 6 + 7) % 20);
    const puntosVisitante = 60 + ((ll.ordenLlave * 4 + 3) % 20);
    if (puntosLocal === puntosVisitante) puntosLocal += 1; // en playoff no hay empate

    const partido = await Partido.create({
      idLiga: liga.idLiga, fecha, hora: '20:00:00', idEstadio,
      idLocal: local.equipo.idEquipo, idVisitante: visitante.equipo.idEquipo,
      puntosLocal, puntosVisitante, fase, ordenLlave: ll.ordenLlave,
    });
    await EstadisticaJugadorPartido.bulkCreate([
      ...repartirPuntos(local.titulares, puntosLocal),
      ...repartirPuntos(visitante.titulares, puntosVisitante),
    ].map((stat) => ({ idPartido: partido.idPartido, ...stat })));

    ganadores[ll.ordenLlave - 1] = puntosLocal > puntosVisitante ? local : visitante;
  }
  return ganadores;
}

// Genera y resuelve el bracket completo de playoffs de una liga histórica,
// sembrado por la tabla de la fase de liga ya jugada, hasta tener campeón.
async function crearPlayoffsHistoricos({ liga, inscriptos, idEstadio, fechaInicio }) {
  const porEquipo = new Map(inscriptos.map((i) => [i.equipo.idEquipo, i]));
  const seeds = [...inscriptos].sort((a, b) =>
    b.part.puntosTotales - a.part.puntosTotales ||
    b.part.diferenciaPuntos - a.part.diferenciaPuntos ||
    b.part.puntosFavor - a.part.puntosFavor,
  ).map((i) => i.equipo.idEquipo);

  let bracket = armarBracketInicial(seeds);
  let fecha = fechaInicio;
  let ganadores;
  while (bracket) {
    ganadores = await jugarRondaPlayoff({ liga, idEstadio, fecha, fase: bracket.fase, llaves: bracket.llaves, porEquipo });
    fecha = new Date(new Date(fecha).getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const siguienteFase = FASE_SIGUIENTE_PLAYOFF[bracket.fase];
    if (!siguienteFase) break;
    const llaves = [];
    for (let i = 0; i < ganadores.length; i += 2) {
      llaves.push({ ordenLlave: i / 2 + 1, local: ganadores[i].equipo.idEquipo, visitante: ganadores[i + 1].equipo.idEquipo });
    }
    bracket = { fase: siguienteFase, llaves };
  }
  return ganadores[0];
}

// Crea una liga ya finalizada con partidos, resultados, estadísticas por jugador
// y campeón (playoffs incluidos). Reutiliza los mismos Equipo/Jugador ya creados
// para la liga vigente (con una Liga/categoria/temporada distinta), de modo que
// un jugador termine jugando categorías distintas en temporadas distintas —
// visible en su historial.
async function crearLigaHistorica({ nombre, idTemporada, idCategoria, equipos, idEstadio, anio }) {
  const liga = await Liga.create({
    nombre, idTemporada, idCategoria, descripcion: null, estado: 'activa',
  });

  const inscriptos = [];
  for (const equipo of equipos) {
    const part = await Participacion.create({ idLiga: liga.idLiga, idEquipo: equipo.idEquipo });
    const titulares = equipo.jugadoresCreados.slice(0, 3);
    const dorsalesUsados = new Set();
    for (const j of titulares) {
      await Plantel.create({ idLiga: liga.idLiga, idJugador: j.idJugador, idEquipo: equipo.idEquipo, numero: dorsalUnico(dorsalesUsados) });
    }
    inscriptos.push({ equipo, part, titulares });
  }

  let fecha = new Date(`${anio}-04-06`);
  for (let i = 0; i < inscriptos.length; i++) {
    for (let j = i + 1; j < inscriptos.length; j++) {
      const local = inscriptos[i];
      const visitante = inscriptos[j];
      const idxPartido = i * inscriptos.length + j;
      const puntosLocal = 55 + ((idxPartido * 7 + 3) % 30);
      const puntosVisitante = 50 + ((idxPartido * 5 + 11) % 30);

      const partido = await Partido.create({
        idLiga: liga.idLiga,
        fecha: fecha.toISOString().slice(0, 10),
        hora: '20:00:00',
        idEstadio,
        idLocal: local.equipo.idEquipo,
        idVisitante: visitante.equipo.idEquipo,
        puntosLocal,
        puntosVisitante,
      });
      fecha = new Date(fecha.getTime() + 7 * 24 * 60 * 60 * 1000);

      await aplicarResultado(local.part, visitante.part, puntosLocal, puntosVisitante);

      await EstadisticaJugadorPartido.bulkCreate([
        ...repartirPuntos(local.titulares, puntosLocal),
        ...repartirPuntos(visitante.titulares, puntosVisitante),
      ].map((stat) => ({ idPartido: partido.idPartido, ...stat })));
    }
  }

  const campeonInscripto = await crearPlayoffsHistoricos({
    liga, inscriptos, idEstadio, fechaInicio: fecha.toISOString().slice(0, 10),
  });

  await liga.update({ estado: 'finalizada' });

  const idsTodos = inscriptos.flatMap(({ titulares }) => titulares.map((j) => j.idJugador));
  const idsGanadores = campeonInscripto.titulares.map((j) => j.idJugador);
  await Jugador.increment({ torneosJugados: 1 }, { where: { idJugador: idsTodos } });
  await Jugador.increment({ torneosGanados: 1 }, { where: { idJugador: idsGanadores } });

  console.log(`Liga histórica finalizada: ${liga.nombre} (campeón: ${campeonInscripto.equipo.nombre})`);
  return liga;
}

// Crea el fixture de la liga activa (vigente): algunos partidos ya jugados (con
// resultado y estadísticas por jugador) en fechas pasadas, y varios pendientes a
// futuro. Así la vista pública muestra "Próximos Partidos" y la clasificación de
// la liga vigente tiene datos. La liga NO se finaliza (queda 'activa').
async function crearFixtureLigaActiva({ liga, inscriptos, estadios }) {
  const jugados = [[0, 1], [2, 3], [4, 5], [0, 2]];
  let fecha = new Date('2026-05-04');
  for (let k = 0; k < jugados.length; k++) {
    const [i, j] = jugados[k];
    const local = inscriptos[i];
    const visitante = inscriptos[j];
    const puntosLocal = 60 + ((k * 9 + 5) % 25);
    const puntosVisitante = 55 + ((k * 7 + 3) % 25);

    const partido = await Partido.create({
      idLiga: liga.idLiga,
      fecha: fecha.toISOString().slice(0, 10),
      hora: '20:00:00',
      idEstadio: estadios[k % estadios.length].idEstadio,
      idLocal: local.equipo.idEquipo,
      idVisitante: visitante.equipo.idEquipo,
      puntosLocal,
      puntosVisitante,
    });
    fecha = new Date(fecha.getTime() + 3 * 24 * 60 * 60 * 1000);

    await aplicarResultado(local.part, visitante.part, puntosLocal, puntosVisitante);
    await EstadisticaJugadorPartido.bulkCreate([
      ...repartirPuntos(local.titulares, puntosLocal),
      ...repartirPuntos(visitante.titulares, puntosVisitante),
    ].map((stat) => ({ idPartido: partido.idPartido, ...stat })));
  }

  const pendientes = [[1, 3], [5, 6], [7, 8], [9, 0], [2, 4], [6, 8]];
  let fechaPend = new Date('2026-07-06');
  for (let k = 0; k < pendientes.length; k++) {
    const [i, j] = pendientes[k];
    await Partido.create({
      idLiga: liga.idLiga,
      fecha: fechaPend.toISOString().slice(0, 10),
      hora: '20:00:00',
      idEstadio: estadios[k % estadios.length].idEstadio,
      idLocal: inscriptos[i].equipo.idEquipo,
      idVisitante: inscriptos[j].equipo.idEquipo,
      puntosLocal: null,
      puntosVisitante: null,
    });
    fechaPend = new Date(fechaPend.getTime() + 7 * 24 * 60 * 60 * 1000);
  }

  console.log(`Fixture liga activa: ${jugados.length} jugados + ${pendientes.length} pendientes`);
}

async function seed() {
  try {
    await sequelize.authenticate();
    console.log('Conexión establecida para el seed.');
    await sequelize.sync();

    const [temporada] = await Temporada.findOrCreate({
      where: { nombre: process.env.LIGA_TEMPORADA || '1C 2026' },
      defaults: { anio: 2026 },
    });
    const [temporada2024] = await Temporada.findOrCreate({ where: { nombre: '2024' }, defaults: { anio: 2024 } });
    const [temporada2025] = await Temporada.findOrCreate({ where: { nombre: '2025' }, defaults: { anio: 2025 } });

    const [categoriaU19] = await Categoria.findOrCreate({ where: { nombre: 'U19' } });
    const [categoriaU17] = await Categoria.findOrCreate({ where: { nombre: 'U17' } });
    const [categoriaMayores] = await Categoria.findOrCreate({ where: { nombre: 'Mayores' } });

    const estadios = [];
    for (const e of ESTADIOS) {
      const [estadio] = await Estadio.findOrCreate({ where: { nombre: e.nombre }, defaults: e });
      estadios.push(estadio);
    }
    console.log(`Estadios disponibles: ${estadios.length}`);

    const ligaNombre = process.env.LIGA_NAME || 'Liga de Basquet Juvenil';
    const [liga, ligaCreated] = await Liga.findOrCreate({
      where: { nombre: ligaNombre },
      defaults: {
        idTemporada: temporada.idTemporada,
        idCategoria: categoriaU19.idCategoria,
        descripcion: process.env.LIGA_DESCRIPCION || 'Liga oficial TPO',
        estado: 'activa',
      },
    });
    console.log(ligaCreated ? `Liga creada: ${liga.nombre}` : `Liga ya existía: ${liga.nombre}`);

    const equiposCreados = [];
    let jugadorSeq = 0;
    for (const data of equiposData) {
      // Equipo: entidad permanente, ya no tiene idLiga
      const [equipo, equipoCreated] = await Equipo.findOrCreate({
        where: { nombre: data.nombre },
        defaults: { nombre: data.nombre, entrenador: data.entrenador },
      });
      console.log(equipoCreated ? `Equipo creado: ${equipo.nombre}` : `Equipo ya existía: ${equipo.nombre}`);

      // Participacion: inscribe al equipo en la liga demo (stats en 0)
      const [participacion, partCreated] = await Participacion.findOrCreate({
        where: { idLiga: liga.idLiga, idEquipo: equipo.idEquipo },
        defaults: { idLiga: liga.idLiga, idEquipo: equipo.idEquipo },
      });
      console.log(partCreated ? `  Inscripto en liga: ${equipo.nombre}` : `  Ya estaba inscripto: ${equipo.nombre}`);

      const jugadoresCreados = [];
      const dorsalesUsados = new Set();
      for (const jugador of data.jugadores) {
        // Jugador: entidad permanente, ya no tiene idEquipo.
        // findOrCreate por (nombre, apellido) asume el dataset fijo de este seed,
        // donde todos los nombres son únicos. La idempotencia real del flujo se
        // obtiene via DROP DATABASE + npm run seed (ver README), no via re-ejecución
        // contra DB poblada. No se agrega unique compuesto en el modelo Jugador
        // porque homónimos (mismo nombre+apellido) son legítimos en el dominio.
        const [j, jCreated] = await Jugador.findOrCreate({
          where: { nombre: jugador.nombre, apellido: jugador.apellido },
          defaults: { ...jugador, ...atributosFisicos(jugadorSeq) },
        });
        jugadorSeq++;
        console.log(jCreated ? `    Jugador creado: ${j.nombre} ${j.apellido}` : `    Jugador ya existía: ${j.nombre} ${j.apellido}`);

        // Plantel: asocia jugador a equipo en la liga demo
        const [, plantelCreated] = await Plantel.findOrCreate({
          where: { idLiga: liga.idLiga, idJugador: j.idJugador },
          defaults: { idLiga: liga.idLiga, idJugador: j.idJugador, idEquipo: equipo.idEquipo, numero: dorsalUnico(dorsalesUsados) },
        });
        if (plantelCreated) console.log(`      Plantel: ${j.nombre} ${j.apellido} -> ${equipo.nombre}`);
        jugadoresCreados.push(j);
      }
      equiposCreados.push({ ...equipo.toJSON(), jugadoresCreados, participacion });
    }

    // Fixture de la liga vigente: partidos jugados + pendientes (próximos).
    const inscriptosActiva = equiposCreados.map((e) => ({
      equipo: e,
      part: e.participacion,
      titulares: e.jugadoresCreados.slice(0, 5),
    }));
    await crearFixtureLigaActiva({ liga, inscriptos: inscriptosActiva, estadios });

    // --- Historial: ligas pasadas finalizadas, combinando temporada x categoría ---
    // Reutiliza los mismos equipos/jugadores de arriba bajo otra Liga (categoría y
    // temporada distintas), para que el historial de un jugador muestre que jugó
    // categorías distintas en temporadas distintas.
    await crearLigaHistorica({
      nombre: 'Liga U17 2024',
      idTemporada: temporada2024.idTemporada,
      idCategoria: categoriaU17.idCategoria,
      equipos: equiposCreados,
      idEstadio: estadios[0].idEstadio,
      anio: 2024,
    });

    await crearLigaHistorica({
      nombre: 'Liga Mayores 2024',
      idTemporada: temporada2024.idTemporada,
      idCategoria: categoriaMayores.idCategoria,
      equipos: equiposCreados,
      idEstadio: estadios[1].idEstadio,
      anio: 2024,
    });

    await crearLigaHistorica({
      nombre: 'Liga U19 2025',
      idTemporada: temporada2025.idTemporada,
      idCategoria: categoriaU19.idCategoria,
      equipos: equiposCreados,
      idEstadio: estadios[2].idEstadio,
      anio: 2025,
    });

    await crearLigaHistorica({
      nombre: 'Liga Mayores 2025',
      idTemporada: temporada2025.idTemporada,
      idCategoria: categoriaMayores.idCategoria,
      equipos: equiposCreados,
      idEstadio: estadios[3].idEstadio,
      anio: 2025,
    });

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
