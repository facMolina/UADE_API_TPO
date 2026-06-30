const express = require('express');
const cors = require('cors');
require('dotenv').config();

const sequelize = require('./config/database');
const models = require('./models');

const app = express();

// CORS
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map(o => o.trim()).filter(Boolean)
  : ['http://localhost:5173', 'http://localhost:3000'];

const isDev = process.env.NODE_ENV !== 'production';

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else if (isDev && /^http:\/\/localhost:\d+$/.test(origin)) {
      // En desarrollo, Vite puede arrancar en cualquier puerto (5173, 5174, 5176...)
      callback(null, true);
    } else {
      callback(null, false);
    }
  },
}));

app.use(express.json());

const rateLimit = require('express-rate-limit');

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Demasiadas solicitudes. Intentá de nuevo más tarde.' },
});

app.use('/api/', apiLimiter);

// Rutas
const authRoutes = require('./routes/auth');
const ligaRoutes = require('./routes/liga');
const equipoRoutes = require('./routes/equipo');
const jugadorRoutes = require('./routes/jugador');
const partidoRoutes = require('./routes/partido');
const clasificacionRoutes = require('./routes/clasificacion');
const temporadaRoutes = require('./routes/temporada');
const categoriaRoutes = require('./routes/categoria');
const estadioRoutes = require('./routes/estadio');

app.use('/api/auth', authRoutes);
app.use('/api/ligas', ligaRoutes);
app.use('/api/equipos', equipoRoutes);
app.use('/api/jugadores', jugadorRoutes);
app.use('/api/partidos', partidoRoutes);
app.use('/api/clasificacion', clasificacionRoutes);
app.use('/api/temporadas', temporadaRoutes);
app.use('/api/categorias', categoriaRoutes);
app.use('/api/estadios', estadioRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Backend funcionando correctamente' });
});

// Sincronizar DB y levantar servidor
const PORT = process.env.PORT || 3000;

sequelize
  .sync()
  .then(() => {
    console.log('Base de datos sincronizada correctamente.');
    app.listen(PORT, () => {
      console.log(`Servidor corriendo en http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Error al sincronizar la base de datos:', error);
  });

module.exports = app;
