const { z } = require('zod');
const { fn, col } = require('sequelize');
const { Jugador, Plantel, Equipo, Liga, Temporada, Categoria, EstadisticaJugadorPartido, Partido } = require('../models');

const POSICIONES = ['Base', 'Escolta', 'Alero', 'Ala-Pívot', 'Pívot'];
const STAT_FIELDS = ['puntos', 'rebotes', 'asistencias', 'robos', 'tapones', 'perdidas', 'faltas'];
const round1 = (n) => Math.round(n * 10) / 10;

const jugadorCreateSchema = z.object({
  nombre: z.string().min(1, { message: 'El nombre es requerido' }).max(255),
  apellido: z.string().min(1, { message: 'El apellido es requerido' }).max(255),
  fechaNacimiento: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { message: 'Formato de fecha inválido (YYYY-MM-DD)' }).nullable().optional(),
  altura: z.number().int().min(50, { message: 'Altura inválida' }).max(260, { message: 'Altura inválida' }).nullable().optional(),
  posicion: z.enum(POSICIONES, { message: 'Posición inválida' }).nullable().optional(),
}).strict();

const jugadorUpdateSchema = z.object({
  nombre: z.string().min(1, { message: 'El nombre es requerido' }).max(255).optional(),
  apellido: z.string().min(1, { message: 'El apellido es requerido' }).max(255).optional(),
  fechaNacimiento: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { message: 'Formato de fecha inválido (YYYY-MM-DD)' }).nullable().optional(),
  altura: z.number().int().min(50, { message: 'Altura inválida' }).max(260, { message: 'Altura inválida' }).nullable().optional(),
  posicion: z.enum(POSICIONES, { message: 'Posición inválida' }).nullable().optional(),
}).strict();

const includePlantel = (ligaWhere) => ({
  model: Plantel,
  // required:true es necesario para que el filtro de idCategoria (where anidado
  // en Liga) excluya jugadores sin coincidencia, en vez de devolverlos con
  // Plantel en null (LEFT JOIN externo + INNER JOIN interno no se propaga solo).
  required: !!ligaWhere,
  include: [
    {
      model: Liga,
      attributes: ['idLiga', 'nombre', 'estado'],
      where: ligaWhere,
      include: [
        { model: Temporada, attributes: ['idTemporada', 'nombre', 'anio'] },
        { model: Categoria, as: 'Categoria', attributes: ['idCategoria', 'nombre'] },
      ],
    },
    { model: Equipo, attributes: ['idEquipo', 'nombre'] },
  ],
});

// Edad calculada al vuelo desde fechaNacimiento; no se persiste.
const calcularEdad = (fechaNacimiento) => {
  if (!fechaNacimiento) return null;
  const hoy = new Date();
  const nacimiento = new Date(fechaNacimiento);
  let edad = hoy.getFullYear() - nacimiento.getFullYear();
  const aunNoCumplio = hoy.getMonth() < nacimiento.getMonth() ||
    (hoy.getMonth() === nacimiento.getMonth() && hoy.getDate() < nacimiento.getDate());
  if (aunNoCumplio) edad--;
  return edad;
};

// Historial del jugador (Plantels) ordenado del más reciente al más viejo:
// liga activa primero, luego por año de la temporada DESC (desempate por nombre).
const ordenarPlantels = (plantels = []) => [...plantels].sort((a, b) => {
  const aActiva = a.Liga?.estado === 'activa' ? 1 : 0;
  const bActiva = b.Liga?.estado === 'activa' ? 1 : 0;
  if (aActiva !== bActiva) return bActiva - aActiva;
  const aAnio = a.Liga?.Temporada?.anio ?? -Infinity;
  const bAnio = b.Liga?.Temporada?.anio ?? -Infinity;
  if (aAnio !== bAnio) return bAnio - aAnio;
  return (a.Liga?.Temporada?.nombre || '').localeCompare(b.Liga?.Temporada?.nombre || '');
});

const conEdad = (jugador) => {
  const json = jugador.toJSON();
  return { ...json, Plantels: ordenarPlantels(json.Plantels), edad: calcularEdad(json.fechaNacimiento) };
};

