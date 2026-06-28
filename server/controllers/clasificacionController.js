const { z } = require('zod');
const { fn, col } = require('sequelize');
const { Participacion, Equipo, Liga, EstadisticaJugadorPartido, Partido, Jugador } = require('../models');

const querySchema = z.object({
  idLiga: z.string()
    .regex(/^\d+$/, { message: 'idLiga debe ser un entero positivo' })
    .transform(Number)
    .refine((n) => n > 0, { message: 'idLiga debe ser un entero positivo' }),
}).strict();

// Stats que se rankean (positivas). Top jugadores de la liga por cada una.
const STATS_RANKING = ['puntos', 'rebotes', 'asistencias'];

const getClasificacion = async (req, res) => {
  const validation = querySchema.safeParse(req.query);
  if (!validation.success) {
    return res.status(400).json({ errors: validation.error.errors });
  }

  const { idLiga } = validation.data;

  try {
    const liga = await Liga.findByPk(idLiga, { attributes: ['idLiga', 'nombre', 'estado'] });
    if (!liga) {
      return res.status(404).json({ error: 'Liga no encontrada' });
    }

    const participaciones = await Participacion.findAll({
      where: { idLiga },
      include: [{ model: Equipo, attributes: ['idEquipo', 'nombre', 'entrenador'] }],
      order: [
        ['puntosTotales', 'DESC'],
        ['diferenciaPuntos', 'DESC'],
        ['puntosFavor', 'DESC'],
      ],
    });

    const tabla = participaciones.map((p, index) => {
      const row = p.toJSON();
      return {
        posicion: index + 1,
        idEquipo: row.Equipo.idEquipo,
        nombre: row.Equipo.nombre,
        puntosTotales: row.puntosTotales,
        PJ: row.partidosJugados,
        PG: row.partidosGanados,
        PE: row.partidosEmpatados,
        PP: row.partidosPerdidos,
        tantosFavor: row.puntosFavor,
        tantosEnContra: row.puntosEnContra,
        diferenciaPuntos: row.diferenciaPuntos,
      };
    });

    res.json({ liga, tabla });
  } catch (error) {
    console.error('Error al obtener clasificación:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// GET /clasificacion/rankings?idLiga= — top jugadores de la liga por stat
// (puntos, rebotes, asistencias). Agrega EstadisticaJugadorPartido por jugador
// sobre los partidos de la liga (incluye fase de liga y playoffs).
const getRankings = async (req, res) => {
  const validation = querySchema.safeParse(req.query);
  if (!validation.success) {
    return res.status(400).json({ errors: validation.error.errors });
  }

  const { idLiga } = validation.data;

  try {
    const liga = await Liga.findByPk(idLiga, { attributes: ['idLiga', 'nombre', 'estado'] });
    if (!liga) {
      return res.status(404).json({ error: 'Liga no encontrada' });
    }

    const filas = await EstadisticaJugadorPartido.findAll({
      attributes: [
        'idJugador',
        ...STATS_RANKING.map((s) => [fn('SUM', col(`EstadisticaJugadorPartido.${s}`)), s]),
      ],
      include: [
        { model: Partido, attributes: [], where: { idLiga }, required: true },
        { model: Jugador, attributes: ['nombre', 'apellido'], required: true },
      ],
      group: ['EstadisticaJugadorPartido.idJugador', 'Jugador.idJugador'],
      raw: true,
    });

    const jugadores = filas.map((r) => ({
      idJugador: r.idJugador,
      nombre: r['Jugador.nombre'],
      apellido: r['Jugador.apellido'],
      ...Object.fromEntries(STATS_RANKING.map((s) => [s, Number(r[s]) || 0])),
    }));

    const rankings = {};
    STATS_RANKING.forEach((s) => {
      rankings[s] = [...jugadores]
        .filter((j) => j[s] > 0)
        .sort((a, b) => b[s] - a[s])
        .slice(0, 50)
        .map((j) => ({ idJugador: j.idJugador, nombre: j.nombre, apellido: j.apellido, valor: j[s] }));
    });

    res.json({ liga, rankings });
  } catch (error) {
    console.error('Error al obtener rankings:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

module.exports = { getClasificacion, getRankings };
