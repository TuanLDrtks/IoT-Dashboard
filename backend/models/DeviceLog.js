const mongoose = require('../db');

const deviceLogSchema = new mongoose.Schema({
  deviceId: { type: String, required: true },   // 'led1', 'led2', 'led3'
  action: { type: String, enum: ['ON','OFF'], required: true },
  timestamp: { type: Date, default: Date.now },
});

module.exports = mongoose.model('DeviceLog', deviceLogSchema);
