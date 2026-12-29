'use client';

import { Box, Typography } from '@mui/material';
import { useEffect, useState } from 'react';

import { PartnerRecordCard } from './PartnerRecordCard';
import { styles } from './PartnersPageContent.styles';
import { PARTNERS_EMPTY_MESSAGE, PARTNERS_ERROR, PARTNERS_LOADING, PARTNERS_PAGE_TITLE } from '~/constants/partners';
import CollapsibleBlock from '~/ds-components/collapsible-block/CollapsibleBlock';
import { ContentPageLayout } from '~/shared/components/content-page-layout/ContentPageLayout';
import { EmptyState } from '~/shared/components/empty-state';
import { type PartnerRecord, usePartnerItems } from '~/shared/hooks/use-partner-items/usePartnerItems';
import { useUnsavedChanges } from '~/shared/hooks/use-unsaved-changes/useUnsavedChanges';
import { arePartnerRecordsEqual } from '~/utils/partnerFields';

const PartnersPageContent = () => {
  const { items, loading, refetch } = usePartnerItems();
  const [formItems, setFormItems] = useState<PartnerRecord[] | null>(null);

  useEffect(() => {
    if (items) setFormItems(items);
  }, [items]);

  const hasUnsavedChanges = items !== null && formItems !== null && !arePartnerRecordsEqual(formItems, items);

  useUnsavedChanges(hasUnsavedChanges);

  if (loading) {
    return (
      <EmptyState
        title={PARTNERS_LOADING.title}
        description={PARTNERS_LOADING.description}
        dataTestId="partners-loading"
      />
    );
  }

  const handleRetry = async () => {
    await refetch();
  };

  const retryAction = {
    label: PARTNERS_ERROR.retryLabel,
    onClick: handleRetry
  };

  if (!items) {
    return (
      <EmptyState
        title={PARTNERS_ERROR.title}
        description={PARTNERS_ERROR.description}
        action={retryAction}
        dataTestId="partners-error"
      />
    );
  }

  const records = formItems ?? items;

  const updateItem = (updated: PartnerRecord) =>
    setFormItems(records.map((item) => (item.id === updated.id ? updated : item)));

  return (
    <ContentPageLayout title={<Typography variant="h4">{PARTNERS_PAGE_TITLE}</Typography>} showBackButton={false}>
      <CollapsibleBlock title={PARTNERS_PAGE_TITLE} defaultExpanded>
        {records.length === 0 && (
          <Typography variant="body2" color="text.secondary">
            {PARTNERS_EMPTY_MESSAGE}
          </Typography>
        )}
        <Box sx={styles.list} data-testid="partners-list">
          {records.map((record, index) => (
            <PartnerRecordCard key={record.id} record={record} index={index} onChange={updateItem} />
          ))}
        </Box>
      </CollapsibleBlock>
    </ContentPageLayout>
  );
};

export default PartnersPageContent;
