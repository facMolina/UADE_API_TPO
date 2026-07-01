const { z } = require('zod');
const { Op } = require('sequelize');
const sequelize = require('../config/database');
const { Liga, Participacion, Plantel, Equipo, Jugador, Partido, Temporada, Categoria, Estadio } = require('../models');

const ligaCreateSchema = z.object({
  nombre: z.string().min(1, { message: 'El nombre es requerido' }).max(255),
  idTemporada: z.number().int().positive({ message: 'La temporada es requerida' }),
  idCategoria: z.number().int().positive({ message: 'La categoría es requerida' }),
  descripcion: z.string().max(1000).nullable().optional(),
}).strict();

const ligaUpdateSchema = z.object({
  nombre: z.string().min(1, { message: 'El nombre es requerido' }).max(255).optional(),
  idTemporada: z.number().int().positive().optional(),
  idCategoria: z.number().int().positive().optional(),
  descripcion: z.string().max(1000).nullable().optional(),
}).strict();

const clonarSchema = z.object({
  nombre: z.string().min(1, { message: 'El nombre es requerido' }).max(255),
  idTemporada: z.number().int().positive({ message: 'La temporada es requerida' }),
  idCategoria: z.number().int().positive({ message: 'La categoría es requerida' }),
  descripcion: z.string().max(1000).nullable().optional(),
}).strict();

const INCLUDE_CATALOGOS = [
  { model: Temporada, attributes: ['idTemporada', 'nombre'] },
  { model: Categoria, as: 'Categoria', attributes: ['idCategoria', 'nombre'] },
];

// Verifica que la combinación (idTemporada, idCategoria) exista y no esté tomada
// por otra liga. Devuelve un mensaje de error o null si todo está OK.
const validarCombo = async (idTemporada, idCategoria, idLigaExcluida = null) => {
  const [temporada, categoria] = await Promise.all([
    Temporada.findByPk(idTemporada),
    Categoria.findByPk(idCategoria),
  ]);
  if (!temporada) return { status: 404, error: 'Temporada no encontrada' };
  if (!categoria) return { status: 404, error: 'Categoría no encontrada' };

  const where = { idTemporada, idCategoria };
  if (idLigaExcluida) where.idLiga = { [Op.ne]: idLigaExcluida };
  const tomada = await Liga.findOne({ where });
  if (tomada) {
    return { status: 409, error: 'Ya existe una liga para esa temporada y categoría' };
  }
  return null;
};

