// frontend/js/dashboard.js

let sensorChart;
const maxPoints = 20;

function initChart() {
  const ctx = document.getElementById('sensorChart').getContext('2d');
  sensorChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: [],
      datasets: [
        { label: 'Nhiệt độ (°C)', data: [], borderColor: '#ef5350', backgroundColor: '#ef535020', tension: 0.3 },
        { label: 'Độ ẩm (%)', data: [], borderColor: '#0b76ef', backgroundColor: '#0b76ef20', tension: 0.3 },
        { label: 'Ánh sáng (Lux)', data: [], borderColor: '#22dd66', backgroundColor: '#22dd6620', tension: 0.3 }
      ]
    },
    options: {
      responsive: true,
      plugins: { legend: { position: 'top' } },
      scales: {
        x: { display: true, title: { display: true, text: 'Thời gian' } },
        y: { display: true, title: { display: true, text: 'Giá trị' } }
      }
    }
  });
}

async function fetchLatestCardValues() {
  try {
    const res = await fetch('http://localhost:3000/api/sensors?page=1'); // Luôn lấy trang đầu tiên
    const response = await res.json();
    
    // ⭐ THAY ĐỔI 1: Lấy dữ liệu từ thuộc tính 'data' của đối tượng response
    const data = response.data; 
    
    if (!data || data.length === 0) return;

    const latest = data[0];
    document.getElementById('temp-value').textContent = latest.temperature?.toFixed(1) ?? '--';
    document.getElementById('hum-value').textContent = latest.humidity?.toFixed(1) ?? '--';
    document.getElementById('lux-value').textContent = latest.lux ?? '--';
  } catch (err) {
    console.error('Lỗi khi lấy dữ liệu cho các thẻ:', err);
  }
}

async function updateChart() {
  try {
    const res = await fetch('http://localhost:3000/api/sensors?page=1');
    const response = await res.json();

    // ⭐ THAY ĐỔI 2: Lấy dữ liệu từ thuộc tính 'data' của đối tượng response
    const data = response.data;
    
    if (!data || data.length === 0) return;

    const chartData = data.slice().reverse();
    sensorChart.data.labels = chartData.map(d => new Date(d.timestamp).toLocaleTimeString('vi-VN'));
    sensorChart.data.datasets[0].data = chartData.map(d => d.temperature);
    sensorChart.data.datasets[1].data = chartData.map(d => d.humidity);
    sensorChart.data.datasets[2].data = chartData.map(d => d.lux);
    sensorChart.update();
    
    document.getElementById('last-update').textContent = new Date().toLocaleTimeString('vi-VN');
  } catch (err) {
    console.error('Lỗi khi cập nhật biểu đồ:', err);
    document.getElementById('last-update').textContent = "Mất kết nối";
  }
}

async function toggleDevice(device, checkbox) {
  const parentItem = checkbox.closest('.device-item');
  const state = checkbox.checked;
  parentItem.classList.add('loading');
  checkbox.disabled = true;

  try {
    const res = await fetch('http://localhost:3000/api/control', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ device, state }),
    });
    const result = await res.json();
    if (!result.success) {
      checkbox.checked = !state;
    }
  } catch (err) {
    checkbox.checked = !state;
  } finally {
    parentItem.classList.remove('loading');
    checkbox.disabled = false;
  }
}

async function fetchDeviceStates() {
  try {
    const res = await fetch('http://localhost:3000/api/devices/states');
    const states = await res.json();
    states.forEach(device => {
      const checkbox = document.getElementById(`${device.deviceId}-switch`);
      if (checkbox) {
        checkbox.checked = device.state;
      }
    });
    console.log("Đã cập nhật trạng thái các công tắc.");
  } catch (err) {
    console.error("Lỗi khi lấy trạng thái thiết bị:", err);
  }
}

// ⭐ THAY ĐỔI 3: Thêm hàm fetchAll() cho nút "Tải lại"
function fetchAll() {
    console.log("Đang tải lại tất cả dữ liệu...");
    fetchDeviceStates();
    fetchLatestCardValues();
    updateChart();
}

window.onload = () => {
  initChart();
  fetchAll(); // Gọi hàm này để tải dữ liệu lần đầu
  setInterval(updateChart, 5000); // Giữ nguyên việc cập nhật biểu đồ
};