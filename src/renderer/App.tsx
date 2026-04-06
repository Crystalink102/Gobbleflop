import { HashRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import { ThemeProvider } from './context/ThemeContext';
import { DateProvider } from './context/DateContext';
import { Sidebar } from './components/ui/Sidebar';
import { DashboardPage } from './pages/DashboardPage';
import { FoodLogPage } from './pages/FoodLogPage';
import { WeightPage } from './pages/WeightPage';
import { ExercisePage } from './pages/ExercisePage';
import { GoalsPage } from './pages/GoalsPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';

export function App() {
  return (
    <ThemeProvider>
      <DateProvider>
        <HashRouter>
          <div className="flex h-screen overflow-hidden">
            <Sidebar />
            <main className="flex-1 overflow-y-auto">
              <Routes>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/food-log" element={<FoodLogPage />} />
                <Route path="/weight" element={<WeightPage />} />
                <Route path="/exercise" element={<ExercisePage />} />
                <Route path="/goals" element={<GoalsPage />} />
                <Route path="/reports" element={<ReportsPage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Routes>
            </main>
          </div>
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: 'var(--bg-card)',
                color: 'var(--text)',
                border: '1px solid var(--border)',
              },
            }}
          />
        </HashRouter>
      </DateProvider>
    </ThemeProvider>
  );
}
