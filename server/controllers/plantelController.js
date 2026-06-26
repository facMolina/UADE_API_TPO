const { z } = require('zod');
const { Plantel, Participacion, Equipo, Jugador, Liga } = require('../models');

const agregarSchema = z.object({
  idJugador: z.number().int().positive({ message: 'idJugador debe ser un entero positivo' }),
  idEquipo: z.number().int().positive({ message: 'idEquipo debe ser un entero positivo' }),
  numero: z.number().int().min(0, { message: 'El dorsal debe estar entre 0 y 99' }).max(99, { message: 'El dorsal debe estar entre 0 y 99' }).nullable().optional(),
}).strict();

const actualizarSchema = z.object({
  numero: z.number().int().min(0, { message: 'El dorsal debe estar entre 0 y 99' }).max(99, { message: 'El dorsal debe estar entre 0 y 99' }).nullable(),
}).strict();

const JUGADOR_ATTRS = ['idJugador', 'nombre', 'apellido', 'posicion'];

const getByLiga = async (req, res) => {
  try {
    const liga = await Liga.findByPk(req.params.id);
    if (!liga) {
      return res.status(404).json({ error: 'Liga no encontrada' });
    }
    const plantel = await Plantel.findAll({
      where: { idLiga: req.params.id },
      include: [
        { model: Jugador, attributes: JUGADOR_ATTRS },
        { model: Equipo, attributes: ['idEquipo', 'nombre'] },
      ],
      order: [['idEquipo', 'ASC'], ['idJugador', 'ASC']],
    });
    res.json(plantel);
  } catch (error) {
    console.error('Error al obtener plantel:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const agregar = async (req, res) => {
  const validation = agregarSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({ errors: validation.error.errors });
  }

  const idLiga = Number(req.params.id);
  const { idJugador, idEquipo, numero } = validation.data;

  try {
    const liga = await Liga.findByPk(idLiga);
    if (!liga) {
      return res.status(404).json({ error: 'Liga no encontrada' });
    }
    if (liga.estado !== 'activa') {
      return res.status(409).json({ error: 'No se pueden modificar planteles de una liga finalizada' });
    }

    const jugador = await Jugador.findByPk(idJugador);
    if (!jugador) {
      return res.status(404).json({ error: 'Jugador no encontrado' });
    }

    // El equipo debe tener Participacion en esta liga
    const participacion = await Participacion.findOne({ where: { idLiga, idEquipo } });
    if (!participacion) {
      return res.status(409).json({ error: 'El equipo no está inscripto en esta liga' });
    }

    // El jugador no puede estar ya en otro equipo de esta liga (PK compuesta lo evita,
    // pero validamos antes para devolver un 409 claro)
    const yaEnLiga = await Plantel.findOne({ where: { idLiga, idJugador } });
    if (yaEnLiga) {
      return res.status(409).json({
        error: `El jugador ya está en el plantel del equipo ${yaEnLiga.idEquipo} en esta liga`,
      });
    }

    await Plantel.create({ idLiga, idJugador, idEquipo, numero: numero ?? null });
    const creado = await Plantel.findOne({
      where: { idLiga, idJugador },
      include: [
        { model: Jugador, attributes: JUGADOR_ATTRS },
        { model: Equipo, attributes: ['idEquipo', 'nombre'] },
      ],
    });
    res.status(201).json(creado);
  } catch (error) {
    console.error('Error al agregar jugador al plantel:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const actualizar = async (req, res) => {
  const validation = actualizarSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({ errors: validation.error.errors });
  }

  const idLiga = Number(req.params.id);
  const idJugador = Number(req.params.idJugador);

  if (!Number.isInteger(idJugador) || idJugador <= 0) {
    return res.status(400).json({ error: 'idJugador debe ser un entero positivo' });
  }

  try {
    const liga = await Liga.findByPk(idLiga);
    if (!liga) {
      return res.status(404).json({ error: 'Liga no encontrada' });
    }
    if (liga.estado !== 'activa') {
      return res.status(409).json({ error: 'No se pueden modificar planteles de una liga finalizada' });
    }

    const entry = await Plantel.findOne({ where: { idLiga, idJugador } });
    if (!entry) {
      return res.status(404).json({ error: 'El jugador no está en el plantel de esta liga' });
    }

    await entry.update({ numero: validation.data.numero });
    const actualizado = await Plantel.findOne({
      where: { idLiga, idJugador },
      include: [
        { model: Jugador, attributes: JUGADOR_ATTRS },
        { model: Equipo, attributes: ['idEquipo', 'nombre'] },
      ],
    });
    res.json(actualizado);
  } catch (error) {
    console.error('Error al actualizar el dorsal:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const quitar = async (req, res) => {
  const idLiga = Number(req.params.id);
  const idJugador = Number(req.params.idJugador);

  if (!Number.isInteger(idJugador) || idJugador <= 0) {
    return res.status(400).json({ error: 'idJugador debe ser un entero positivo' });
  }

  try {
    const liga = await Liga.findByPk(idLiga);
    if (!liga) {
      return res.status(404).json({ error: 'Liga no encontrada' });
    }
    if (liga.estado !== 'activa') {
      return res.status(409).json({ error: 'No se pueden modificar planteles de una liga finalizada' });
    }

    const entry = await Plantel.findOne({ where: { idLiga, idJugador } });
    if (!entry) {
      return res.status(404).json({ error: 'El jugador no está en el plantel de esta liga' });
    }

    await entry.destroy();
    res.json({ message: 'Jugador quitado del plantel correctamente' });
  } catch (error) {
    console.error('Error al quitar jugador del plantel:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

module.exports = { getByLiga, agregar, actualizar, quitar };
