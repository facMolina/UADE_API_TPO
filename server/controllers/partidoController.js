const { z } = require('zod');
const { Op } = require('sequelize');
const sequelize = require('../config/database');
const { Partido, Equipo, Liga, Participacion, Temporada, Categoria, Plantel, Jugador, EstadisticaJugadorPartido, Estadio } = require('../models');

const partidoQuerySchema = z.object({
  estado: z.enum(['pendiente', 'jugado']).optional(),
  desde: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { message: 'desde debe tener formato YYYY-MM-DD' }).optional(),
  hasta: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { message: 'hasta debe tener formato YYYY-MM-DD' }).optional(),
  idLiga: z.string().regex(/^\d+$/, { message: 'idLiga debe ser un entero positivo' }).optional(),
}).strict();

const partidoCreateSchema = z.object({
  idLiga: z.number().int().positive({ message: 'idLiga debe ser un entero positivo' }),
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { message: 'Formato de fecha inválido (YYYY-MM-DD)' }),
  hora: z.string().regex(/^\d{2}:\d{2}$/, { message: 'Formato de hora inválido (HH:MM)' }),
  idEstadio: z.number().int().positive({ message: 'idEstadio debe ser un entero positivo' }),
  idLocal: z.number().int().positive({ message: 'idLocal debe ser un entero positivo' }),
  idVisitante: z.number().int().positive({ message: 'idVisitante debe ser un entero positivo' }),
}).strict();

const partidoUpdateSchema = z.object({
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { message: 'Formato de fecha inválido (YYYY-MM-DD)' }).optional(),
  hora: z.string().regex(/^\d{2}:\d{2}$/, { message: 'Formato de hora inválido (HH:MM)' }).optional(),
  idEstadio: z.number().int().positive({ message: 'idEstadio debe ser un entero positivo' }).optional(),
  idLocal: z.number().int().positive({ message: 'idLocal debe ser un entero positivo' }).optional(),
  idVisitante: z.number().int().positive({ message: 'idVisitante debe ser un entero positivo' }).optional(),
}).strict();

const estadisticaJugadorSchema = z.object({
  idJugador: z.number().int().positive({ message: 'idJugador debe ser un entero positivo' }),
  puntos: z.number().int().min(0).max(999).default(0),
  rebotes: z.number().int().min(0).max(999).default(0),
  asistencias: z.number().int().min(0).max(999).default(0),
  robos: z.number().int().min(0).max(999).default(0),
  tapones: z.number().int().min(0).max(999).default(0),
  perdidas: z.number().int().min(0).max(999).default(0),
  faltas: z.number().int().min(0).max(999).default(0),
}).strict();

const resultadoSchema = z.object({
  puntosLocal: z.number().int().min(0, { message: 'puntosLocal debe ser >= 0' }).max(999),
  puntosVisitante: z.number().int().min(0, { message: 'puntosVisitante debe ser >= 0' }).max(999),
  estadisticas: z.array(estadisticaJugadorSchema).max(100).refine(
    (arr) => new Set(arr.map((e) => e.idJugador)).size === arr.length,
    { message: 'No puede haber estadísticas duplicadas para el mismo jugador' },
  ).optional(),
}).strict();

const includeLiga = {
  model: Liga,
  attributes: ['idLiga', 'nombre', 'estado'],
  include: [
    { model: Temporada, attributes: ['idTemporada', 'nombre'] },
    { model: Categoria, as: 'Categoria', attributes: ['idCategoria', 'nombre'] },
  ],
};

const includeEstadisticas = {
  model: EstadisticaJugadorPartido,
  attributes: ['idJugador', 'puntos', 'rebotes', 'asistencias', 'robos', 'tapones', 'perdidas', 'faltas'],
  include: [{ model: Jugador, attributes: ['idJugador', 'nombre', 'apellido'] }],
};

const include = [
  { model: Equipo, as: 'equipoLocal', attributes: ['idEquipo', 'nombre'] },
  { model: Equipo, as: 'equipoVisitante', attributes: ['idEquipo', 'nombre'] },
  includeLiga,
  includeEstadisticas,
  { model: Estadio, attributes: ['idEstadio', 'nombre', 'direccion'] },
];

const FASE_SIGUIENTE = { cuartos: 'semifinal', semifinal: 'final' };

