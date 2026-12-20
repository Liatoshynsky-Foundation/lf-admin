'use client';

import { BiographyEditor } from './(components)/BiographyEditor';
import { PAGE_IDS } from '~/constants/pageBlocks';
import { EditablePageLayout } from '~/shared/components/editable-page-layout/EditablePageLayout';

export default function BiographyPageContent() {
  return (
    <EditablePageLayout pageSlug={PAGE_IDS.BIOGRAPHY} headerTitle="Біографія">
      <BiographyEditor />
    </EditablePageLayout>
  );
}
