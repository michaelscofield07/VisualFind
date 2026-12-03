'use client';

import React from 'react';
import { WorkspaceSearchBase } from '@/components/workspace/WorkspaceSearchBase';

export default function WorkspaceConditionalSearch({
  params,
}: {
  params: { workspaceId: string };
}) {
  return (
    <WorkspaceSearchBase
      workspaceId={params.workspaceId}
      searchType="conditional"
      title="Conditional Search (AND / OR / NOT)"
      description="Combine multiple conditions and exclude unwanted visual features using boolean operators."
      defaultQuery="car OR bicycle"
      exampleQueries={[
        'car OR bicycle',
        'person AND laptop',
        'sunset OR beach',
        'camera AND watch',
      ]}
    />
  );
}