// Avance automático de playoffs: si todos los partidos de la fase del partido
// recién cargado ya tienen resultado, genera la ronda siguiente emparejando
// ganadores por ordenLlave (1º vs 2º, 3º vs 4º...). Corre dentro de la transacción.
async function avanzarPlayoff(partido, t) {
  const siguiente = FASE_SIGUIENTE[partido.fase];
  if (!siguiente) return; // fase 'liga' o 'final': no hay ronda siguiente

  const dela = await Partido.findAll({ where: { idLiga: partido.idLiga, fase: partido.fase }, transaction: t });
  if (dela.some((p) => p.puntosLocal === null)) return; // ronda incompleta

  const yaExiste = await Partido.count({ where: { idLiga: partido.idLiga, fase: siguiente }, transaction: t });
  if (yaExiste > 0) return; // ronda siguiente ya generada

  const ganadores = [...dela]
    .sort((a, b) => a.ordenLlave - b.ordenLlave)
    .map((p) => (p.puntosLocal > p.puntosVisitante ? p.idLocal : p.idVisitante));

  const aCrear = [];
  for (let i = 0; i < ganadores.length; i += 2) {
    aCrear.push({
      idLiga: partido.idLiga,
      fecha: partido.fecha,
      hora: partido.hora,
      idEstadio: partido.idEstadio,
      idLocal: ganadores[i],
      idVisitante: ganadores[i + 1],
      puntosLocal: null,
      puntosVisitante: null,
      fase: siguiente,
      ordenLlave: i / 2 + 1,
    });
  }
  await Partido.bulkCreate(aCrear, { transaction: t });
}

