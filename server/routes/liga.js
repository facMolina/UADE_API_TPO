const express = require('express');
const router = express.Router();
const ligaController = require('../controllers/ligaController');
const participacionController = require('../controllers/participacionController');
const plantelController = require('../controllers/plantelController');
const authenticateJWT = require('../middleware/auth');
const validateId = require('../middleware/validateId');

router.get('/', ligaController.getAll);
router.get('/activa', ligaController.getActiva);
router.get('/:id', validateId, ligaController.getById);
router.post('/', authenticateJWT, ligaController.create);
router.put('/:id', validateId, authenticateJWT, ligaController.update);
router.delete('/:id', validateId, authenticateJWT, ligaController.destroy);

// Participaciones
router.get('/:id/participaciones', validateId, participacionController.getByLiga);
router.post('/:id/participaciones', validateId, authenticateJWT, participacionController.inscribir);
router.delete('/:id/participaciones/:idEquipo', validateId, authenticateJWT, participacionController.desinscribir);

// Plantel
router.get('/:id/plantel', validateId, plantelController.getByLiga);
router.post('/:id/plantel', validateId, authenticateJWT, plantelController.agregar);
router.put('/:id/plantel/:idJugador', validateId, authenticateJWT, plantelController.actualizar);
router.delete('/:id/plantel/:idJugador', validateId, authenticateJWT, plantelController.quitar);

// Fixture (fase de liga) / Playoffs
router.post('/:id/fixture', validateId, authenticateJWT, ligaController.generarFaseLiga);
router.post('/:id/playoffs', validateId, authenticateJWT, ligaController.generarPlayoffs);

// Clonar / Finalizar
router.post('/:id/clonar', validateId, authenticateJWT, ligaController.clonar);
router.post('/:id/finalizar', validateId, authenticateJWT, ligaController.finalizar);

// Fixture
router.post('/:id/fixture', validateId, authenticateJWT, ligaController.generarFixture);

module.exports = router;
