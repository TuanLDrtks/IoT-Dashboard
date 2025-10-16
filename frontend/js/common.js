// frontend/js/common.js

const API_URL = 'http://localhost:3000'; 

async function apiGet(path) {
  const res = await fetch(`${API_URL}/${path}`);
  if (!res.ok) throw new Error("API GET loi");
  return await res.json();
}

async function apiPost(path, data) {
  const res = await fetch(`${API_URL}/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error("API POST loi");
  return await res.json();
}

// ⭐ THAY ĐỔI: Sử dụng hàm định dạng thời gian mới, không có dấu phẩy
function formatDateTimeForSearch(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);

  const pad = (num) => String(num).padStart(2, '0');

  const day = pad(date.getDate());
  const month = pad(date.getMonth() + 1);
  const year = date.getFullYear();

  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  const seconds = pad(date.getSeconds());

  // Trả về định dạng "hh:mm:ss dd/mm/yyyy"
  return `${hours}:${minutes}:${seconds} ${day}/${month}/${year}`;
}

function copyToClipboard(buttonElement, text) {
  navigator.clipboard.writeText(text).then(() => {
    const originalIcon = buttonElement.innerHTML;
    buttonElement.innerHTML = '✅';
    setTimeout(() => {
      buttonElement.innerHTML = originalIcon;
    }, 1500);
  }).catch(err => {
    console.error('Không thể sao chép:', err);
    alert('Sao chép thất bại!');
  });
}