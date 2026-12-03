'use client';

import React from 'react';
import { WorkspaceSearchBase } from '@/components/workspace/WorkspaceSearchBase';

export default function WorkspaceMultiObjectSearch({
  params,
}: {
  params: { workspaceId: string };
}) {
  return (
    <WorkspaceSearchBase
      workspaceId={params.workspaceId}
      searchType="multi-object"
      title="Multi-Object Search"
      description="Discover images containing multiple specific objects co-occurring within the same scene."
      defaultQuery="laptop and coffee cup"
      exampleQueries={[
        'laptop and coffee cup',
        'person and bicycle',
        'car and building',
        'watch and headphones',
      ]}
    />
  );
}
