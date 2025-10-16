// frontend/js/profile.js

document.addEventListener('DOMContentLoaded', function() {
  // 1. Lấy các phần tử cần thiết từ trang
  const editBtn = document.getElementById('edit-btn');
  const saveBtn = document.getElementById('save-btn');
  const editableInputs = document.querySelectorAll('.profile-input:not(.non-editable)');

  // ⭐ THAY ĐỔI 1: Hàm mới để tải dữ liệu đã lưu
  function loadProfileData() {
    // Lấy chuỗi JSON từ localStorage
    const savedDataJSON = localStorage.getItem('profileData');
    
    if (savedDataJSON) {
      console.log("Đã tìm thấy dữ liệu đã lưu, đang tải...");
      const savedData = JSON.parse(savedDataJSON); // Chuyển chuỗi về lại đối tượng
      
      // Cập nhật giá trị cho từng ô input
      editableInputs.forEach(input => {
        // 'placeholder' được dùng làm key để xác định ô input nào
        const key = input.placeholder.replace(' *', ''); 
        if (savedData[key]) {
          input.value = savedData[key];
        }
      });
      // Cập nhật tên hiển thị bên cạnh avatar
      const profileNameDisplay = document.querySelector('.profile-name');
      if (profileNameDisplay && savedData['Họ và tên']) {
          profileNameDisplay.textContent = savedData['Họ và tên'];
      }
    }
  }

  // 2. Thiết lập trạng thái ban đầu
  saveBtn.style.display = 'none';
  loadProfileData(); // Gọi hàm tải dữ liệu ngay khi trang được mở

  // 3. Hàm bật chế độ chỉnh sửa
  function enableEditing() {
    editableInputs.forEach(input => {
      input.readOnly = false;
      input.style.background = '#fff';
    });
    if (editableInputs.length > 0) {
      editableInputs[0].focus();
    }
    editBtn.style.display = 'none';
    saveBtn.style.display = 'block';
  }

  // 4. Hàm tắt chế độ chỉnh sửa và LƯU LẠI
  function disableEditing() {
    const dataToSave = {};
    
    editableInputs.forEach(input => {
      input.readOnly = true;
      input.style.background = '#e6f9ed';
      
      // ⭐ THAY ĐỔI 2: Thu thập dữ liệu từ các ô input để lưu
      const key = input.placeholder.replace(' *', '');
      dataToSave[key] = input.value;
    });

    // ⭐ THAY ĐỔI 3: Lưu đối tượng dữ liệu vào localStorage dưới dạng chuỗi JSON
    localStorage.setItem('profileData', JSON.stringify(dataToSave));
    console.log("Dữ liệu đã được lưu vào localStorage:", dataToSave);

    saveBtn.style.display = 'none';
    editBtn.style.display = 'block';

    // Cập nhật lại tên hiển thị sau khi lưu
    loadProfileData(); 
    
    alert('Thông tin đã được cập nhật!');
  }

  // 5. Gán sự kiện click cho các nút
  editBtn.addEventListener('click', enableEditing);
  saveBtn.addEventListener('click', disableEditing);
});