import { createContext, useContext, useState, type ReactNode } from 'react';
import { format, addDays, subDays, isToday } from 'date-fns';

interface DateContextValue {
  selectedDate: Date;
  dateString: string; // YYYY-MM-DD format for DB queries
  goToNextDay: () => void;
  goToPrevDay: () => void;
  goToToday: () => void;
  setDate: (date: Date) => void;
  isCurrentDay: boolean;
}

const DateContext = createContext<DateContextValue | null>(null);

export function DateProvider({ children }: { children: ReactNode }) {
  const [selectedDate, setSelectedDate] = useState(new Date());

  const value: DateContextValue = {
    selectedDate,
    dateString: format(selectedDate, 'yyyy-MM-dd'),
    goToNextDay: () => setSelectedDate(prev => addDays(prev, 1)),
    goToPrevDay: () => setSelectedDate(prev => subDays(prev, 1)),
    goToToday: () => setSelectedDate(new Date()),
    setDate: setSelectedDate,
    isCurrentDay: isToday(selectedDate),
  };

  return <DateContext.Provider value={value}>{children}</DateContext.Provider>;
}

export function useDate() {
  const ctx = useContext(DateContext);
  if (!ctx) throw new Error('useDate must be used within DateProvider');
  return ctx;
}
