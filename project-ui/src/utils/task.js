import { differenceInCalendarDays, format, isBefore } from 'date-fns';
import { vi } from 'date-fns/locale';

export const PRIORITIES = [
  { value: 1, label: 'P1', name: 'Ưu tiên 1', color: 'var(--color-p1)' },
  { value: 2, label: 'P2', name: 'Ưu tiên 2', color: 'var(--color-p2)' },
  { value: 3, label: 'P3', name: 'Ưu tiên 3', color: 'var(--color-p3)' },
  { value: 4, label: 'P4', name: 'Ưu tiên 4', color: 'var(--color-p4)' },
];

export const PROJECT_COLORS = ['#db4c3f', '#eb8909', '#fad000', '#7ecc49', '#058527', '#14aaf5', '#246fe0', '#884dff', '#e05194', '#808080'];

export const MAX_DEPTH = 3;

export function priorityOf(value) {
  return PRIORITIES.find((p) => p.value === value) ?? PRIORITIES[3];
}

// Ngày dạng "Hôm nay", "Ngày mai", "Thứ Sáu", "12 thg 12" theo giờ trình duyệt.
export function dayLabel(date, now = new Date()) {
  const diff = differenceInCalendarDays(date, now);
  if (diff === 0) return 'Hôm nay';
  if (diff === 1) return 'Ngày mai';
  if (diff === -1) return 'Hôm qua';
  if (diff > 1 && diff < 7) return format(date, 'EEEE', { locale: vi });
  return format(date, 'd MMM', { locale: vi });
}

// Nhãn + màu deadline của task: đỏ nếu quá hạn, xanh nếu hôm nay.
export function dueInfo(task, now = new Date()) {
  if (!task.dueAt) return null;
  const due = new Date(task.dueAt);
  const days = differenceInCalendarDays(due, now);
  const overdue = !task.isCompleted && (task.hasTime ? isBefore(due, now) : days < 0);
  const label = `${dayLabel(due, now)}${task.hasTime ? ` ${format(due, 'HH:mm')}` : ''}`;
  const tone = overdue ? 'text-p1' : days === 0 ? 'text-green-700' : days === 1 ? 'text-p2' : 'text-ink-600';
  return { label, tone, overdue };
}

// dueAt UTC → giá trị cho ô date/time của form (giờ trình duyệt).
export function toDueInput(task) {
  if (!task?.dueAt) return { date: '', time: '' };
  const due = new Date(task.dueAt);
  return { date: format(due, 'yyyy-MM-dd'), time: task.hasTime ? format(due, 'HH:mm') : '' };
}

export function fromDueInput({ date, time }) {
  if (!date) return null;
  return time ? { date, time } : { date };
}

export function todayInput() {
  return format(new Date(), 'yyyy-MM-dd');
}

// Đếm toàn bộ con + cháu của một task trong cây (để hỏi xác nhận khi xóa).
export function countDescendants(task) {
  return (task.children ?? []).reduce((sum, child) => sum + 1 + countDescendants(child), 0);
}
