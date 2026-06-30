const { z } = require('zod');
const { Op } = require('sequelize');
const { Temporada } = require('../models');

const temporadaCreateSchema = z.object({
  nombre: z.string().min(1, { message: 'El nombre es requerido' }).max(100),
  anio: z.number().int().min(1900, { message: 'Año inválido' }).max(2200, { message: 'Año inválido' }).nullable().optional(),
}).strict();

const temporadaUpdateSchema = z.object({
  nombre: z.string().min(1, { message: 'El nombre es requerido' }).max(100).optional(),
  anio: z.number().int().min(1900, { message: 'Año inválido' }).max(2200, { message: 'Año inválido' }).nullable().optional(),
}).strict();

const getAll = async (req, res) => {
  try {
    const temporadas = await Temporada.findAll({ order: [['anio', 'DESC'], ['nombre', 'ASC']] });
    res.json(temporadas);
  } catch (error) {
    console.error('Error al obtener temporadas:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const getById = async (req, res) => {
  try {
    const temporada = await Temporada.findByPk(req.params.id);
    if (!temporada) {
      return res.status(404).json({ error: 'Temporada no encontrada' });
    }
    res.json(temporada);
  } catch (error) {
    console.error('Error al obtener temporada:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const create = async (req, res) => {
  const validation = temporadaCreateSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({ errors: validation.error.errors });
  }
  try {
    const existe = await Temporada.findOne({ where: { nombre: validation.data.nombre } });
    if (existe) {
      return res.status(409).json({ error: 'Ya existe una temporada con ese nombre' });
    }
    const temporada = await Temporada.create(validation.data);
    res.status(201).json(temporada);
  } catch (error) {
    console.error('Error al crear temporada:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const update = async (req, res) => {
  const validation = temporadaUpdateSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({ errors: validation.error.errors });
  }

  if (Object.keys(validation.data).length === 0) {
    return res.status(400).json({ error: 'Debe proporcionar al menos un campo para actualizar' });
  }

  try {
    const temporada = await Temporada.findByPk(req.params.id);
    if (!temporada) {
      return res.status(404).json({ error: 'Temporada no encontrada' });
    }
    if (validation.data.nombre) {
      const duplicado = await Temporada.findOne({
        where: { nombre: validation.data.nombre, idTemporada: { [Op.ne]: temporada.idTemporada } },
      });
      if (duplicado) {
        return res.status(409).json({ error: 'Ya existe una temporada con ese nombre' });
      }
    }
    await temporada.update(validation.data);
    res.json(temporada);
  } catch (error) {
    console.error('Error al actualizar temporada:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const destroy = async (req, res) => {
  try {
    const temporada = await Temporada.findByPk(req.params.id);
    if (!temporada) {
      return res.status(404).json({ error: 'Temporada no encontrada' });
    }
    await temporada.destroy();
    res.json({ message: 'Temporada eliminada correctamente' });
  } catch (error) {
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(409).json({
        error: 'No se puede eliminar la temporada: tiene ligas asociadas.',
      });
    }
    console.error('Error al eliminar temporada:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

module.exports = { getAll, getById, create, update, destroy };
