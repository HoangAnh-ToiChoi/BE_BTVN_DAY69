import { TZDate } from '@date-fns/tz';
import { addDays, format, startOfDay } from 'date-fns';

// Mọi mốc trả về là Date (thời điểm UTC) để query DB; "ngày" luôn hiểu theo múi giờ tz của người dùng.

export function startOfTodayIn(tz: string, now = new Date()) {
  return new Date(startOfDay(new TZDate(now, tz)).getTime());
}

// Khoảng nửa mở [đầu ngày hôm nay, đầu ngày hôm nay + days) theo tz.
export function dayRange(tz: string, days = 1, now = new Date()) {
  const start = startOfDay(new TZDate(now, tz));
  return { start: new Date(start.getTime()), end: new Date(addDays(start, days).getTime()) };
}

// "2026-12-05" + "14:30" (giờ địa phương tz) → thời điểm UTC. Không có giờ thì lấy 00:00.
export function localToUtc(date: string, time: string | undefined, tz: string) {
  const [year, month, day] = date.split('-').map(Number);
  const [hour, minute] = (time ?? '00:00').split(':').map(Number);
  return new Date(new TZDate(year, month - 1, day, hour, minute, tz).getTime());
}

// Thời điểm UTC → khóa ngày "yyyy-MM-dd" theo tz (để nhóm Upcoming).
export function localDateKey(date: Date, tz: string) {
  return format(new TZDate(date, tz), 'yyyy-MM-dd');
}

// 7 khóa ngày liên tiếp bắt đầu từ hôm nay theo tz.
export function nextDateKeys(tz: string, days: number, now = new Date()) {
  const start = startOfDay(new TZDate(now, tz));
  return Array.from({ length: days }, (_, index) => format(addDays(start, index), 'yyyy-MM-dd'));
}
