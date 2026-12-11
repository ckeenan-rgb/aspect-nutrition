import { useState, useEffect } from 'react';
import { useAuth } from './lib/auth';
import { useStore } from './store/useStore';
import { Sidebar } from './components/Sidebar';
import { DayView } from './components/DayView';
import { WeekView } from './components/WeekView';
import { MonthView } from './components/MonthView';
import { CalculationsView } from './components/CalculationsView';
import { FoodPreferences } from './components/FoodPreferences';
import { FoodLibrary } from './components/FoodLibrary';
import { ProfileSetup } from './components/ProfileSetup';
import { DailyCheckIn } from './components/DailyCheckIn';
import { WeeklyCheckIn } from './components/WeeklyCheckIn';
import { TrainingCalendar } from './components/TrainingCalendar';
import { SignIn } from './components/auth/SignIn';
import { SignUp } from './components/auth/SignUp';

function App() {
  const { user, loading } = useAuth();
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <div className="text-center space-y-3">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-zinc-300 border-t-blue-600" />
          <p className="text-sm text-zinc-500">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return authMode === 'signin'
      ? <SignIn onToggle={() => setAuthMode('signup')} />
      : <SignUp onToggle={() => setAuthMode('signin')} />;
  }

  return <AuthenticatedApp userId={user.id} />;
}

function AuthenticatedApp({ userId }: { userId: string }) {
  const hydrateFromSupabase = useStore((s) => s.hydrateFromSupabase);

  useEffect(() => {
    hydrateFromSupabase(userId);
  }, [userId, hydrateFromSupabase]);

  const profile = useStore((s) => s.profile);
  const viewMode = useStore((s) => s.viewMode);
  const showProfile = useStore((s) => s.showProfile);
  const showDailyCheckIn = useStore((s) => s.showDailyCheckIn);
  const showWeeklyCheckIn = useStore((s) => s.showWeeklyCheckIn);
  const showFoodPreferences = useStore((s) => s.showFoodPreferences);
  const showFoodLibrary = useStore((s) => s.showFoodLibrary);
  const showTrainingCalendar = useStore((s) => s.showTrainingCalendar);
  const setShowProfile = useStore((s) => s.setShowProfile);
  const hydrated = useStore((s) => s.hydrated);

  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <div className="text-center space-y-3">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-zinc-300 border-t-blue-600" />
          <p className="text-sm text-zinc-500">Loading your data...</p>
        </div>
      </div>
    );
  }

  if (!profile || showProfile) {
    return (
      <div className="min-h-screen bg-zinc-50">
        <ProfileSetup />
        {showProfile && profile && (
          <div className="fixed top-6 right-6">
            <button
              onClick={() => setShowProfile(false)}
              className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-zinc-600 shadow-sm ring-1 ring-zinc-200 hover:bg-zinc-50"
            >
              Back
            </button>
          </div>
        )}
      </div>
    );
  }

  if (showDailyCheckIn) return <DailyCheckIn />;
  if (showWeeklyCheckIn) return <WeeklyCheckIn />;
  if (showFoodPreferences) return <FoodPreferences />;
  if (showFoodLibrary) return <FoodLibrary />;
  if (showTrainingCalendar) return <TrainingCalendar />;

  return (
    <div className="flex min-h-screen bg-zinc-100">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-8">
        <div className="mx-auto max-w-6xl">
          {viewMode === 'day' && <DayView />}
          {viewMode === 'week' && <WeekView />}
          {viewMode === 'month' && <MonthView />}
          {viewMode === 'calculations' && <CalculationsView />}
        </div>
      </main>
    </div>
  );
}

export default App;
