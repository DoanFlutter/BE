import test from 'node:test';
import assert from 'node:assert/strict';
import { describeActivityChanges } from '../src/services/activity-change.js';
const before = { title: 'Workshop', location: 'A', start_time: new Date('2027-01-01T01:00:00Z'), max_participants: 100, status: 'ongoing' };
test('no notification for equivalent dates and numeric values', () => {
  assert.equal(describeActivityChanges(before, { ...before, start_time: '2027-01-01T01:00:00Z', max_participants: '100' }), null);
});
test('location changes include old and new values', () => {
  const n = describeActivityChanges(before, { ...before, location: 'B' });
  assert.equal(n.type, 'activity');
  assert.match(n.message, /Địa điểm: A → B/);
});
test('cancellation has its own title', () => {
  assert.equal(describeActivityChanges(before, { ...before, status: 'cancelled' }).title, 'Hoạt động đã bị hủy');
});
test('content changes do not put raw HTML in notification', () => {
  assert.match(describeActivityChanges(before, { ...before, content: '<p>New</p>' }).message, /Nội dung chương trình: đã cập nhật/);
});
