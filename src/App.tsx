import React, { Suspense, lazy } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { MobileNav } from './components/layout/MobileNav';
import { GlobalSearchModal } from './components/common/GlobalSearchModal';
import { ToastContainer } from './components/common/Toast';
import { LoginView } from './components/auth/LoginView';
import { resolveAuthorizedTab } from './lib/permissions';
import { Role } from './types';

// Lazy-loaded Role Dashboards
const AdminDashboard = lazy(() =>
  import('./components/admin/AdminDashboard').then(m => ({ default: m.AdminDashboard }))
);
const TeacherDashboard = lazy(() =>
  import('./components/teacher/TeacherDashboard').then(m => ({ default: m.TeacherDashboard }))
);
const StudentDashboard = lazy(() =>
  import('./components/student/StudentDashboard').then(m => ({ default: m.StudentDashboard }))
);
const ParentDashboard = lazy(() =>
  import('./components/parent/ParentDashboard').then(m => ({ default: m.ParentDashboard }))
);

// Lazy-loaded Module Views
const StudentsView = lazy(() =>
  import('./components/views/StudentsView').then(m => ({ default: m.StudentsView }))
);
const TeachersView = lazy(() =>
  import('./components/views/TeachersView').then(m => ({ default: m.TeachersView }))
);
const ParentsView = lazy(() =>
  import('./components/views/ParentsView').then(m => ({ default: m.ParentsView }))
);
const ClassesView = lazy(() =>
  import('./components/views/ClassesView').then(m => ({ default: m.ClassesView }))
);
const AttendanceView = lazy(() =>
  import('./components/views/AttendanceView').then(m => ({ default: m.AttendanceView }))
);
const GradesReportCardsView = lazy(() =>
  import('./components/views/GradesReportCardsView').then(m => ({ default: m.GradesReportCardsView }))
);
const AssignmentsView = lazy(() =>
  import('./components/views/AssignmentsView').then(m => ({ default: m.AssignmentsView }))
);
const OnlineExamsView = lazy(() =>
  import('./components/views/OnlineExamsView').then(m => ({ default: m.OnlineExamsView }))
);
const LearningMaterialsView = lazy(() =>
  import('./components/views/LearningMaterialsView').then(m => ({ default: m.LearningMaterialsView }))
);
const TimetableScheduleView = lazy(() =>
  import('./components/views/TimetableScheduleView').then(m => ({ default: m.TimetableScheduleView }))
);
const MessagingView = lazy(() =>
  import('./components/views/MessagingView').then(m => ({ default: m.MessagingView }))
);
const NotificationsView = lazy(() =>
  import('./components/views/NotificationsView').then(m => ({ default: m.NotificationsView }))
);
const FinanceView = lazy(() =>
  import('./components/views/FinanceView').then(m => ({ default: m.FinanceView }))
);
const CalendarView = lazy(() =>
  import('./components/views/CalendarView').then(m => ({ default: m.CalendarView }))
);
const SubjectsView = lazy(() =>
  import('./components/views/SubjectsView').then(m => ({ default: m.SubjectsView }))
);
const ReportsView = lazy(() =>
  import('./components/views/ReportsView').then(m => ({ default: m.ReportsView }))
);
const SettingsView = lazy(() =>
  import('./components/views/SettingsView').then(m => ({ default: m.SettingsView }))
);
const SchoolShowcasePinboard = lazy(() =>
  import('./components/showcase/SchoolShowcasePinboard').then(m => ({
    default: m.SchoolShowcasePinboard
  }))
);

const ViewLoadingFallback: React.FC = () => (
  <div className="space-y-4 animate-pulse">
    <div className="h-24 rounded-2xl bg-white/70 border border-white/80" />
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="h-32 rounded-2xl bg-white/60 border border-white/80" />
      <div className="h-32 rounded-2xl bg-white/60 border border-white/80" />
      <div className="h-32 rounded-2xl bg-white/60 border border-white/80" />
    </div>
  </div>
);

const renderRoleDashboard = (activeRole: Role) => {
  switch (activeRole) {
    case 'admin':
      return <AdminDashboard />;
    case 'teacher':
      return <TeacherDashboard />;
    case 'parent':
      return <ParentDashboard />;
    case 'student':
    default:
      return <StudentDashboard />;
  }
};

const AppContent: React.FC = () => {
  const { authenticatedUser, role, activeTab } = useApp();

  if (!authenticatedUser) {
    return (
      <>
        <LoginView />
        <ToastContainer />
      </>
    );
  }

  const authorizedTab = resolveAuthorizedTab(role, activeTab);

  const renderActiveView = () => {
    switch (authorizedTab) {
      case 'showcase':
      case 'pins':
        return <SchoolShowcasePinboard />;
      case 'dashboard':
        return renderRoleDashboard(role);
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
        return renderRoleDashboard(role);
    }
  };

  return (
    <div className="min-h-screen relative overflow-x-hidden bg-gradient-to-br from-rose-50/40 via-amber-50/30 to-indigo-50/40 text-zinc-900 flex flex-col antialiased selection:bg-rose-100 selection:text-rose-900">
      {/* Ambient glassmorphic glowing light orbs */}
      <div
        className="fixed -top-40 -end-40 w-96 h-96 rounded-full bg-gradient-to-br from-rose-400/20 via-pink-300/15 to-amber-200/20 blur-3xl pointer-events-none -z-10 animate-pulse"
        style={{ animationDuration: '8s' }}
      />
      <div className="fixed top-1/3 -start-40 w-96 h-96 rounded-full bg-gradient-to-tr from-sky-400/20 via-indigo-300/15 to-purple-200/20 blur-3xl pointer-events-none -z-10" />
      <div className="fixed -bottom-24 end-1/4 w-80 h-80 rounded-full bg-gradient-to-tl from-emerald-300/20 via-teal-200/15 to-amber-200/15 blur-3xl pointer-events-none -z-10" />

      {/* Top Application Header */}
      <Header />

      {/* Main Layout Container */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 gap-6">
        {/* Desktop Sidebar Navigation */}
        <Sidebar />

        {/* Dynamic Center Viewport with Code Splitting */}
        <main className="flex-1 min-w-0 pb-20 md:pb-6">
          <Suspense fallback={<ViewLoadingFallback />}>{renderActiveView()}</Suspense>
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
