const { z } = require('zod');
const { Op } = require('sequelize');
const { Categoria } = require('../models');

const categoriaCreateSchema = z.object({
  nombre: z.string().min(1, { message: 'El nombre es requerido' }).max(60),
}).strict();

const categoriaUpdateSchema = z.object({
  nombre: z.string().min(1, { message: 'El nombre es requerido' }).max(60).optional(),
}).strict();

const getAll = async (req, res) => {
  try {
    const categorias = await Categoria.findAll({ order: [['nombre', 'ASC']] });
    res.json(categorias);
  } catch (error) {
    console.error('Error al obtener categorías:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const getById = async (req, res) => {
  try {
    const categoria = await Categoria.findByPk(req.params.id);
    if (!categoria) {
      return res.status(404).json({ error: 'Categoría no encontrada' });
    }
    res.json(categoria);
  } catch (error) {
    console.error('Error al obtener categoría:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const create = async (req, res) => {
  const validation = categoriaCreateSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({ errors: validation.error.errors });
  }
  try {
    const existe = await Categoria.findOne({ where: { nombre: validation.data.nombre } });
    if (existe) {
      return res.status(409).json({ error: 'Ya existe una categoría con ese nombre' });
    }
    const categoria = await Categoria.create(validation.data);
    res.status(201).json(categoria);
  } catch (error) {
    console.error('Error al crear categoría:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const update = async (req, res) => {
  const validation = categoriaUpdateSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({ errors: validation.error.errors });
  }

  if (Object.keys(validation.data).length === 0) {
    return res.status(400).json({ error: 'Debe proporcionar al menos un campo para actualizar' });
  }

  try {
    const categoria = await Categoria.findByPk(req.params.id);
    if (!categoria) {
      return res.status(404).json({ error: 'Categoría no encontrada' });
    }
    if (validation.data.nombre) {
      const duplicado = await Categoria.findOne({
        where: { nombre: validation.data.nombre, idCategoria: { [Op.ne]: categoria.idCategoria } },
      });
      if (duplicado) {
        return res.status(409).json({ error: 'Ya existe una categoría con ese nombre' });
      }
    }
    await categoria.update(validation.data);
    res.json(categoria);
  } catch (error) {
    console.error('Error al actualizar categoría:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const destroy = async (req, res) => {
  try {
    const categoria = await Categoria.findByPk(req.params.id);
    if (!categoria) {
      return res.status(404).json({ error: 'Categoría no encontrada' });
    }
    await categoria.destroy();
    res.json({ message: 'Categoría eliminada correctamente' });
  } catch (error) {
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(409).json({
        error: 'No se puede eliminar la categoría: tiene ligas asociadas.',
      });
    }
    console.error('Error al eliminar categoría:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

module.exports = { getAll, getById, create, update, destroy };
