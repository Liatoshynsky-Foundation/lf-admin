'use client';

import { Box, Typography } from '@mui/material';

import { PartnerRecordCard } from './PartnerRecordCard';
import { styles } from './PartnersPageContent.styles';
import { PARTNERS_EMPTY_MESSAGE, PARTNERS_ERROR, PARTNERS_LOADING, PARTNERS_PAGE_TITLE } from '~/constants/partners';
import CollapsibleBlock from '~/ds-components/collapsible-block/CollapsibleBlock';
import { ContentPageLayout } from '~/shared/components/content-page-layout/ContentPageLayout';
import { EmptyState } from '~/shared/components/empty-state';
import { usePartnerItems } from '~/shared/hooks/use-partner-items/usePartnerItems';

const PartnersPageContent = () => {
  const { items, loading } = usePartnerItems();

  if (loading) {
    return (
      <EmptyState
        title={PARTNERS_LOADING.title}
        description={PARTNERS_LOADING.description}
        dataTestId="partners-loading"
      />
    );
  }

  if (!items) {
    return (
      <EmptyState title={PARTNERS_ERROR.title} description={PARTNERS_ERROR.description} dataTestId="partners-error" />
    );
  }

  return (
    <ContentPageLayout title={<Typography variant="h4">{PARTNERS_PAGE_TITLE}</Typography>} showBackButton={false}>
      <CollapsibleBlock title={PARTNERS_PAGE_TITLE} defaultExpanded>
        {items.length === 0 && (
          <Typography variant="body2" color="text.secondary">
            {PARTNERS_EMPTY_MESSAGE}
          </Typography>
        )}
        <Box sx={styles.list} data-testid="partners-list">
          {items.map((record, index) => (
            <PartnerRecordCard key={record.id} record={record} index={index} />
          ))}
        </Box>
      </CollapsibleBlock>
    </ContentPageLayout>
  );
};

export default PartnersPageContent;
