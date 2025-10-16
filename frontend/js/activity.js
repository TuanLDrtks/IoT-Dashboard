function getDeviceName(deviceId) {
  const names = { 'led1': 'Đèn 1', 'led2': 'Đèn 2', 'led3': 'Đèn 3' };
  return names[deviceId] || deviceId;
}

async function loadActivity(page = 1, filters = {}) {
  const activityBody = document.getElementById("activity-body");
  if (!activityBody) return;

  const params = new URLSearchParams({ page });
  if (filters.device) params.append('device', filters.device);
  if (filters.state) params.append('state', filters.state);
  if (filters.time) params.append('time', filters.time);
  
  const url = `http://localhost:3000/api/activity?${params.toString()}`;

  try {
    const res = await fetch(url);
    const response = await res.json();
    const data = response.data;
    
    activityBody.innerHTML = '';
    
    if (!data || data.length === 0) {
      activityBody.innerHTML = '<tr><td colspan="4" style="text-align:center;">Không có dữ liệu.</td></tr>';
    } else {
      for (let i = 0; i < data.length; i++) {
        const item = data[i];
        const stt = (response.currentPage - 1) * 20 + i + 1;
        const deviceName = getDeviceName(item.deviceId);
        const actionText = item.action === 'ON' ? 'Bật' : 'Tắt';
        const formattedTime = new Date(item.timestamp).toLocaleString('vi-VN');
        activityBody.innerHTML += `
          <tr>
            <td style="text-align:center;">${stt}</td>
            <td style="text-align:center;">${deviceName}</td>
            <td style="text-align:center; color:${item.action === 'ON' ? 'green' : 'red'};">${actionText}</td>
            <td style="text-align:center;">${formattedTime}</td>
          </tr>`;
      }
    }

    renderPagination(response.currentPage, response.totalPages, 'loadActivity', filters);
    updatePaginationInfo(response.currentPage, 20, response.totalRecords);

  } catch (err) {
    console.error("Lỗi khi tải lịch sử hoạt động:", err);
    activityBody.innerHTML = '<tr><td colspan="4" style="text-align:center;">Không thể tải dữ liệu.</td></tr>';
  }
}

function performSearch() {
  const filters = {
    device: document.getElementById("device-select").value,
    state: document.getElementById("state-select").value,
    time: document.getElementById("time-input").value
  };
  loadActivity(1, filters);
}

function renderPagination(currentPage, totalPages, loadFunction, filters) {
  const container = document.getElementById('pagination-controls');
  if (!container) return;
  container.innerHTML = '';
  if (totalPages <= 1) return;

  const createButton = (page, text, disabled = false) => {
    const filtersJson = JSON.stringify(filters || {}).replace(/"/g, "'");
    return `<button class="page-btn ${disabled ? 'disabled' : ''}" ${disabled ? 'disabled' : `onclick="${loadFunction}(${page}, ${filtersJson})"`}>${text}</button>`;
  };

  container.innerHTML += createButton(1, '<<', currentPage === 1);
  container.innerHTML += createButton(currentPage - 1, '<', currentPage === 1);
  
  container.innerHTML += `<button class="page-btn active">${currentPage}</button>`;

  container.innerHTML += createButton(currentPage + 1, '>', currentPage === totalPages);
  container.innerHTML += createButton(totalPages, '>>', currentPage === totalPages);
}

function updatePaginationInfo(page, limit, total) {
  const info = document.getElementById('pagination-info');
  if (!info) return;
  if (total === 0) {
      info.textContent = "Không có kết quả nào";
      return;
  }
  const start = Math.min((page - 1) * limit + 1, total);
  const end = Math.min(page * limit, total);
  info.textContent = `Hiển thị ${start}-${end} của ${total} kết quả`;
}

window.onload = () => loadActivity(1);