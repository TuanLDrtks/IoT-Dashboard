// backend/devices.js
const express = require('express');
const router = express.Router();
// ⭐ THAY ĐỔI 1: Import đúng model cần thiết
const DeviceLog = require('../models/DeviceLog');

// API endpoint: GET /api/devices/states
// Trả về trạng thái cuối cùng của các thiết bị (ON/OFF)
router.get('/states', async (req, res) => {
  try {
    const deviceIds = ['led1', 'led2', 'led3'];
    
    // Sử dụng Promise.all để lấy trạng thái của tất cả thiết bị cùng lúc
    const deviceStates = await Promise.all(
      deviceIds.map(async (id) => {
        // Tìm log gần nhất của thiết bị
        const lastLog = await DeviceLog.findOne({ deviceId: id }).sort({ timestamp: -1 });
        return {
          deviceId: id,
          // Nếu có log thì lấy trạng thái, nếu không thì mặc định là OFF (false)
          state: lastLog ? lastLog.action === 'ON' : false 
        };
      })
    );
    
    res.json(deviceStates);
  } catch (err) {
    console.error("Lỗi khi lấy trạng thái thiết bị:", err);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// ⭐ THAY ĐỔI 2: Xóa hoàn toàn router.post('/control', ...) cũ và sai
// Logic điều khiển đã được xử lý bởi control.js

module.exports = router;