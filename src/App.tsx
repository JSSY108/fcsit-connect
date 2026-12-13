import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { AuthView } from './views/AuthView';
import { HomeView } from './views/HomeView';
import { EventsView } from './views/EventsView';
import { EventDetailView } from './views/EventDetailView';
import { GrabRakanView } from './views/GrabRakanView';
import { DirectoryView } from './views/DirectoryView';
import { ProfileView } from './views/ProfileView';
import { ClubDashboardView } from './views/ClubDashboardView';
import { AdminView } from './views/AdminView';

const AppShell: React.FC = () => {
  const { activeView, currentUser, toast } = useApp();

  const renderView = () => {
    if (!currentUser || activeView === 'auth') return <AuthView />;
    switch (activeView) {
      case 'home':
        return <HomeView />;
      case 'events':
        return <EventsView />;
      case 'event-detail':
        return <EventDetailView />;
      case 'grab-rakan':
        return <GrabRakanView />;
      case 'directory':
        return <DirectoryView />;
      case 'profile':
        return <ProfileView />;
      case 'club-dashboard':
        return <ClubDashboardView mode="dashboard" />;
      case 'club-profile':
        return <ClubDashboardView mode="profile" />;
      case 'admin-approvals':
        return <AdminView tab="approvals" />;
      case 'admin-moderation':
        return <AdminView tab="moderation" />;
      case 'admin-users':
        return <AdminView tab="users" />;
      default:
        return <HomeView />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f1f4f7]">
      <Navbar />
      <div className="flex-1">{renderView()}</div>

      {/* Live Toast Feedback */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#07051a] text-white px-4 py-3 rounded-2xl shadow-2xl border border-[#a3e635]/40 text-xs font-semibold flex items-center gap-2.5 animate-fade-in">
          <span className="w-2 h-2 rounded-full bg-[#a3e635]" />
          {toast}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
