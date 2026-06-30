const express = require('express');
const router = express.Router();
const categoriaController = require('../controllers/categoriaController');
const authenticateJWT = require('../middleware/auth');
const validateId = require('../middleware/validateId');

router.get('/', categoriaController.getAll);
router.get('/:id', validateId, categoriaController.getById);
router.post('/', authenticateJWT, categoriaController.create);
router.put('/:id', validateId, authenticateJWT, categoriaController.update);
router.delete('/:id', validateId, authenticateJWT, categoriaController.destroy);

module.exports = router;
