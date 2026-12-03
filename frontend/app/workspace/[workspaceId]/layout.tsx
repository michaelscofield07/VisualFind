import React from 'react';
import type { Metadata } from 'next';
import { WorkspaceProvider } from '@/components/workspace/WorkspaceContext';
import { DashboardProvider } from '@/components/dashboard/DashboardProvider';
import { WorkspaceShell } from '@/components/workspace/WorkspaceShell';

export const metadata: Metadata = {
  title: 'Workspace — VisualFind',
  description: 'Independent VisualFind image workspace for search, grouping, pipelines and exports.',
};

export default function WorkspaceLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { workspaceId: string };
}) {
  return (
    <DashboardProvider>
      <WorkspaceProvider>
        <WorkspaceShell workspaceId={params.workspaceId}>
          {children}
        </WorkspaceShell>
      </WorkspaceProvider>
    </DashboardProvider>
  );
}