// Totales + promedios + valoracion de un jugador, agregados sobre EstadisticaJugadorPartido.
// Si se pasa idTemporada, solo considera partidos de ligas de esa temporada.
const calcularEstadisticas = async (idJugador, idTemporada) => {
  const include = [];
  if (idTemporada) {
    include.push({
      model: Partido,
      attributes: [],
      required: true,
      include: [{ model: Liga, attributes: [], where: { idTemporada }, required: true }],
    });
  }

  const row = await EstadisticaJugadorPartido.findOne({
    where: { idJugador },
    include,
    attributes: [
      [fn('COUNT', col('EstadisticaJugadorPartido.idPartido')), 'partidosJugados'],
      ...STAT_FIELDS.map((f) => [fn('SUM', col(f)), f]),
    ],
    raw: true,
  });

  const partidosJugados = Number(row?.partidosJugados) || 0;
  const totales = {};
  STAT_FIELDS.forEach((f) => { totales[f] = Number(row?.[f]) || 0; });

  const valoracionTotal = totales.puntos + totales.rebotes + totales.asistencias
    + totales.robos + totales.tapones - totales.perdidas - totales.faltas;

  const promedios = {};
  STAT_FIELDS.forEach((f) => { promedios[f] = partidosJugados > 0 ? round1(totales[f] / partidosJugados) : 0; });

  return {
    partidosJugados,
    totales,
    promedios,
    valoracionTotal,
    valoracionPromedio: partidosJugados > 0 ? round1(valoracionTotal / partidosJugados) : 0,
  };
};

const getAll = async (req, res) => {
  let ligaWhere;
  if (req.query.idCategoria !== undefined) {
    const idCategoria = Number(req.query.idCategoria);
    if (!Number.isInteger(idCategoria) || idCategoria <= 0) {
      return res.status(400).json({ error: 'idCategoria inválido' });
    }
    ligaWhere = { idCategoria };
  }
  try {
    const jugadores = await Jugador.findAll({
      include: [includePlantel(ligaWhere)],
      order: [['nombre', 'ASC'], ['apellido', 'ASC']],
    });
    res.json(jugadores.map(conEdad));
  } catch (error) {
    console.error('Error al obtener jugadores:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const getById = async (req, res) => {
  let idTemporada;
  if (req.query.idTemporada !== undefined) {
    idTemporada = Number(req.query.idTemporada);
    if (!Number.isInteger(idTemporada) || idTemporada <= 0) {
      return res.status(400).json({ error: 'idTemporada inválido' });
    }
  }

  try {
    const jugador = await Jugador.findByPk(req.params.id, {
      include: [includePlantel()],
    });
    if (!jugador) {
      return res.status(404).json({ error: 'Jugador no encontrado' });
    }
    const estadisticas = await calcularEstadisticas(jugador.idJugador, idTemporada);
    res.json({ ...conEdad(jugador), estadisticas });
  } catch (error) {
    console.error('Error al obtener jugador:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const create = async (req, res) => {
  const validation = jugadorCreateSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({ errors: validation.error.errors });
  }
  try {
    const jugador = await Jugador.create(validation.data);
    res.status(201).json(conEdad(jugador));
  } catch (error) {
    console.error('Error al crear jugador:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const update = async (req, res) => {
  const validation = jugadorUpdateSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({ errors: validation.error.errors });
  }

  if (Object.keys(validation.data).length === 0) {
    return res.status(400).json({ error: 'Debe proporcionar al menos un campo para actualizar' });
  }

  try {
    const jugador = await Jugador.findByPk(req.params.id);
    if (!jugador) {
      return res.status(404).json({ error: 'Jugador no encontrado' });
    }
    await jugador.update(validation.data);
    res.json(conEdad(jugador));
  } catch (error) {
    console.error('Error al actualizar jugador:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const destroy = async (req, res) => {
  try {
    const jugador = await Jugador.findByPk(req.params.id);
    if (!jugador) {
      return res.status(404).json({ error: 'Jugador no encontrado' });
    }
    await jugador.destroy();
    res.json({ message: 'Jugador eliminado correctamente' });
  } catch (error) {
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(409).json({
        error: 'No se puede eliminar el jugador: está inscripto en una o más ligas. Retiralo del plantel primero.',
      });
    }
    console.error('Error al eliminar jugador:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

module.exports = { getAll, getById, create, update, destroy };
