const { z } = require('zod');
const { Jugador, Plantel, Equipo, Liga } = require('../models');

const jugadorCreateSchema = z.object({
  nombre: z.string().min(1, { message: 'El nombre es requerido' }).max(255),
  apellido: z.string().min(1, { message: 'El apellido es requerido' }).max(255),
  categoria: z.string().min(1, { message: 'La categoría es requerida' }).max(100),
}).strict();

const jugadorUpdateSchema = z.object({
  nombre: z.string().min(1, { message: 'El nombre es requerido' }).max(255).optional(),
  apellido: z.string().min(1, { message: 'El apellido es requerido' }).max(255).optional(),
  categoria: z.string().min(1, { message: 'La categoría es requerida' }).max(100).optional(),
}).strict();

const getAll = async (req, res) => {
  try {
    const { sort, order, equipo, categoria } = req.query;

    const where = {};
    if (categoria) {
      const categoriasPermitidas = ['Mayores', 'U19', 'U17', 'Juvenil'];
      if (!categoriasPermitidas.includes(categoria)) {
        return res.status(400).json({ error: 'Categoria no valida. Valores permitidos: Mayores, U19, U17, Juvenil' });
      }
      where.categoria = categoria;
    }

    // Build Plantel include with optional filters
    const plantelInclude = {
      model: Plantel,
      required: !!equipo,
      include: [],
    };

    // Nota: en feat/71 Liga pasó a FK (idTemporada); ya no existe la columna
    // string `temporada`, así que el filtro por temporada por nombre se retira
    // acá (vuelve como filtro por FK más arriba en el stack del epic).
    const ligaInclude = {
      model: Liga,
      attributes: ['idLiga', 'nombre', 'estado'],
    };

    const equipoInclude = {
      model: Equipo,
      attributes: ['idEquipo', 'nombre'],
    };
    if (equipo) {
      const equipoId = parseInt(equipo, 10);
      if (isNaN(equipoId)) return res.status(400).json({ error: 'equipo debe ser un entero positivo' });
      equipoInclude.where = { idEquipo: equipoId };
    }

    plantelInclude.include = [ligaInclude, equipoInclude];

    const allowedSortFields = ['nombre', 'apellido', 'categoria', 'torneosJugados'];
    const sortField = allowedSortFields.includes(sort) ? sort : 'apellido';
    const sortOrder = order && order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    // Tie-break: idJugador ASC garantiza orden estable cuando el sortField
    // tiene empates (ej. dos jugadores con mismo apellido). Sin esto, el orden
    // queda al criterio del motor DB y puede variar entre requests.
    const jugadores = await Jugador.findAll({
      where,
      include: [plantelInclude],
      order: [[sortField, sortOrder], ['idJugador', 'ASC']],
      distinct: true,
    });
    res.json(jugadores);
  } catch (error) {
    console.error('Error al obtener jugadores:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const getById = async (req, res) => {
  try {
    const jugador = await Jugador.findByPk(req.params.id, {
      include: [
        {
          model: Plantel,
          include: [
            { model: Liga, attributes: ['idLiga', 'nombre', 'estado'] },
            { model: Equipo, attributes: ['idEquipo', 'nombre'] },
          ],
        },
      ],
    });
    if (!jugador) {
      return res.status(404).json({ error: 'Jugador no encontrado' });
    }
    res.json(jugador);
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
    res.status(201).json(jugador);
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
    res.json(jugador);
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
