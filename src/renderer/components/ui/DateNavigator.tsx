import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react';
import { format } from 'date-fns';
import { useDate } from '../../context/DateContext';

export function DateNavigator() {
  const { selectedDate, goToPrevDay, goToNextDay, goToToday, isCurrentDay } = useDate();

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={goToPrevDay}
        className="rounded-lg p-1.5 text-[var(--muted)] hover:bg-purple-500/10 hover:text-purple-400 transition-colors"
      >
        <ChevronLeft size={20} />
      </button>

      <div className="flex items-center gap-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border)] px-3 py-1.5">
        <CalendarDays size={16} className="text-purple-500" />
        <span className="text-sm font-medium">
          {format(selectedDate, 'EEEE, MMMM d, yyyy')}
        </span>
      </div>

      <button
        onClick={goToNextDay}
        className="rounded-lg p-1.5 text-[var(--muted)] hover:bg-purple-500/10 hover:text-purple-400 transition-colors"
      >
        <ChevronRight size={20} />
      </button>

      {!isCurrentDay && (
        <button
          onClick={goToToday}
          className="rounded-lg bg-purple-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-purple-700 transition-colors"
        >
          Today
        </button>
      )}
    </div>
  );
}
