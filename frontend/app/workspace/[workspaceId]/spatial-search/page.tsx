'use client';

import React from 'react';
import { WorkspaceSearchBase } from '@/components/workspace/WorkspaceSearchBase';

export default function WorkspaceSpatialSearch({
  params,
}: {
  params: { workspaceId: string };
}) {
  return (
    <WorkspaceSearchBase
      workspaceId={params.workspaceId}
      searchType="spatial"
      title="Spatial Search"
      description="Find scenes based on the spatial and positional relationship between distinct objects."
      defaultQuery="person near vehicle"
      exampleQueries={[
        'person near vehicle',
        'laptop on desk',
        'dog in park',
        'mug beside computer',
      ]}
    />
  );
}
