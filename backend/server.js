// backend/server.js
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');

require('./db'); // kết nối MongoDB
const mqttClient = require('./mqttHandler'); // MQTT client

const sensorRoutes = require('./routes/sensors');
const activityRoutes = require('./routes/activity');
const controlRoutes = require('./routes/control');
const deviceRoutes = require('./routes/devices'); // ⭐ THÊM DÒNG NÀY

const app = express();
const PORT = process.env.PORT || 3000;

// middlewares
app.use(cors());
app.use(bodyParser.json());

// routes
app.use('/api/sensors', sensorRoutes);
app.use('/api/activity', activityRoutes);
app.use('/api/devices', deviceRoutes); // ⭐ THÊM DÒNG NÀY
app.use('/api', controlRoutes); // Giữ lại để /api/control hoạt động

// health check
app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => console.log(`🚀 Backend chạy trên port ${PORT}`));