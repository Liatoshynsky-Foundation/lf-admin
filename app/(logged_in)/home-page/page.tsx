'use client';

import { HomePageEditor } from './(components)/HomePageEditor';
import { PAGE_IDS } from '~/constants/pageBlocks';
import { EditablePageLayout } from '~/shared/components/editable-page-layout/EditablePageLayout';

export default function HomePageContent() {
  return (
    <EditablePageLayout pageSlug={PAGE_IDS.HOME} headerTitle="Головна сторінка">
      <HomePageEditor />
    </EditablePageLayout>
  );
}
