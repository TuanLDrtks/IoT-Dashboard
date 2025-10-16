const express = require('express');
const router = express.Router();
const Sensor = require('../models/Sensor');

router.get('/', async (req, res) => {
  try {
    const { value, time, type, page = 1 } = req.query;
    const limit = 20;
    const skip = (page - 1) * limit;

    const query = {};
    if (value) {
      const numValue = parseFloat(value);
      if (!isNaN(numValue)) {
        if (type && ['temperature', 'humidity', 'lux'].includes(type)) {
          query[type] = numValue;
        } else {
          query.$or = [{ temperature: numValue }, { humidity: numValue }, { lux: numValue }];
        }
      }
    }
    if (time && time.trim() !== '') {
      const parts = time.trim().split(' ');
      let dateStr, timeStr;
      if (parts.length === 2) { timeStr = parts[0]; dateStr = parts[1]; } 
      else if (parts.length === 1 && parts[0].includes('/')) { dateStr = parts[0]; }
      if (dateStr) {
        const dateParts = dateStr.split('/');
        if (dateParts.length === 3) {
            const day = parseInt(dateParts[0], 10);
            const month = parseInt(dateParts[1], 10) - 1;
            const year = parseInt(dateParts[2], 10);
            let startHour = 0, startMinute = 0, startSecond = 0;
            let endHour = 23, endMinute = 59, endSecond = 59;
            if (timeStr) {
                const timeParts = timeStr.split(':');
                startHour = endHour = parseInt(timeParts[0] || '0', 10);
                if (timeParts.length > 1) startMinute = endMinute = parseInt(timeParts[1] || '0', 10);
                if (timeParts.length > 2) startSecond = endSecond = parseInt(timeParts[2] || '0', 10);
            }
            const startDate = new Date(year, month, day, startHour, startMinute, startSecond);
            const endDate = new Date(year, month, day, endHour, endMinute, endSecond, 999);
            if (!isNaN(startDate.getTime())) {
                query.timestamp = { $gte: startDate, $lte: endDate };
            }
        }
      }
    }

    const [docs, total] = await Promise.all([
      Sensor.find(query).sort({ timestamp: -1 }).skip(skip).limit(limit),
      Sensor.countDocuments(query)
    ]);
    
    const totalPages = Math.ceil(total / limit);

    res.json({
      data: docs,
      currentPage: parseInt(page),
      totalPages,
      totalRecords: total
    });

  } catch (err) {
    console.error("Lỗi khi tìm kiếm dữ liệu cảm biến:", err);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

module.exports = router;