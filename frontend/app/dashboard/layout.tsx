import type { Metadata } from 'next';
import './dashboard.css';
import { DashboardProvider } from '@/components/dashboard/DashboardProvider';
import { WorkspaceProvider } from '@/components/workspace/WorkspaceContext';
import { PikaDashboardLayout } from '@/components/dashboard/PikaDashboardLayout';

export const metadata: Metadata = {
  title: 'VisualFind — Workspaces & Image Intelligence',
  description:
    'VisualFind dashboard: Discover, manage and organize image collections across independent workspaces.',
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardProvider>
      <WorkspaceProvider>
        <PikaDashboardLayout>{children}</PikaDashboardLayout>
      </WorkspaceProvider>
    </DashboardProvider>
  );
}
