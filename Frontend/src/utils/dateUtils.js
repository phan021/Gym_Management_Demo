// Lấy chuỗi ngày hiện tại YYYY-MM-DD theo múi giờ local
export const getTodayDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Kiểm tra ngày giờ (YYYY-MM-DD, HH:mm) có nằm trong quá khứ không
export const isPastDateTime = (dateStr, timeStr = '00:00') => {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [year, month, day] = dateStr.split('-').map(Number);
  const [hour = 0, minute = 0] = String(timeStr || '00:00').split(':').map(Number);
  const target = new Date(year, month - 1, day, hour, minute, 0, 0);
  if (Number.isNaN(target.getTime())) return false;
  return target < new Date();
};

// Chuyển chuỗi ngày/giờ sang YYYY-MM-DD theo múi giờ local
export const toDateInputString = (dateStr) => {
  if (!dateStr) return '';
  if (typeof dateStr === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return dateStr;
  }
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return String(dateStr).split('T')[0];
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Chuyển chuỗi ngày giờ sang YYYY-MM-DDTHH:mm cho input datetime-local
export const toDateTimeLocalString = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '';
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

// Hàm định dạng ngày tháng năm DD/MM/YYYY
export const formatDate = (dateStr) => {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
};

// Hàm định dạng ngày giờ HH:mm DD/MM/YYYY
export const formatDateTime = (dateStr) => {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;

  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${hours}:${minutes} ${day}/${month}/${year}`;
};

// Lấy danh sách 7 ngày trong tuần (từ Thứ Hai đến Chủ Nhật) theo mốc ngày
export const getWeekDays = (currDate = new Date()) => {
  const d = new Date(currDate);
  const day = d.getDay();
  // Chủ nhật là 0 -> coi như ngày thứ 7 của tuần (khoảng cách -6), Thứ 2 là 1 (khoảng cách 0)
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(d.setDate(diff));
  monday.setHours(0, 0, 0, 0);

  const days = [];
  const dayNames = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ Nhật'];

  for (let i = 0; i < 7; i++) {
    const nextDay = new Date(monday);
    nextDay.setDate(monday.getDate() + i);
    days.push({
      date: nextDay,
      dateString: `${nextDay.getFullYear()}-${String(nextDay.getMonth() + 1).padStart(2, '0')}-${String(nextDay.getDate()).padStart(2, '0')}`,
      displayDate: `${String(nextDay.getDate()).padStart(2, '0')}/${String(nextDay.getMonth() + 1).padStart(2, '0')}`,
      dayName: dayNames[i]
    });
  }

  return {
    monday,
    sunday: days[6].date,
    days
  };
};
