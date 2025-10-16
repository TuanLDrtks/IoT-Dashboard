async function loadSensors(page = 1, filters = {}) {
  const tbody = document.getElementById('sensor-body');
  if (!tbody) return;
  
  const params = new URLSearchParams({ page });
  if (filters.type && filters.type !== 'all') params.append('type', filters.type);
  if (filters.value) params.append('value', filters.value);
  if (filters.time) params.append('time', filters.time);

  const url = `http://localhost:3000/api/sensors?${params.toString()}`;

  try {
    const res = await fetch(url);
    const response = await res.json();
    const data = response.data;
    tbody.innerHTML = '';

    if (!data || data.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">Không có dữ liệu.</td></tr>';
    } else {
        for (let i = 0; i < data.length; i++) {
            const item = data[i];
            const stt = (response.currentPage - 1) * 20 + i + 1;
            const formattedTime = new Date(item.timestamp).toLocaleString('vi-VN');
            tbody.innerHTML += `
            <tr>
                <td style="text-align:center;">${stt}</td>
                <td style="text-align:center;">${item.temperature?.toFixed(1) ?? '--'} °C</td>
                <td style="text-align:center;">${item.humidity?.toFixed(1) ?? '--'} %</td>
                <td style="text-align:center;">${item.lux ?? '--'} Lux</td>
                <td style="text-align:center;">${formattedTime}</td>
            </tr>`;
        }
    }

    renderPagination(response.currentPage, response.totalPages, 'loadSensors', filters);
    updatePaginationInfo(response.currentPage, 20, response.totalRecords);
  } catch (err) {
    console.error('Lỗi khi tải dữ liệu cảm biến:', err);
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">Không thể tải dữ liệu.</td></tr>';
  }
}

function performSearch() {
  const filters = {
    type: document.getElementById("sensor-type-select").value,
    value: document.getElementById("value-input").value,
    time: document.getElementById("time-input").value
  };
  loadSensors(1, filters);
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

window.onload = () => loadSensors(1);