import { denverDateKey } from '@/lib/seasonal-items';
export function isSeasonalNoticeVisible(notice: { showUntil: string }, now: Date): boolean {
  return denverDateKey(now) <= notice.showUntil;
}
