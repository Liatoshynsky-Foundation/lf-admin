'use client';

import { Box, Typography } from '@mui/material';

import { styles } from './FaqPageContent.styles';
import { FaqRecordCard } from './FaqRecordCard';
import { FAQ_BLOCK_DESCRIPTION, FAQ_ERROR, FAQ_LOADING, FAQ_PAGE_TITLE } from '~/constants/faq';
import CollapsibleBlock from '~/ds-components/collapsible-block/CollapsibleBlock';
import { ContentPageLayout } from '~/shared/components/content-page-layout/ContentPageLayout';
import { EmptyState } from '~/shared/components/empty-state';
import { useFaqItems } from '~/shared/hooks/use-faq-items/useFaqItems';

const FaqPageContent = () => {
  const { items, loading } = useFaqItems();

  if (loading) {
    return <EmptyState title={FAQ_LOADING.title} description={FAQ_LOADING.description} dataTestId="faq-loading" />;
  }

  if (!items) {
    return <EmptyState title={FAQ_ERROR.title} description={FAQ_ERROR.description} dataTestId="faq-error" />;
  }

  return (
    <ContentPageLayout title={<Typography variant="h4">{FAQ_PAGE_TITLE}</Typography>} showBackButton={false}>
      <CollapsibleBlock title={FAQ_PAGE_TITLE} defaultExpanded>
        <Typography variant="body2" sx={styles.description}>
          {FAQ_BLOCK_DESCRIPTION}
        </Typography>
        <Box sx={styles.list} data-testid="faq-list">
          {items.map((record, index) => (
            <FaqRecordCard key={record.id} record={record} index={index} />
          ))}
        </Box>
      </CollapsibleBlock>
    </ContentPageLayout>
  );
};

export default FaqPageContent;
