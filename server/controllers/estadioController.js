const { z } = require('zod');
const { Estadio } = require('../models');

const estadioCreateSchema = z.object({
  nombre: z.string().min(1, { message: 'El nombre es requerido' }).max(120),
  direccion: z.string().max(255).nullable().optional(),
}).strict();

const estadioUpdateSchema = z.object({
  nombre: z.string().min(1, { message: 'El nombre es requerido' }).max(120).optional(),
  direccion: z.string().max(255).nullable().optional(),
}).strict();

const getAll = async (req, res) => {
  try {
    const estadios = await Estadio.findAll({ order: [['nombre', 'ASC']] });
    res.json(estadios);
  } catch (error) {
    console.error('Error al obtener estadios:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const getById = async (req, res) => {
  try {
    const estadio = await Estadio.findByPk(req.params.id);
    if (!estadio) {
      return res.status(404).json({ error: 'Estadio no encontrado' });
    }
    res.json(estadio);
  } catch (error) {
    console.error('Error al obtener estadio:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const create = async (req, res) => {
  const validation = estadioCreateSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({ errors: validation.error.errors });
  }
  try {
    const estadio = await Estadio.create(validation.data);
    res.status(201).json(estadio);
  } catch (error) {
    console.error('Error al crear estadio:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const update = async (req, res) => {
  const validation = estadioUpdateSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({ errors: validation.error.errors });
  }

  if (Object.keys(validation.data).length === 0) {
    return res.status(400).json({ error: 'Debe proporcionar al menos un campo para actualizar' });
  }

  try {
    const estadio = await Estadio.findByPk(req.params.id);
    if (!estadio) {
      return res.status(404).json({ error: 'Estadio no encontrado' });
    }
    await estadio.update(validation.data);
    res.json(estadio);
  } catch (error) {
    console.error('Error al actualizar estadio:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const destroy = async (req, res) => {
  try {
    const estadio = await Estadio.findByPk(req.params.id);
    if (!estadio) {
      return res.status(404).json({ error: 'Estadio no encontrado' });
    }
    await estadio.destroy();
    res.json({ message: 'Estadio eliminado correctamente' });
  } catch (error) {
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(409).json({
        error: 'No se puede eliminar el estadio: tiene partidos asociados.',
      });
    }
    console.error('Error al eliminar estadio:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

module.exports = { getAll, getById, create, update, destroy };
