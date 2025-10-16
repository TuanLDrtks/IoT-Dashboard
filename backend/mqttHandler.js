// backend/mqttHandler.js
const mqtt = require('mqtt');
const EventEmitter = require('events');
const Sensor = require('./models/Sensor');

class MqttEmitter extends EventEmitter {}
const mqttEmitter = new MqttEmitter();

const client = mqtt.connect('mqtt://broker.hivemq.com');

client.on('connect', () => {
  console.log('✅ MQTT connected');

  // ⭐ THAY ĐỔI: Sử dụng các topic duy nhất
  const sensorTopic = 'webiot/ledinhtuan/sensors/data';
  const responseTopic = 'webiot/ledinhtuan/device/response';

  client.subscribe(sensorTopic);
  client.subscribe(responseTopic);
  console.log(`📡 Subscribed to: ${sensorTopic}`);
  console.log(`📡 Subscribed to: ${responseTopic}`);
});

client.on('message', async (topic, message) => {
  const msgStr = message.toString();

  // ⭐ THAY ĐỔI: So sánh với các topic duy nhất
  if (topic === 'webiot/ledinhtuan/sensors/data') {
    try {
      const data = JSON.parse(msgStr);
      if (data && data.temperature != null && data.humidity != null && data.lux != null) {
        const newSensorData = new Sensor(data);
        await newSensorData.save();
        console.log('📊 Da luu du lieu cam bien:', data);
      } else {
        console.warn('⚠️ Nhan duoc goi tin cam bien khong hop le, da bo qua:', msgStr);
      }
    } catch (err) {
      console.error('Lỗi khi xử lý dữ liệu cảm biến:', err.message);
    }
  } 
  else if (topic === 'webiot/ledinhtuan/device/response') {
    const parts = msgStr.split(':');
    if (parts.length === 3) {
      const command = `${parts[0]}:${parts[1]}`; 
      const status = parts[2]; 
      mqttEmitter.emit('response', { command, status });
    }
  }
});

module.exports = { client, mqttEmitter };