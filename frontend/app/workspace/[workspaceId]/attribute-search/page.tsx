'use client';

import React from 'react';
import { WorkspaceSearchBase } from '@/components/workspace/WorkspaceSearchBase';

export default function WorkspaceAttributeSearch({
  params,
}: {
  params: { workspaceId: string };
}) {
  return (
    <WorkspaceSearchBase
      workspaceId={params.workspaceId}
      searchType="attribute"
      title="Attribute & Color Search"
      description="Query visual attributes including color schemes, lighting styles, materials, and dominant tones."
      defaultQuery="red shirt"
      exampleQueries={[
        'red shirt',
        'golden sunset warm tone',
        'monochrome dark minimalist',
        'green grass forest',
      ]}
    />
  );
}
