const { z } = require('zod');
const { Op } = require('sequelize');
const { Participacion, Equipo, Liga, Partido } = require('../models');

const inscribirSchema = z.object({
  idEquipo: z.number().int().positive({ message: 'idEquipo debe ser un entero positivo' }),
}).strict();

const getByLiga = async (req, res) => {
  try {
    const liga = await Liga.findByPk(req.params.id);
    if (!liga) {
      return res.status(404).json({ error: 'Liga no encontrada' });
    }
    const participaciones = await Participacion.findAll({
      where: { idLiga: req.params.id },
      include: [{ model: Equipo, attributes: ['idEquipo', 'nombre', 'entrenador'] }],
      order: [['idEquipo', 'ASC']],
    });
    res.json(participaciones);
  } catch (error) {
    console.error('Error al obtener participaciones:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const inscribir = async (req, res) => {
  const validation = inscribirSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({ errors: validation.error.errors });
  }

  const idLiga = Number(req.params.id);
  const { idEquipo } = validation.data;

  try {
    const liga = await Liga.findByPk(idLiga);
    if (!liga) {
      return res.status(404).json({ error: 'Liga no encontrada' });
    }
    if (liga.estado !== 'activa') {
      return res.status(409).json({ error: 'No se pueden inscribir equipos en una liga finalizada' });
    }

    const equipo = await Equipo.findByPk(idEquipo);
    if (!equipo) {
      return res.status(404).json({ error: 'Equipo no encontrado' });
    }

    const yaInscripto = await Participacion.findOne({ where: { idLiga, idEquipo } });
    if (yaInscripto) {
      return res.status(409).json({ error: 'El equipo ya está inscripto en esta liga' });
    }

    const participacion = await Participacion.create({ idLiga, idEquipo });
    const conEquipo = await Participacion.findOne({
      where: { idLiga, idEquipo },
      include: [{ model: Equipo, attributes: ['idEquipo', 'nombre', 'entrenador'] }],
    });
    res.status(201).json(conEquipo);
  } catch (error) {
    console.error('Error al inscribir equipo:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const desinscribir = async (req, res) => {
  const idLiga = Number(req.params.id);
  const idEquipo = Number(req.params.idEquipo);

  if (!Number.isInteger(idEquipo) || idEquipo <= 0) {
    return res.status(400).json({ error: 'idEquipo debe ser un entero positivo' });
  }

  try {
    const liga = await Liga.findByPk(idLiga);
    if (!liga) {
      return res.status(404).json({ error: 'Liga no encontrada' });
    }
    if (liga.estado !== 'activa') {
      return res.status(409).json({ error: 'No se puede desinscribir un equipo de una liga finalizada' });
    }

    const participacion = await Participacion.findOne({ where: { idLiga, idEquipo } });
    if (!participacion) {
      return res.status(404).json({ error: 'El equipo no está inscripto en esta liga' });
    }

    // Bloqueo con cualquier partido (jugado o pendiente):
    // - jugados: la Participacion contiene historial irrecuperable si se borra (CASCADE)
    // - pendientes: quedarían partidos huérfanos en una liga donde el equipo
    //   ya no figura como Participacion (inconsistencia referencial lógica)
    const partidos = await Partido.count({
      where: {
        idLiga,
        [Op.or]: [{ idLocal: idEquipo }, { idVisitante: idEquipo }],
      },
    });
    if (partidos > 0) {
      return res.status(409).json({
        error: `No se puede desinscribir: el equipo tiene ${partidos} partido(s) en esta liga. Eliminá los partidos primero.`,
      });
    }

    await participacion.destroy();
    res.json({ message: 'Equipo desinscripto correctamente' });
  } catch (error) {
    console.error('Error al desinscribir equipo:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

module.exports = { getByLiga, inscribir, desinscribir };
