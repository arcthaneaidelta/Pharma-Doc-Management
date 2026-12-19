import React, { Suspense, lazy, useCallback, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LoadingScreen } from './components/brand/LoadingScreen';

const LandingPage = lazy(() =>
  import('./pages/marketing/LandingPage').then((m) => ({ default: m.LandingPage }))
);
const PlatformPage = lazy(() =>
  import('./pages/marketing/MarketingSubPages').then((m) => ({ default: m.PlatformPage }))
);
const CompliancePage = lazy(() =>
  import('./pages/marketing/MarketingSubPages').then((m) => ({ default: m.CompliancePage }))
);
const WorkflowsPage = lazy(() =>
  import('./pages/marketing/MarketingSubPages').then((m) => ({ default: m.WorkflowsPage }))
);
const SecurityPage = lazy(() =>
  import('./pages/marketing/MarketingSubPages').then((m) => ({ default: m.SecurityPage }))
);
const ContactPage = lazy(() =>
  import('./pages/marketing/MarketingSubPages').then((m) => ({ default: m.ContactPage }))
);

const DashboardPage = lazy(() =>
  import('./pages/app/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const DocumentsPage = lazy(() =>
  import('./pages/app/DocumentsPage').then((m) => ({ default: m.DocumentsPage }))
);
const DocumentDetailPage = lazy(() =>
  import('./pages/app/DocumentDetailPage').then((m) => ({ default: m.DocumentDetailPage }))
);
const EditorPage = lazy(() =>
  import('./pages/app/EditorPage').then((m) => ({ default: m.EditorPage }))
);
const ApprovalsPage = lazy(() =>
  import('./pages/app/ApprovalsPage').then((m) => ({ default: m.ApprovalsPage }))
);
const ApprovalDetailPage = lazy(() =>
  import('./pages/app/ApprovalDetailPage').then((m) => ({ default: m.ApprovalDetailPage }))
);
const AuditTrailPage = lazy(() =>
  import('./pages/app/AuditTrailPage').then((m) => ({ default: m.AuditTrailPage }))
);
const ComparisonPage = lazy(() =>
  import('./pages/app/ComparisonPage').then((m) => ({ default: m.ComparisonPage }))
);
const UsersPage = lazy(() =>
  import('./pages/app/UsersPage').then((m) => ({ default: m.UsersPage }))
);
const RolesPage = lazy(() =>
  import('./pages/app/RolesPage').then((m) => ({ default: m.RolesPage }))
);
const SettingsPage = lazy(() =>
  import('./pages/app/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);

const RouteFallback: React.FC = () => (
  <div className="min-h-screen bg-[#F7F7F2] flex items-center justify-center">
    <div className="w-40 space-y-2 text-center">
      <div className="h-[2px] w-full bg-[#E4E8E1] overflow-hidden rounded-full">
        <div className="h-full w-1/2 bg-[#193D35] animate-pulse rounded-full" />
      </div>
      <p className="text-[11px] text-[#69736E]">Loading workspace...</p>
    </div>
  </div>
);

export const App: React.FC = () => {
  const [showSplash, setShowSplash] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('veridian_splash_shown') !== '1';
    } catch {
      return true;
    }
  });

  const handleSplashComplete = useCallback(() => {
    try {
      sessionStorage.setItem('veridian_splash_shown', '1');
    } catch {
      // ignore storage errors
    }
    setShowSplash(false);
  }, []);

  return (
    <BrowserRouter>
      {showSplash && <LoadingScreen onComplete={handleSplashComplete} />}
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          {/* Public Marketing Website */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/platform" element={<PlatformPage />} />
          <Route path="/compliance" element={<CompliancePage />} />
          <Route path="/workflows" element={<WorkflowsPage />} />
          <Route path="/security" element={<SecurityPage />} />
          <Route path="/contact" element={<ContactPage />} />

          {/* Application Experience */}
          <Route path="/app" element={<Navigate to="/app/dashboard" replace />} />
          <Route path="/app/dashboard" element={<DashboardPage />} />
          <Route path="/app/documents" element={<DocumentsPage />} />
          <Route path="/app/documents/:id" element={<DocumentDetailPage />} />
          <Route path="/app/editor/:id" element={<EditorPage />} />
          <Route path="/app/approvals" element={<ApprovalsPage />} />
          <Route path="/app/approvals/:id" element={<ApprovalDetailPage />} />
          <Route path="/app/audit-trail" element={<AuditTrailPage />} />
          <Route path="/app/comparison" element={<ComparisonPage />} />
          <Route path="/app/users" element={<UsersPage />} />
          <Route path="/app/roles" element={<RolesPage />} />
          <Route path="/app/settings" element={<SettingsPage />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

export default App;
