const { z } = require('zod');
const { Participacion, Equipo, Liga } = require('../models');

const querySchema = z.object({
  idLiga: z.string()
    .regex(/^\d+$/, { message: 'idLiga debe ser un entero positivo' })
    .transform(Number)
    .refine((n) => n > 0, { message: 'idLiga debe ser un entero positivo' }),
}).strict();

const getClasificacion = async (req, res) => {
  const validation = querySchema.safeParse(req.query);
  if (!validation.success) {
    return res.status(400).json({ errors: validation.error.errors });
  }

  const { idLiga } = validation.data;

  try {
    const liga = await Liga.findByPk(idLiga, { attributes: ['idLiga', 'nombre', 'temporada', 'estado'] });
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

module.exports = { getClasificacion };
