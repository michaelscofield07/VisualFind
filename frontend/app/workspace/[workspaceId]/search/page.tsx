'use client';

import React from 'react';
import { WorkspaceSearchBase } from '@/components/workspace/WorkspaceSearchBase';

export default function WorkspaceNaturalLanguageSearch({
  params,
}: {
  params: { workspaceId: string };
}) {
  return (
    <WorkspaceSearchBase
      workspaceId={params.workspaceId}
      searchType="natural"
      title="Natural-Language Search"
      description="Find images using ordinary conversational queries without knowing technical tags."
      defaultQuery="A golden retriever playing in a park"
      exampleQueries={[
        'A golden retriever playing in a park',
        'A person wearing a red jacket',
        'A car parked near a building',
        'Sunset over the ocean with waves',
      ]}
    />
  );
}
