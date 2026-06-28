const express = require('express');
const router = express.Router();
const clasificacionController = require('../controllers/clasificacionController');

router.get('/', clasificacionController.getClasificacion);
router.get('/rankings', clasificacionController.getRankings);

module.exports = router;
