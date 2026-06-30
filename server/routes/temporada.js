const express = require('express');
const router = express.Router();
const temporadaController = require('../controllers/temporadaController');
const authenticateJWT = require('../middleware/auth');
const validateId = require('../middleware/validateId');

router.get('/', temporadaController.getAll);
router.get('/:id', validateId, temporadaController.getById);
router.post('/', authenticateJWT, temporadaController.create);
router.put('/:id', validateId, authenticateJWT, temporadaController.update);
router.delete('/:id', validateId, authenticateJWT, temporadaController.destroy);

module.exports = router;
