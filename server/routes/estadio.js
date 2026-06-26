const express = require('express');
const router = express.Router();
const estadioController = require('../controllers/estadioController');
const authenticateJWT = require('../middleware/auth');
const validateId = require('../middleware/validateId');

router.get('/', estadioController.getAll);
router.get('/:id', validateId, estadioController.getById);
router.post('/', authenticateJWT, estadioController.create);
router.put('/:id', validateId, authenticateJWT, estadioController.update);
router.delete('/:id', validateId, authenticateJWT, estadioController.destroy);

module.exports = router;