const getAll = async (req, res) => {
  try {
    const where = {};
    if (req.query.idCategoria !== undefined) {
      const idCategoria = Number(req.query.idCategoria);
      if (!Number.isInteger(idCategoria) || idCategoria <= 0) {
        return res.status(400).json({ error: 'idCategoria inválido' });
      }
      where.idCategoria = idCategoria;
    }
    const ligas = await Liga.findAll({ where, include: INCLUDE_CATALOGOS });
    res.json(ligas);
  } catch (error) {
    console.error('Error al obtener ligas:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// GET /ligas/activa — devuelve la liga activa con más equipos inscriptos.
// Evita que el cliente haga fan-out de N requests para descubrirla.
const getActiva = async (req, res) => {
  try {
    const ligas = await Liga.findAll({
      where: { estado: 'activa' },
      include: [
        { model: Participacion, attributes: ['idEquipo'] },
        ...INCLUDE_CATALOGOS,
      ],
    });
    if (ligas.length === 0) {
      return res.status(404).json({ error: 'No hay ligas activas' });
    }
    ligas.sort((a, b) => (b.Participacions?.length || 0) - (a.Participacions?.length || 0));
    const { Participacions, ...liga } = ligas[0].toJSON();
    res.json(liga);
  } catch (error) {
    console.error('Error al obtener liga activa:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const getById = async (req, res) => {
  try {
    const liga = await Liga.findByPk(req.params.id, { include: INCLUDE_CATALOGOS });
    if (!liga) {
      return res.status(404).json({ error: 'Liga no encontrada' });
    }
    res.json(liga);
  } catch (error) {
    console.error('Error al obtener liga:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const create = async (req, res) => {
  const validation = ligaCreateSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({ errors: validation.error.errors });
  }

  try {
    const comboError = await validarCombo(validation.data.idTemporada, validation.data.idCategoria);
    if (comboError) {
      return res.status(comboError.status).json({ error: comboError.error });
    }
    // estado siempre comienza como 'activa'; no se expone al admin en el body
    const liga = await Liga.create({ ...validation.data, estado: 'activa' });
    res.status(201).json(await Liga.findByPk(liga.idLiga, { include: INCLUDE_CATALOGOS }));
  } catch (error) {
    console.error('Error al crear liga:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const update = async (req, res) => {
  const validation = ligaUpdateSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({ errors: validation.error.errors });
  }

  if (Object.keys(validation.data).length === 0) {
    return res.status(400).json({ error: 'Debe proporcionar al menos un campo para actualizar' });
  }

  try {
    const liga = await Liga.findByPk(req.params.id);
    if (!liga) {
      return res.status(404).json({ error: 'Liga no encontrada' });
    }
    if (validation.data.idTemporada !== undefined || validation.data.idCategoria !== undefined) {
      const idTemporada = validation.data.idTemporada ?? liga.idTemporada;
      const idCategoria = validation.data.idCategoria ?? liga.idCategoria;
      const comboError = await validarCombo(idTemporada, idCategoria, liga.idLiga);
      if (comboError) {
        return res.status(comboError.status).json({ error: comboError.error });
      }
    }
    await liga.update(validation.data);
    res.json(await Liga.findByPk(liga.idLiga, { include: INCLUDE_CATALOGOS }));
  } catch (error) {
    console.error('Error al actualizar liga:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const destroy = async (req, res) => {
  try {
    const liga = await Liga.findByPk(req.params.id);
    if (!liga) {
      return res.status(404).json({ error: 'Liga no encontrada' });
    }
    await liga.destroy();
    res.json({ message: 'Liga eliminada correctamente' });
  } catch (error) {
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(409).json({
        error: 'No se puede eliminar la liga: tiene partidos asociados. Eliminá los partidos primero.',
      });
    }
    console.error('Error al eliminar liga:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// POST /ligas/:id/clonar
// Crea una nueva liga copiando Participacion y Plantel de la liga origen con stats en 0.
// Falla si algún equipo de la liga origen tiene partidos pendientes en OTRA liga activa.
const clonar = async (req, res) => {
  const validation = clonarSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({ errors: validation.error.errors });
  }

  const idOrigen = Number(req.params.id);
  let t;

  try {
    // Quick fail antes de abrir la TX: si la liga no existe, evitamos el costo de la TX.
    const ligaOrigen = await Liga.findByPk(idOrigen);
    if (!ligaOrigen) {
      return res.status(404).json({ error: 'Liga origen no encontrada' });
    }

    const comboError = await validarCombo(validation.data.idTemporada, validation.data.idCategoria);
    if (comboError) {
      return res.status(comboError.status).json({ error: comboError.error });
    }

    // TX abierta antes de las validaciones críticas: con MySQL REPEATABLE READ
    // las lecturas dentro de la TX usan snapshot consistente, reduciendo la ventana
    // entre validación y escritura.
    t = await sequelize.transaction();

    const participaciones = await Participacion.findAll({
      where: { idLiga: idOrigen },
      include: [{ model: Equipo, attributes: ['idEquipo', 'nombre'] }],
      transaction: t,
    });
    if (participaciones.length === 0) {
      await t.rollback();
      t = null;
      return res.status(409).json({ error: 'La liga origen no tiene equipos inscriptos para clonar' });
    }

    const idsEquipos = participaciones.map((p) => p.idEquipo);

    // Verificar que ningún equipo tenga partidos pendientes en OTRA liga activa
    const partidosPendientes = await Partido.findAll({
      where: {
        idLiga: { [Op.ne]: idOrigen },
        puntosLocal: { [Op.is]: null },
        [Op.or]: [
          { idLocal: { [Op.in]: idsEquipos } },
          { idVisitante: { [Op.in]: idsEquipos } },
        ],
      },
      include: [
        { model: Liga, attributes: ['idLiga', 'nombre', 'estado'], where: { estado: 'activa' } },
        { model: Equipo, as: 'equipoLocal', attributes: ['idEquipo', 'nombre'] },
        { model: Equipo, as: 'equipoVisitante', attributes: ['idEquipo', 'nombre'] },
      ],
      transaction: t,
    });

    if (partidosPendientes.length > 0) {
      const conflictos = partidosPendientes.map((p) => ({
        idPartido: p.idPartido,
        idLiga: p.idLiga,
        ligaNombre: p.Liga?.nombre,
        local: p.equipoLocal?.nombre,
        visitante: p.equipoVisitante?.nombre,
        fecha: p.fecha,
      }));
      await t.rollback();
      t = null;
      return res.status(409).json({
        error: 'No se puede clonar: hay equipos con partidos pendientes en otras ligas activas',
        conflictos,
      });
    }

    const plantelOrigen = await Plantel.findAll({ where: { idLiga: idOrigen }, transaction: t });

    const nuevaLiga = await Liga.create({ ...validation.data, estado: 'activa' }, { transaction: t });

    if (participaciones.length > 0) {
      await Participacion.bulkCreate(
        participaciones.map((p) => ({ idLiga: nuevaLiga.idLiga, idEquipo: p.idEquipo })),
        { transaction: t },
      );
    }

    if (plantelOrigen.length > 0) {
      await Plantel.bulkCreate(
        plantelOrigen.map((p) => ({
          idLiga: nuevaLiga.idLiga,
          idJugador: p.idJugador,
          idEquipo: p.idEquipo,
          numero: p.numero,
        })),
        { transaction: t },
      );
    }

    await t.commit();
    t = null;

    const resultado = await Liga.findByPk(nuevaLiga.idLiga, {
      include: [
        {
          model: Participacion,
          include: [{ model: Equipo, attributes: ['idEquipo', 'nombre'] }],
        },
        ...INCLUDE_CATALOGOS,
      ],
    });
    res.status(201).json(resultado);
  } catch (error) {
    if (t) await t.rollback();
    console.error('Error al clonar liga:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// Determina el ganador de una liga según método olímpico.
// Recibe array de Participacion (con .Equipo) y lista de Partido jugados de la liga.
// Devuelve el idEquipo ganador.
const determinarGanadorOlimpico = (participaciones, partidos) => {
  const ordenar = (lista) => [...lista].sort((a, b) => {
    if (b.puntosTotales !== a.puntosTotales) return b.puntosTotales - a.puntosTotales;
    if (b.diferenciaPuntos !== a.diferenciaPuntos) return b.diferenciaPuntos - a.diferenciaPuntos;
    if (b.puntosFavor !== a.puntosFavor) return b.puntosFavor - a.puntosFavor;
    return 0;
  });

  const ordenadas = ordenar(participaciones);
  const top = ordenadas[0];
  const empatados = ordenadas.filter((p) =>
    p.puntosTotales === top.puntosTotales &&
    p.diferenciaPuntos === top.diferenciaPuntos &&
    p.puntosFavor === top.puntosFavor,
  );

  if (empatados.length === 1) {
    return top.idEquipo;
  }

  // Sub-tabla con partidos entre los empatados
  const idsEmpatados = new Set(empatados.map((p) => p.idEquipo));
  const subPartidos = partidos.filter((pa) =>
    idsEmpatados.has(pa.idLocal) && idsEmpatados.has(pa.idVisitante),
  );

  const subStats = new Map();
  empatados.forEach((p) => {
    subStats.set(p.idEquipo, {
      idEquipo: p.idEquipo,
      Equipo: p.Equipo,
      puntosTotales: 0,
      puntosFavor: 0,
      puntosEnContra: 0,
      diferenciaPuntos: 0,
    });
  });

  subPartidos.forEach((pa) => {
    const local = subStats.get(pa.idLocal);
    const visitante = subStats.get(pa.idVisitante);
    local.puntosFavor += pa.puntosLocal;
    local.puntosEnContra += pa.puntosVisitante;
    visitante.puntosFavor += pa.puntosVisitante;
    visitante.puntosEnContra += pa.puntosLocal;
    if (pa.puntosLocal > pa.puntosVisitante) {
      local.puntosTotales += 3;
    } else if (pa.puntosLocal < pa.puntosVisitante) {
      visitante.puntosTotales += 3;
    } else {
      local.puntosTotales += 1;
      visitante.puntosTotales += 1;
    }
    local.diferenciaPuntos = local.puntosFavor - local.puntosEnContra;
    visitante.diferenciaPuntos = visitante.puntosFavor - visitante.puntosEnContra;
  });

  const subOrdenadas = ordenar([...subStats.values()]);
  const subTop = subOrdenadas[0];
  const subEmpatados = subOrdenadas.filter((p) =>
    p.puntosTotales === subTop.puntosTotales &&
    p.diferenciaPuntos === subTop.diferenciaPuntos &&
    p.puntosFavor === subTop.puntosFavor,
  );

  if (subEmpatados.length === 1) {
    return subTop.idEquipo;
  }

  // Desempate final: orden alfabético por nombre (determinista)
  subEmpatados.sort((a, b) => (a.Equipo?.nombre || '').localeCompare(b.Equipo?.nombre || ''));
  return subEmpatados[0].idEquipo;
};

// POST /ligas/:id/finalizar
// Cierra la liga: estado='finalizada', determina ganador olímpico,
// incrementa torneosJugados (todo plantel) y torneosGanados (plantel del ganador).
const finalizar = async (req, res) => {
  const idLiga = Number(req.params.id);
  let t;

  try {
    const liga = await Liga.findByPk(idLiga);
    if (!liga) {
      return res.status(404).json({ error: 'Liga no encontrada' });
    }
    if (liga.estado === 'finalizada') {
      return res.status(409).json({ error: 'La liga ya está finalizada' });
    }

    const pendientes = await Partido.findAll({
      where: { idLiga, puntosLocal: { [Op.is]: null } },
      attributes: ['idPartido', 'fecha', 'idLocal', 'idVisitante'],
    });
    if (pendientes.length > 0) {
      return res.status(409).json({
        error: `No se puede finalizar: hay ${pendientes.length} partido(s) pendiente(s). Cargá los resultados primero.`,
        pendientes,
      });
    }

    const participaciones = await Participacion.findAll({
      where: { idLiga },
      include: [{ model: Equipo, attributes: ['idEquipo', 'nombre'] }],
    });

    if (participaciones.length === 0) {
      return res.status(409).json({ error: 'La liga no tiene equipos inscriptos' });
    }

    const partidos = await Partido.findAll({
      where: { idLiga, puntosLocal: { [Op.not]: null } },
      attributes: ['idLocal', 'idVisitante', 'puntosLocal', 'puntosVisitante'],
    });

    // Si la liga tiene playoffs, el campeón es el ganador de la final;
    // si no, se usa el método olímpico sobre la fase de liga.
    const final = await Partido.findOne({ where: { idLiga, fase: 'final' } });
    const idGanador = final
      ? (final.puntosLocal > final.puntosVisitante ? final.idLocal : final.idVisitante)
      : determinarGanadorOlimpico(participaciones, partidos);

    const plantel = await Plantel.findAll({ where: { idLiga } });

    t = await sequelize.transaction();

    await liga.update({ estado: 'finalizada' }, { transaction: t });

    const idsTodos = plantel.map((p) => p.idJugador);
    const idsGanadores = plantel.filter((p) => p.idEquipo === idGanador).map((p) => p.idJugador);

    if (idsTodos.length > 0) {
      await Jugador.increment(
        { torneosJugados: 1 },
        { where: { idJugador: { [Op.in]: idsTodos } }, transaction: t },
      );
    }
    if (idsGanadores.length > 0) {
      await Jugador.increment(
        { torneosGanados: 1 },
        { where: { idJugador: { [Op.in]: idsGanadores } }, transaction: t },
      );
    }

    await t.commit();
    t = null;

    const ganador = participaciones.find((p) => p.idEquipo === idGanador);
    res.json({
      liga: await Liga.findByPk(idLiga, { include: INCLUDE_CATALOGOS }),
      ganador: ganador ? { idEquipo: ganador.idEquipo, nombre: ganador.Equipo?.nombre } : null,
      jugadoresActualizados: idsTodos.length,
      jugadoresGanadores: idsGanadores.length,
    });
  } catch (error) {
    if (t) await t.rollback();
    console.error('Error al finalizar liga:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// ---------------------------------------------------------------------------
// Fase de liga (round-robin) y playoffs
// ---------------------------------------------------------------------------

const fixtureSchema = z.object({
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { message: 'Formato de fecha inválido (YYYY-MM-DD)' }),
  hora: z.string().regex(/^\d{2}:\d{2}$/, { message: 'Formato de hora inválido (HH:MM)' }),
  idEstadio: z.number().int().positive({ message: 'idEstadio debe ser un entero positivo' }),
  diasEntreFechas: z.number().int().min(1).max(60).default(7),
}).strict();

const playoffsSchema = z.object({
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { message: 'Formato de fecha inválido (YYYY-MM-DD)' }),
  hora: z.string().regex(/^\d{2}:\d{2}$/, { message: 'Formato de hora inválido (HH:MM)' }),
  idEstadio: z.number().int().positive({ message: 'idEstadio debe ser un entero positivo' }),
}).strict();

// Round-robin a una rueda (método del círculo) con balance local/visitante.
// Devuelve un array de rondas; cada ronda es un array de { local, visitante } (idEquipo).
const generarRoundRobin = (equipoIds) => {
  const arr = [...equipoIds];
  if (arr.length % 2 !== 0) arr.push(null); // bye para cantidad impar
  const n = arr.length;
  const rondas = [];
  for (let r = 0; r < n - 1; r++) {
    const ronda = [];
    for (let i = 0; i < n / 2; i++) {
      const a = arr[i];
      const b = arr[n - 1 - i];
      if (a !== null && b !== null) {
        // alternar local/visitante por ronda para balancear mitad y mitad
        ronda.push(r % 2 === 0 ? { local: a, visitante: b } : { local: b, visitante: a });
      }
    }
    rondas.push(ronda);
    arr.splice(1, 0, arr.pop()); // rotar dejando fijo arr[0]
  }
  return rondas;
};

const sumarDias = (fechaStr, dias) => {
  const d = new Date(`${fechaStr}T00:00:00`);
  d.setDate(d.getDate() + dias);
  return d.toISOString().slice(0, 10);
};

// Sembrado por la tabla (mismo criterio que la clasificación).
const ordenarPorTabla = (participaciones) => [...participaciones].sort((a, b) =>
  b.puntosTotales - a.puntosTotales ||
  b.diferenciaPuntos - a.diferenciaPuntos ||
  b.puntosFavor - a.puntosFavor);

// Empareja sembrados (idEquipo en orden 1..N) según la cantidad de clasificados.
// Devuelve { fase, llaves: [{ ordenLlave, local, visitante }] } o null si no alcanza.
const armarBracketInicial = (seeds) => {
  const s = (i) => seeds[i - 1]; // 1-indexado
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
};

// POST /ligas/:id/fixture — genera la fase de liga (todos contra todos a una rueda).
const generarFaseLiga = async (req, res) => {
  const validation = fixtureSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({ errors: validation.error.errors });
  }
  const { fecha, hora, idEstadio, diasEntreFechas } = validation.data;
  const idLiga = Number(req.params.id);
  let t;

  try {
    const liga = await Liga.findByPk(idLiga);
    if (!liga) return res.status(404).json({ error: 'Liga no encontrada' });
    if (liga.estado !== 'activa') return res.status(409).json({ error: 'La liga está finalizada' });

    const estadio = await Estadio.findByPk(idEstadio);
    if (!estadio) return res.status(400).json({ error: 'El estadio especificado no existe' });

    const conResultado = await Partido.count({ where: { idLiga, puntosLocal: { [Op.not]: null } } });
    if (conResultado > 0) {
      return res.status(409).json({ error: 'La liga ya tiene resultados cargados; no se puede regenerar el fixture' });
    }

    const participaciones = await Participacion.findAll({ where: { idLiga }, attributes: ['idEquipo'] });
    if (participaciones.length < 2) {
      return res.status(409).json({ error: 'Se necesitan al menos 2 equipos inscriptos para generar el fixture' });
    }

    const rondas = generarRoundRobin(participaciones.map((p) => p.idEquipo));

    t = await sequelize.transaction();
    await Partido.destroy({ where: { idLiga }, transaction: t }); // limpia partidos pendientes previos
    const aCrear = [];
    let fechaRonda = fecha;
    rondas.forEach((ronda) => {
      ronda.forEach((m) => {
        aCrear.push({
          idLiga, fecha: fechaRonda, hora, idEstadio,
          idLocal: m.local, idVisitante: m.visitante,
          puntosLocal: null, puntosVisitante: null, fase: 'liga',
        });
      });
      fechaRonda = sumarDias(fechaRonda, diasEntreFechas);
    });
    await Partido.bulkCreate(aCrear, { transaction: t });
    await t.commit();
    t = null;

    res.status(201).json({ message: 'Fase de liga generada', partidos: aCrear.length, rondas: rondas.length });
  } catch (error) {
    if (t) await t.rollback();
    console.error('Error al generar fase de liga:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// POST /ligas/:id/playoffs — genera la primera ronda de playoffs según la tabla.
const generarPlayoffs = async (req, res) => {
  const validation = playoffsSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({ errors: validation.error.errors });
  }
  const { fecha, hora, idEstadio } = validation.data;
  const idLiga = Number(req.params.id);

  try {
    const liga = await Liga.findByPk(idLiga);
    if (!liga) return res.status(404).json({ error: 'Liga no encontrada' });
    if (liga.estado !== 'activa') return res.status(409).json({ error: 'La liga está finalizada' });

    const estadio = await Estadio.findByPk(idEstadio);
    if (!estadio) return res.status(400).json({ error: 'El estadio especificado no existe' });

    const yaHayPlayoffs = await Partido.count({ where: { idLiga, fase: { [Op.ne]: 'liga' } } });
    if (yaHayPlayoffs > 0) return res.status(409).json({ error: 'Los playoffs ya fueron generados' });

    const partidosLiga = await Partido.findAll({ where: { idLiga, fase: 'liga' } });
    if (partidosLiga.length === 0) {
      return res.status(409).json({ error: 'Primero generá la fase de liga' });
    }
    const pendientes = partidosLiga.filter((p) => p.puntosLocal === null);
    if (pendientes.length > 0) {
      return res.status(409).json({ error: `La fase de liga no terminó: faltan ${pendientes.length} partido(s) por jugar` });
    }

    const participaciones = await Participacion.findAll({ where: { idLiga } });
    const seeds = ordenarPorTabla(participaciones).map((p) => p.idEquipo);
    const bracket = armarBracketInicial(seeds);
    if (!bracket) return res.status(409).json({ error: 'No hay suficientes equipos para armar los playoffs' });

    const aCrear = bracket.llaves.map((ll) => ({
      idLiga, fecha, hora, idEstadio,
      idLocal: ll.local, idVisitante: ll.visitante,
      puntosLocal: null, puntosVisitante: null,
      fase: bracket.fase, ordenLlave: ll.ordenLlave,
    }));
    await Partido.bulkCreate(aCrear);

    res.status(201).json({ message: 'Playoffs generados', fase: bracket.fase, partidos: aCrear.length });
  } catch (error) {
    console.error('Error al generar playoffs:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

module.exports = { getAll, getActiva, getById, create, update, destroy, clonar, finalizar, generarFaseLiga, generarPlayoffs };

const generarFixtureSchema = z.object({
  fechaInicio: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { message: 'fechaInicio debe ser YYYY-MM-DD' }).optional(),
  horaDefault: z.string().regex(/^\d{2}:\d{2}$/, { message: 'horaDefault debe ser HH:MM' }).optional(),
  lugarDefault: z.string().min(1).max(255).optional(),
  diasEntreFechas: z.number().int().min(1).max(365).optional(),
}).strict();

// POST /ligas/:id/fixture
// Genera el fixture de todos contra todos. Si ya hay partidos para la liga, los elimina y recrea.
// Acepta body opcional con defaults para fecha de inicio, hora, lugar y días entre fechas.
const generarFixture = async (req, res) => {
  const validation = generarFixtureSchema.safeParse(req.body || {});
  if (!validation.success) {
    return res.status(400).json({ errors: validation.error.errors });
  }
  const {
    fechaInicio,
    horaDefault = '00:00',
    lugarDefault = 'A definir',
    diasEntreFechas = 7,
  } = validation.data;

  const idLiga = Number(req.params.id);
  let t;
  let responseData;

  try {
    t = await sequelize.transaction();

    // Lookup Liga dentro de la TX: con MySQL REPEATABLE READ el snapshot evita
    // race condition entre el check de estado y las escrituras posteriores.
    const liga = await Liga.findByPk(idLiga, { transaction: t });
    if (!liga) {
      return res.status(404).json({ error: 'Liga no encontrada' });
    }

    if (liga.estado === 'finalizada') {
      return res.status(409).json({ error: 'No se puede generar fixture de una liga finalizada' });
    }

    const participaciones = await Participacion.findAll({ where: { idLiga }, transaction: t });
    const equiposParticipantes = participaciones.map((p) => p.idEquipo);

    if (equiposParticipantes.length < 2) {
      return res.status(400).json({ error: 'Se necesitan al menos 2 equipos para generar un fixture' });
    }

    const partidosJugados = await Partido.count({
      where: { idLiga, [Op.or]: [{ puntosLocal: { [Op.not]: null } }, { puntosVisitante: { [Op.not]: null } }] },
      transaction: t,
    });

    if (partidosJugados > 0) {
      return res.status(409).json({ error: 'No se puede regenerar el fixture porque ya existen partidos con resultados.' });
    }

    // Limpiar partidos existentes para la liga
    await Partido.destroy({ where: { idLiga }, transaction: t });

    // Algoritmo Round-Robin (Berger / Polygon). Si la cantidad de equipos es impar,
    // se añade un dummy (null) que produce un bye en cada ronda; el equipo en posición
    // 0 se mantiene fijo y los demás rotan, distribuyendo los byes equitativamente.
    const rondaEquipos = [...equiposParticipantes];
    if (rondaEquipos.length % 2 !== 0) {
      rondaEquipos.push(null);
    }

    const totalFechas = rondaEquipos.length - 1;
    const mitad = rondaEquipos.length / 2;
    const nuevosPartidos = [];

    // 'T00:00:00Z' fuerza UTC para que la fecha no dependa del timezone del servidor
    const fechaDate = fechaInicio ? new Date(fechaInicio + 'T00:00:00Z') : new Date();
    // hora viene como 'HH:MM'; el modelo Partido espera 'HH:MM:SS'
    const horaConSegundos = horaDefault.length === 5 ? `${horaDefault}:00` : horaDefault;

    for (let i = 0; i < totalFechas; i++) {
      for (let j = 0; j < mitad; j++) {
        const local = rondaEquipos[j];
        const visitante = rondaEquipos[rondaEquipos.length - 1 - j];

        // Si ninguno es el dummy (libre)
        if (local !== null && visitante !== null) {
          nuevosPartidos.push({
            idLiga,
            idLocal: local,
            idVisitante: visitante,
            fecha: fechaDate.toISOString().slice(0, 10),
            hora: horaConSegundos,
            lugar: lugarDefault,
          });
        }
      }

      // Rotar equipos (mantener índice 0 fijo)
      rondaEquipos.splice(1, 0, rondaEquipos.pop());

      // Incrementar fecha por defecto
      fechaDate.setUTCDate(fechaDate.getUTCDate() + diasEntreFechas);
    }

    await Partido.bulkCreate(nuevosPartidos, { transaction: t });
    await t.commit();
    t = null;

    responseData = { message: 'Fixture generado correctamente', partidosGenerados: nuevosPartidos.length };
  } catch (error) {
    console.error('Error al generar fixture:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  } finally {
    if (t) await t.rollback();
  }

  if (responseData) res.status(201).json(responseData);
};

module.exports = { getAll, getActiva, getById, create, update, destroy, clonar, finalizar, generarFixture };
