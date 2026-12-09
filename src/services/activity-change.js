// Compare normalized values, including dates and ObjectIds, not object references.
const labels = {
  title: 'Tên hoạt động', category_id: 'Danh mục', description: 'Mô tả',
  content: 'Nội dung chương trình', image_url: 'Hình ảnh', location: 'Địa điểm',
  start_time: 'Thời gian bắt đầu', end_time: 'Thời gian kết thúc',
  registration_deadline: 'Hạn đăng ký', max_participants: 'Số lượng tối đa',
  status: 'Trạng thái',
};
const dates = new Set(['start_time', 'end_time', 'registration_deadline']);
const statuses = { draft: 'Bản nháp', ongoing: 'Đang mở / đang diễn ra', completed: 'Đã kết thúc', cancelled: 'Đã hủy' };
const normalize = (key, value) => {
  if (value == null) return '';
  if (dates.has(key)) return new Date(value).getTime();
  if (key === 'max_participants') return Number(value);
  return String(value).trim();
};
const format = (key, value) => {
  if (value == null || value === '') return 'Chưa có';
  if (dates.has(key)) return new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh', dateStyle: 'short', timeStyle: 'short',
  }).format(new Date(value));
  if (key === 'status') return statuses[value] ?? String(value);
  return String(value);
};
export const describeActivityChanges = (before, after) => {
  const changes = [];
  for (const [key, label] of Object.entries(labels)) {
    if (normalize(key, before[key]) === normalize(key, after[key])) continue;
    if (['content', 'description', 'image_url', 'category_id'].includes(key)) {
      changes.push(label + ': đã cập nhật');
    } else {
      changes.push(label + ': ' + format(key, before[key]) + ' → ' + format(key, after[key]));
    }
  }
  if (!changes.length) return null;
  return {
    title: after.status === 'cancelled' && before.status !== 'cancelled' ? 'Hoạt động đã bị hủy' : 'Thông tin hoạt động đã thay đổi',
    message: after.title + '\n' + changes.join('\n'),
    type: 'activity',
  };
};
