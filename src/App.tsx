import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { MobileNav } from './components/layout/MobileNav';
import { GlobalSearchModal } from './components/common/GlobalSearchModal';
import { ToastContainer } from './components/common/Toast';

// Role Dashboards
import { AdminDashboard } from './components/admin/AdminDashboard';
import { TeacherDashboard } from './components/teacher/TeacherDashboard';
import { StudentDashboard } from './components/student/StudentDashboard';
import { ParentDashboard } from './components/parent/ParentDashboard';

// Module Views
import { StudentsView } from './components/views/StudentsView';
import { TeachersView } from './components/views/TeachersView';
import { ParentsView } from './components/views/ParentsView';
import { ClassesView } from './components/views/ClassesView';
import { AttendanceView } from './components/views/AttendanceView';
import { GradesReportCardsView } from './components/views/GradesReportCardsView';
import { AssignmentsView } from './components/views/AssignmentsView';
import { OnlineExamsView } from './components/views/OnlineExamsView';
import { LearningMaterialsView } from './components/views/LearningMaterialsView';
import { TimetableScheduleView } from './components/views/TimetableScheduleView';
import { MessagingView } from './components/views/MessagingView';
import { NotificationsView } from './components/views/NotificationsView';
import { FinanceView } from './components/views/FinanceView';
import { CalendarView } from './components/views/CalendarView';
import { SubjectsView } from './components/views/SubjectsView';
import { ReportsView } from './components/views/ReportsView';
import { SettingsView } from './components/views/SettingsView';
import { SchoolShowcasePinboard } from './components/showcase/SchoolShowcasePinboard';

const AppContent: React.FC = () => {
  const { role, activeTab, toasts, removeToast } = useApp();

  const renderActiveView = () => {
    switch (activeTab) {
      case 'showcase':
      case 'pins':
        return <SchoolShowcasePinboard />;
      case 'dashboard':
        switch (role) {
          case 'admin':
            return <AdminDashboard />;
          case 'teacher':
            return <TeacherDashboard />;
          case 'student':
            return <StudentDashboard />;
          case 'parent':
            return <ParentDashboard />;
          default:
            return <AdminDashboard />;
        }
      case 'students':
        return <StudentsView />;
      case 'teachers':
        return <TeachersView />;
      case 'parents':
        return <ParentsView />;
      case 'classes':
        return <ClassesView />;
      case 'attendance':
        return <AttendanceView />;
      case 'grades':
        return <GradesReportCardsView />;
      case 'assignments':
        return <AssignmentsView />;
      case 'exams':
        return <OnlineExamsView />;
      case 'materials':
        return <LearningMaterialsView />;
      case 'schedule':
        return <TimetableScheduleView />;
      case 'messages':
        return <MessagingView />;
      case 'notifications':
        return <NotificationsView />;
      case 'finance':
        return <FinanceView />;
      case 'calendar':
        return <CalendarView />;
      case 'subjects':
        return <SubjectsView />;
      case 'reports':
        return <ReportsView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <AdminDashboard />;
    }
  };

  return (
    <div className="min-h-screen relative overflow-x-hidden bg-gradient-to-br from-rose-50/40 via-amber-50/30 to-indigo-50/40 text-zinc-900 flex flex-col antialiased selection:bg-rose-100 selection:text-rose-900">
      {/* Ambient glassmorphic glowing light orbs */}
      <div
        className="fixed -top-40 -end-40 w-96 h-96 rounded-full bg-gradient-to-br from-rose-400/20 via-pink-300/15 to-amber-200/20 blur-3xl pointer-events-none -z-10 animate-pulse"
        style={{ animationDuration: '8s' }}
      />
      <div
        className="fixed top-1/3 -start-40 w-96 h-96 rounded-full bg-gradient-to-tr from-sky-400/20 via-indigo-300/15 to-purple-200/20 blur-3xl pointer-events-none -z-10"
      />
      <div
        className="fixed -bottom-24 end-1/4 w-80 h-80 rounded-full bg-gradient-to-tl from-emerald-300/20 via-teal-200/15 to-amber-200/15 blur-3xl pointer-events-none -z-10"
      />

      {/* Top Application Header */}
      <Header />

      {/* Main Layout Container */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 gap-6">
        {/* Desktop Sidebar Navigation */}
        <Sidebar />

        {/* Dynamic Center Viewport */}
        <main className="flex-1 min-w-0 pb-20 md:pb-6">
          {renderActiveView()}
        </main>
      </div>

      {/* Bottom Navigation for Mobile */}
      <MobileNav />

      {/* Global Quick Search Dialog (Cmd/Ctrl + K) */}
      <GlobalSearchModal />

      {/* Toast Notification Container */}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
