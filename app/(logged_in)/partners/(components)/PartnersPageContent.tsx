'use client';

import { Box, Typography } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';

import { PartnerRecordCard } from './PartnerRecordCard';
import { styles } from './PartnersPageContent.styles';
import {
  PARTNERS_EMPTY_MESSAGE,
  PARTNERS_ERROR,
  PARTNERS_LOADING,
  PARTNERS_PAGE_TITLE,
  PARTNERS_SAVE_BUTTON_LABEL,
  PARTNERS_SAVE_ERROR,
  PARTNERS_SAVE_SUCCESS,
  PARTNERS_SAVING_BUTTON_LABEL
} from '~/constants/partners';
import Button from '~/ds-components/button/Button';
import CollapsibleBlock from '~/ds-components/collapsible-block/CollapsibleBlock';
import { ContentPageLayout } from '~/shared/components/content-page-layout/ContentPageLayout';
import { EmptyState } from '~/shared/components/empty-state';
import { type PartnerRecord, usePartnerItems } from '~/shared/hooks/use-partner-items/usePartnerItems';
import { useSavePartnerItems } from '~/shared/hooks/use-save-partner-items/useSavePartnerItems';
import { useUnsavedChanges } from '~/shared/hooks/use-unsaved-changes/useUnsavedChanges';
import { useStore } from '~/store';
import {
  arePartnerRecordsEqual,
  getPartnerUrlError,
  normalizePartnerUrl,
  trimPartnerRecord
} from '~/utils/partnerFields';

const PartnersPageContent = () => {
  const { items, loading } = usePartnerItems();
  const { savePartnerItems } = useSavePartnerItems();
  const setGlobalSaving = useStore((state) => state.setIsSaving);
  const [formItems, setFormItems] = useState<PartnerRecord[] | null>(null);
  const [savedItems, setSavedItems] = useState<PartnerRecord[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [showUrlErrors, setShowUrlErrors] = useState(false);
  const savingRef = useRef(false);

  useEffect(() => {
    if (!items) return;

    setFormItems(items);
    setSavedItems(items);
  }, [items]);

  const hasUnsavedChanges = savedItems !== null && formItems !== null && !arePartnerRecordsEqual(formItems, savedItems);

  useUnsavedChanges(hasUnsavedChanges);

  if (loading || (items !== null && savedItems === null)) {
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

  const records = formItems ?? items;

  const updateItem = (updated: PartnerRecord) =>
    setFormItems(records.map((item) => (item.id === updated.id ? updated : item)));

  const handleSave = async () => {
    if (savingRef.current || !hasUnsavedChanges) return;

    setShowUrlErrors(true);
    const input = formItems.map((record) => ({
      ...trimPartnerRecord(record),
      url: normalizePartnerUrl(record.url)
    }));
    const invalidUrl = input.map(({ url }) => getPartnerUrlError(url)).find(Boolean);
    if (invalidUrl) {
      toast.error(invalidUrl);
      return;
    }

    savingRef.current = true;
    setSaving(true);
    setGlobalSaving(true);

    try {
      const saved = await savePartnerItems(input);
      setFormItems(saved);
      setSavedItems(saved);
      setShowUrlErrors(false);
      toast.success(PARTNERS_SAVE_SUCCESS);
    } catch {
      toast.error(PARTNERS_SAVE_ERROR);
    } finally {
      savingRef.current = false;
      setSaving(false);
      setGlobalSaving(false);
    }
  };

  return (
    <ContentPageLayout
      title={<Typography variant="h4">{PARTNERS_PAGE_TITLE}</Typography>}
      showBackButton={false}
      rightActions={
        <Button
          variant="filled"
          color="tertiary"
          size="medium"
          onClick={() => void handleSave()}
          disabled={!hasUnsavedChanges || saving}
        >
          {saving ? PARTNERS_SAVING_BUTTON_LABEL : PARTNERS_SAVE_BUTTON_LABEL}
        </Button>
      }
    >
      <CollapsibleBlock title={PARTNERS_PAGE_TITLE} defaultExpanded>
        {records.length === 0 && (
          <Typography variant="body2" color="text.secondary">
            {PARTNERS_EMPTY_MESSAGE}
          </Typography>
        )}
        <Box sx={styles.list} data-testid="partners-list">
          {records.map((record, index) => (
            <PartnerRecordCard
              key={record.id}
              record={record}
              index={index}
              onChange={updateItem}
              showUrlErrors={showUrlErrors}
              disabled={saving}
            />
          ))}
        </Box>
      </CollapsibleBlock>
    </ContentPageLayout>
  );
};

export default PartnersPageContent;