const getAll = async (req, res) => {
  const validation = partidoQuerySchema.safeParse(req.query);
  if (!validation.success) {
    return res.status(400).json({ errors: validation.error.errors });
  }

  const { estado, desde, hasta, idLiga } = validation.data;
  const where = {};
  if (idLiga) where.idLiga = Number(idLiga);
  if (estado === 'pendiente') where.puntosLocal = { [Op.is]: null };
  if (estado === 'jugado') where.puntosLocal = { [Op.not]: null };
  if (desde || hasta) {
    where.fecha = {};
    if (desde) where.fecha[Op.gte] = desde;
    if (hasta) where.fecha[Op.lte] = hasta;
  }

  try {
    const partidos = await Partido.findAll({
      include,
      where,
      order: [['fecha', 'ASC'], ['hora', 'ASC']],
    });
    res.json(partidos);
  } catch (error) {
    console.error('Error al obtener partidos:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const getById = async (req, res) => {
  try {
    const partido = await Partido.findByPk(req.params.id, { include });
    if (!partido) {
      return res.status(404).json({ error: 'Partido no encontrado' });
    }
    res.json(partido);
  } catch (error) {
    console.error('Error al obtener partido:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const create = async (req, res) => {
  const validation = partidoCreateSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({ errors: validation.error.errors });
  }

  const { idLiga, idEstadio, idLocal, idVisitante } = validation.data;

  if (idLocal === idVisitante) {
    return res.status(400).json({ error: 'Un equipo no puede jugar contra sí mismo' });
  }

  try {
    // Validar que la liga existe y está activa
    const liga = await Liga.findByPk(idLiga);
    if (!liga) {
      return res.status(400).json({ error: 'La liga especificada no existe' });
    }
    if (liga.estado !== 'activa') {
      return res.status(400).json({ error: 'No se pueden crear partidos en una liga finalizada' });
    }

    const estadio = await Estadio.findByPk(idEstadio);
    if (!estadio) {
      return res.status(400).json({ error: 'El estadio especificado no existe' });
    }

    // Validar que ambos equipos tienen Participacion en la liga
    const [partLocal, partVisitante] = await Promise.all([
      Participacion.findOne({ where: { idLiga, idEquipo: idLocal } }),
      Participacion.findOne({ where: { idLiga, idEquipo: idVisitante } }),
    ]);

    if (!partLocal) {
      return res.status(400).json({ error: 'El equipo local no está inscripto en esta liga' });
    }
    if (!partVisitante) {
      return res.status(400).json({ error: 'El equipo visitante no está inscripto en esta liga' });
    }

    const partido = await Partido.create(validation.data);
    const partidoConEquipos = await Partido.findByPk(partido.idPartido, { include });
    res.status(201).json(partidoConEquipos);
  } catch (error) {
    console.error('Error al crear partido:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const update = async (req, res) => {
  const validation = partidoUpdateSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({ errors: validation.error.errors });
  }

  if (Object.keys(validation.data).length === 0) {
    return res.status(400).json({ error: 'Debe proporcionar al menos un campo para actualizar' });
  }

  try {
    const partido = await Partido.findByPk(req.params.id);
    if (!partido) {
      return res.status(404).json({ error: 'Partido no encontrado' });
    }

    if (partido.puntosLocal !== null) {
      return res.status(400).json({ error: 'No se puede modificar un partido con resultado cargado' });
    }

    // Guard defensivo: en DBs migradas sin DROP+recreate, partidos viejos pueden
    // tener idLiga = NULL. Sin este guard, los where { idLiga: partido.idLiga, ... }
    // ejecutan idLiga IS NULL silenciosamente y devuelven el engañoso "no inscripto".
    if (!partido.idLiga) {
      return res.status(422).json({
        error: 'Este partido no tiene liga asignada. Actualizalo directamente en la DB antes de continuar.',
      });
    }

    const { idLocal, idVisitante, idEstadio } = validation.data;
    const nuevoLocal = idLocal ?? partido.idLocal;
    const nuevoVisitante = idVisitante ?? partido.idVisitante;

    if (nuevoLocal === nuevoVisitante) {
      return res.status(400).json({ error: 'Un equipo no puede jugar contra sí mismo' });
    }

    if (idEstadio) {
      const estadio = await Estadio.findByPk(idEstadio);
      if (!estadio) {
        return res.status(400).json({ error: 'El estadio especificado no existe' });
      }
    }

    if (idLocal) {
      const partLocal = await Participacion.findOne({ where: { idLiga: partido.idLiga, idEquipo: idLocal } });
      if (!partLocal) {
        return res.status(400).json({ error: 'El equipo local no está inscripto en esta liga' });
      }
    }
    if (idVisitante) {
      const partVisitante = await Participacion.findOne({ where: { idLiga: partido.idLiga, idEquipo: idVisitante } });
      if (!partVisitante) {
        return res.status(400).json({ error: 'El equipo visitante no está inscripto en esta liga' });
      }
    }

    await partido.update(validation.data);
    const partidoActualizado = await Partido.findByPk(partido.idPartido, { include });
    res.json(partidoActualizado);
  } catch (error) {
    console.error('Error al actualizar partido:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const destroy = async (req, res) => {
  try {
    const partido = await Partido.findByPk(req.params.id);
    if (!partido) {
      return res.status(404).json({ error: 'Partido no encontrado' });
    }

    if (partido.puntosLocal !== null) {
      return res.status(400).json({ error: 'No se puede eliminar un partido con resultado cargado' });
    }

    await partido.destroy();
    res.json({ message: 'Partido eliminado correctamente' });
  } catch (error) {
    console.error('Error al eliminar partido:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const cargarResultado = async (req, res) => {
  const validation = resultadoSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({ errors: validation.error.errors });
  }

  const { puntosLocal, puntosVisitante, estadisticas } = validation.data;
  let t;

  try {
    t = await sequelize.transaction();

    const partido = await Partido.findByPk(req.params.id, { transaction: t, lock: t.LOCK.UPDATE });
    if (!partido) {
      await t.rollback();
      t = null;
      return res.status(404).json({ error: 'Partido no encontrado' });
    }

    // Guard defensivo: ver update() — partidos migrados sin DROP pueden tener idLiga NULL.
    if (!partido.idLiga) {
      await t.rollback();
      t = null;
      return res.status(422).json({
        error: 'Este partido no tiene liga asignada. Actualizalo directamente en la DB antes de continuar.',
      });
    }

    // Empate no permitido en playoff (eliminación directa: tiene que haber ganador).
    if (partido.fase !== 'liga' && puntosLocal === puntosVisitante) {
      await t.rollback();
      t = null;
      return res.status(400).json({ error: 'Un partido de playoff no puede terminar empatado' });
    }

    // La clasificación refleja SOLO la fase de liga: los playoffs no tocan
    // Participacion (sí suman a las estadísticas individuales, más abajo).
    const esFaseLiga = partido.fase === 'liga';
    let partLocal = null, partVisitante = null;
    let deltaLocalPJ = 1, deltaVisitantePJ = 1;

    if (esFaseLiga) {
      // Bloquear las filas de Participacion (stats por temporada)
      partLocal = await Participacion.findOne({
        where: { idLiga: partido.idLiga, idEquipo: partido.idLocal },
        transaction: t,
        lock: t.LOCK.UPDATE,
      });
      partVisitante = await Participacion.findOne({
        where: { idLiga: partido.idLiga, idEquipo: partido.idVisitante },
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      if (!partLocal || !partVisitante) {
        await t.rollback();
        t = null;
        return res.status(409).json({ error: 'Uno o ambos equipos no están inscriptos en la liga de este partido' });
      }
    }

    if (esFaseLiga && partido.puntosLocal !== null) {
      // Revertir stats del resultado anterior en Participacion
      deltaLocalPJ = 0;
      deltaVisitantePJ = 0;
      const oldLocalPG = partido.puntosLocal > partido.puntosVisitante ? 1 : 0;
      const oldLocalPE = partido.puntosLocal === partido.puntosVisitante ? 1 : 0;
      const oldLocalPP = partido.puntosLocal < partido.puntosVisitante ? 1 : 0;
      const oldVisitantePG = partido.puntosVisitante > partido.puntosLocal ? 1 : 0;
      const oldVisitantePE = oldLocalPE;
      const oldVisitantePP = partido.puntosVisitante < partido.puntosLocal ? 1 : 0;

      await partLocal.update({
        partidosGanados: partLocal.partidosGanados - oldLocalPG,
        partidosEmpatados: partLocal.partidosEmpatados - oldLocalPE,
        partidosPerdidos: partLocal.partidosPerdidos - oldLocalPP,
        puntosFavor: partLocal.puntosFavor - partido.puntosLocal,
        puntosEnContra: partLocal.puntosEnContra - partido.puntosVisitante,
        puntosTotales: partLocal.puntosTotales - (oldLocalPG * 3 + oldLocalPE),
        diferenciaPuntos: partLocal.diferenciaPuntos - (partido.puntosLocal - partido.puntosVisitante),
      }, { transaction: t });

      await partVisitante.update({
        partidosGanados: partVisitante.partidosGanados - oldVisitantePG,
        partidosEmpatados: partVisitante.partidosEmpatados - oldVisitantePE,
        partidosPerdidos: partVisitante.partidosPerdidos - oldVisitantePP,
        puntosFavor: partVisitante.puntosFavor - partido.puntosVisitante,
        puntosEnContra: partVisitante.puntosEnContra - partido.puntosLocal,
        puntosTotales: partVisitante.puntosTotales - (oldVisitantePG * 3 + oldVisitantePE),
        diferenciaPuntos: partVisitante.diferenciaPuntos - (partido.puntosVisitante - partido.puntosLocal),
      }, { transaction: t });

      await partLocal.reload({ transaction: t });
      await partVisitante.reload({ transaction: t });
    }

    await partido.update({ puntosLocal, puntosVisitante }, { transaction: t });

    if (esFaseLiga) {
      let localPG = 0, localPE = 0, localPP = 0;
      let visitantePG = 0, visitantePE = 0, visitantePP = 0;

      if (puntosLocal > puntosVisitante) {
        localPG = 1; visitantePP = 1;
      } else if (puntosLocal < puntosVisitante) {
        localPP = 1; visitantePG = 1;
      } else {
        localPE = 1; visitantePE = 1;
      }

      await partLocal.update({
        partidosGanados: partLocal.partidosGanados + localPG,
        partidosEmpatados: partLocal.partidosEmpatados + localPE,
        partidosPerdidos: partLocal.partidosPerdidos + localPP,
        puntosFavor: partLocal.puntosFavor + puntosLocal,
        puntosEnContra: partLocal.puntosEnContra + puntosVisitante,
        partidosJugados: partLocal.partidosJugados + deltaLocalPJ,
        puntosTotales: partLocal.puntosTotales + (localPG * 3 + localPE),
        diferenciaPuntos: partLocal.diferenciaPuntos + (puntosLocal - puntosVisitante),
      }, { transaction: t });

      await partVisitante.update({
        partidosGanados: partVisitante.partidosGanados + visitantePG,
        partidosEmpatados: partVisitante.partidosEmpatados + visitantePE,
        partidosPerdidos: partVisitante.partidosPerdidos + visitantePP,
        puntosFavor: partVisitante.puntosFavor + puntosVisitante,
        puntosEnContra: partVisitante.puntosEnContra + puntosLocal,
        partidosJugados: partVisitante.partidosJugados + deltaVisitantePJ,
        puntosTotales: partVisitante.puntosTotales + (visitantePG * 3 + visitantePE),
        diferenciaPuntos: partVisitante.diferenciaPuntos + (puntosVisitante - puntosLocal),
      }, { transaction: t });
    }

    // Estadisticas por jugador: solo se tocan si el body las incluye explicitamente
    // (incluso un array vacio reemplaza/limpia). Si no vienen, las stats previas quedan intactas.
    const warnings = [];
    if (estadisticas !== undefined) {
      const idsJugadores = estadisticas.map((e) => e.idJugador);

      if (idsJugadores.length > 0) {
        const plantel = await Plantel.findAll({
          where: { idLiga: partido.idLiga, idJugador: { [Op.in]: idsJugadores } },
          transaction: t,
        });
        const plantelPorJugador = new Map(plantel.map((p) => [p.idJugador, p]));
        const faltantes = idsJugadores.filter((id) => !plantelPorJugador.has(id));
        if (faltantes.length > 0) {
          await t.rollback();
          t = null;
          return res.status(400).json({
            error: `Los siguientes jugadores no pertenecen al plantel de esta liga: ${faltantes.join(', ')}`,
          });
        }

        const sumaPuntosPorEquipo = { [partido.idLocal]: 0, [partido.idVisitante]: 0 };
        estadisticas.forEach((e) => {
          const idEquipo = plantelPorJugador.get(e.idJugador).idEquipo;
          sumaPuntosPorEquipo[idEquipo] += e.puntos;
        });
        if (sumaPuntosPorEquipo[partido.idLocal] !== puntosLocal) {
          warnings.push(`La suma de puntos del equipo local (${sumaPuntosPorEquipo[partido.idLocal]}) no coincide con el resultado cargado (${puntosLocal})`);
        }
        if (sumaPuntosPorEquipo[partido.idVisitante] !== puntosVisitante) {
          warnings.push(`La suma de puntos del equipo visitante (${sumaPuntosPorEquipo[partido.idVisitante]}) no coincide con el resultado cargado (${puntosVisitante})`);
        }
      }

      await EstadisticaJugadorPartido.destroy({ where: { idPartido: partido.idPartido }, transaction: t });
      if (estadisticas.length > 0) {
        await EstadisticaJugadorPartido.bulkCreate(
          estadisticas.map((e) => ({ idPartido: partido.idPartido, ...e })),
          { transaction: t },
        );
      }
    }

    // Playoffs: si esta ronda quedó completa, generar la siguiente con los ganadores.
    if (!esFaseLiga) {
      await avanzarPlayoff(partido, t);
    }

    await t.commit();
    t = null;

    const partidoFinal = await Partido.findByPk(partido.idPartido, {
      include: [
        includeLiga,
        includeEstadisticas,
        {
          model: Equipo,
          as: 'equipoLocal',
          attributes: ['idEquipo', 'nombre'],
          include: [{
            model: Participacion,
            where: { idLiga: partido.idLiga },
            required: false,
            attributes: ['partidosGanados', 'partidosEmpatados', 'partidosPerdidos',
              'puntosFavor', 'puntosEnContra', 'puntosTotales', 'partidosJugados', 'diferenciaPuntos'],
          }],
        },
        {
          model: Equipo,
          as: 'equipoVisitante',
          attributes: ['idEquipo', 'nombre'],
          include: [{
            model: Participacion,
            where: { idLiga: partido.idLiga },
            required: false,
            attributes: ['partidosGanados', 'partidosEmpatados', 'partidosPerdidos',
              'puntosFavor', 'puntosEnContra', 'puntosTotales', 'partidosJugados', 'diferenciaPuntos'],
          }],
        },
      ],
    });

    res.json({ ...partidoFinal.toJSON(), warnings });
  } catch (error) {
    if (t) await t.rollback();
    console.error('Error al cargar resultado:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const revertirResultado = async (req, res) => {
  let t;

  try {
    t = await sequelize.transaction();

    const partido = await Partido.findByPk(req.params.id, { transaction: t, lock: t.LOCK.UPDATE });
    if (!partido) {
      await t.rollback();
      t = null;
      return res.status(404).json({ error: 'Partido no encontrado' });
    }

    if (partido.puntosLocal === null || partido.puntosVisitante === null) {
      await t.rollback();
      t = null;
      return res.status(400).json({ error: 'El partido no tiene resultado cargado' });
    }

    if (!partido.idLiga) {
      await t.rollback();
      t = null;
      return res.status(422).json({
        error: 'Este partido no tiene liga asignada. Actualizalo directamente en la DB antes de continuar.',
      });
    }

    const esFaseLiga = partido.fase === 'liga';

    if (!esFaseLiga) {
      const siguiente = FASE_SIGUIENTE[partido.fase];
      if (siguiente) {
        const rondaSiguienteGenerada = await Partido.count({
          where: { idLiga: partido.idLiga, fase: siguiente },
          transaction: t,
        });
        if (rondaSiguienteGenerada > 0) {
          await t.rollback();
          t = null;
          return res.status(409).json({
            error: `Ya se generó la ronda de ${siguiente} a partir de este resultado. Revertí primero los partidos de esa ronda.`,
          });
        }
      }
    }

    if (esFaseLiga) {
      const partLocal = await Participacion.findOne({
        where: { idLiga: partido.idLiga, idEquipo: partido.idLocal },
        transaction: t,
        lock: t.LOCK.UPDATE,
      });
      const partVisitante = await Participacion.findOne({
        where: { idLiga: partido.idLiga, idEquipo: partido.idVisitante },
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      if (!partLocal || !partVisitante) {
        await t.rollback();
        t = null;
        return res.status(409).json({ error: 'Uno o ambos equipos no están inscriptos en la liga de este partido' });
      }

      // Revertir stats del resultado actual en Participacion (misma lógica que en cargarResultado).
      const oldLocalPG = partido.puntosLocal > partido.puntosVisitante ? 1 : 0;
      const oldLocalPE = partido.puntosLocal === partido.puntosVisitante ? 1 : 0;
      const oldLocalPP = partido.puntosLocal < partido.puntosVisitante ? 1 : 0;
      const oldVisitantePG = partido.puntosVisitante > partido.puntosLocal ? 1 : 0;
      const oldVisitantePE = oldLocalPE;
      const oldVisitantePP = partido.puntosVisitante < partido.puntosLocal ? 1 : 0;

      await partLocal.update({
        partidosGanados: partLocal.partidosGanados - oldLocalPG,
        partidosEmpatados: partLocal.partidosEmpatados - oldLocalPE,
        partidosPerdidos: partLocal.partidosPerdidos - oldLocalPP,
        puntosFavor: partLocal.puntosFavor - partido.puntosLocal,
        puntosEnContra: partLocal.puntosEnContra - partido.puntosVisitante,
        puntosTotales: partLocal.puntosTotales - (oldLocalPG * 3 + oldLocalPE),
        partidosJugados: partLocal.partidosJugados - 1,
        diferenciaPuntos: partLocal.diferenciaPuntos - (partido.puntosLocal - partido.puntosVisitante),
      }, { transaction: t });

      await partVisitante.update({
        partidosGanados: partVisitante.partidosGanados - oldVisitantePG,
        partidosEmpatados: partVisitante.partidosEmpatados - oldVisitantePE,
        partidosPerdidos: partVisitante.partidosPerdidos - oldVisitantePP,
        puntosFavor: partVisitante.puntosFavor - partido.puntosVisitante,
        puntosEnContra: partVisitante.puntosEnContra - partido.puntosLocal,
        puntosTotales: partVisitante.puntosTotales - (oldVisitantePG * 3 + oldVisitantePE),
        partidosJugados: partVisitante.partidosJugados - 1,
        diferenciaPuntos: partVisitante.diferenciaPuntos - (partido.puntosVisitante - partido.puntosLocal),
      }, { transaction: t });
    }

    await EstadisticaJugadorPartido.destroy({ where: { idPartido: partido.idPartido }, transaction: t });
    await partido.update({ puntosLocal: null, puntosVisitante: null }, { transaction: t });

    await t.commit();
    t = null;

    const partidoFinal = await Partido.findByPk(partido.idPartido, { include });
    res.json(partidoFinal);
  } catch (error) {
    if (t) await t.rollback();
    console.error('Error al revertir resultado:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

module.exports = { getAll, getById, create, update, destroy, cargarResultado, revertirResultado };
