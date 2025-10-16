// backend/routes/control.js
const express = require('express');
const router = express.Router();
const { client: mqttClient, mqttEmitter } = require('../mqttHandler');
const DeviceLog = require('../models/DeviceLog');

router.post('/control', async (req, res) => {
  const { device, state } = req.body;
  const action = state ? 'ON' : 'OFF';
  
  // ⭐ THAY ĐỔI: Sử dụng topic duy nhất để gửi lệnh
  const topic = 'webiot/ledinhtuan/device/action';
  const command = `${device}:${action}`;

  try {
    const responsePromise = new Promise((resolve, reject) => {
      const onResponse = (response) => {
        if (response.command === command) {
          clearTimeout(timeout);
          mqttEmitter.removeListener('response', onResponse);
          if (response.status === 'SUCCESS') {
            resolve({ success: true });
          } else {
            reject(new Error('Thiet bi bao loi'));
          }
        }
      };

      const timeout = setTimeout(() => {
        mqttEmitter.removeListener('response', onResponse);
        reject(new Error('Thiet bi khong phan hoi'));
      }, 5000);

      mqttEmitter.on('response', onResponse);
    });

    // Gửi lệnh đi cho ESP
    mqttClient.publish(topic, command);
    console.log(`[MQTT] Gui lenh den topic ${topic}: ${command}`);

    const result = await responsePromise;

    if (result.success) {
      await DeviceLog.create({ deviceId: device, action: action });
      res.json({ success: true });
    }
  } catch (err) {
    console.error(`[CONTROL] Lỗi khi điều khiển ${device}: ${err.message}`);
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;