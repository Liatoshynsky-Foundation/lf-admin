'use client';

import type { DragEndEvent } from '@dnd-kit/core';
import { Box, Typography } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';

import { styles } from './FaqPageContent.styles';
import { FaqRecordCard } from './FaqRecordCard';
import {
  FAQ_ADD_BUTTON_LABEL,
  FAQ_BLOCK_DESCRIPTION,
  FAQ_ERROR,
  FAQ_ITEMS_LIMIT_MESSAGE,
  FAQ_LOADING,
  FAQ_MAX_ITEMS,
  FAQ_PAGE_TITLE,
  FAQ_SAVE_BUTTON_LABEL,
  FAQ_SAVE_ERROR,
  FAQ_SAVE_SUCCESS,
  FAQ_SAVING_BUTTON_LABEL,
  FAQ_VALIDATION_MESSAGES
} from '~/constants/faq';
import Button from '~/ds-components/button/Button';
import CollapsibleBlock from '~/ds-components/collapsible-block/CollapsibleBlock';
import { handleSortableDragEnd } from '~/lib/utils/sortableDragEndHelper';
import PlusIcon from '~/public/icons/plus.svg';
import { ContentPageLayout } from '~/shared/components/content-page-layout/ContentPageLayout';
import { EmptyState } from '~/shared/components/empty-state';
import { Grip } from '~/shared/components/grip/Grip';
import { SortableItemWrapper } from '~/shared/components/sortable-item-wrapper/SortableItemWrapper';
import { SortableList } from '~/shared/components/sortable-list/SortableList';
import { useFaqItems } from '~/shared/hooks/use-faq-items/useFaqItems';
import { type FaqSaveItem, useSaveFaqItems } from '~/shared/hooks/use-save-faq-items/useSaveFaqItems';
import { useUnsavedChanges } from '~/shared/hooks/use-unsaved-changes/useUnsavedChanges';
import { useStore } from '~/store';
import { zFaqItemsSchema } from '~/validators/faq.schema';

type FaqFormItem = FaqSaveItem & { key: string };

const areFaqItemsEqual = (left: FaqFormItem[], right: FaqFormItem[]) =>
  left.length === right.length &&
  left.every((item, index) => {
    const savedItem = right[index];
    if (!savedItem) return false;

    return (
      item.key === savedItem.key &&
      item.id === savedItem.id &&
      item.question.uk === savedItem.question.uk &&
      item.question.en === savedItem.question.en &&
      JSON.stringify(item.answer.uk) === JSON.stringify(savedItem.answer.uk) &&
      JSON.stringify(item.answer.en) === JSON.stringify(savedItem.answer.en)
    );
  });

const createEmptyFaqItem = (key: string): FaqFormItem => ({
  key,
  question: { uk: '', en: '' },
  answer: { uk: null, en: null }
});

const toFormItems = (items: FaqSaveItem[]): FaqFormItem[] =>
  items.map((item, index) => ({ ...item, key: item.id ?? `loaded-${index}` }));

const FaqPageContent = () => {
  const { items, loading, refetch } = useFaqItems();
  const { saveFaqItems } = useSaveFaqItems();
  const setGlobalSaving = useStore((state) => state.setIsSaving);
  const savingRef = useRef(false);
  const newItemCounter = useRef(0);
  const [formItems, setFormItems] = useState<FaqFormItem[]>([]);
  const [savedItems, setSavedItems] = useState<FaqFormItem[] | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!items) return;

    const loadedItems = toFormItems(items);
    setFormItems(loadedItems);
    setSavedItems(loadedItems);
  }, [items]);

  const hasUnsavedChanges = savedItems !== null && !areFaqItemsEqual(formItems, savedItems);

  useUnsavedChanges(hasUnsavedChanges);

  if (loading || (items && savedItems === null)) {
    return <EmptyState title={FAQ_LOADING.title} description={FAQ_LOADING.description} dataTestId="faq-loading" />;
  }

  const handleRetry = async () => {
    await refetch();
  };

  const retryAction = {
    label: FAQ_ERROR.retryLabel,
    onClick: handleRetry
  };

  if (!items) {
    return <EmptyState title={FAQ_ERROR.title} description={FAQ_ERROR.description} dataTestId="faq-error" action={retryAction} />;
  }

  const handleSave = async () => {
    if (savingRef.current || !hasUnsavedChanges) return;

    const input = formItems.map(({ key: _key, ...item }) => item);
    const validation = zFaqItemsSchema.safeParse(input);
    if (!validation.success) {
      toast.error(validation.error.issues[0]?.message ?? FAQ_VALIDATION_MESSAGES.answerInvalid);
      return;
    }

    savingRef.current = true;
    setSaving(true);
    setGlobalSaving(true);

    try {
      const saved = toFormItems(await saveFaqItems(input));
      setFormItems(saved);
      setSavedItems(saved);
      toast.success(FAQ_SAVE_SUCCESS);
    } catch {
      toast.error(FAQ_SAVE_ERROR);
    } finally {
      savingRef.current = false;
      setSaving(false);
      setGlobalSaving(false);
    }
  };

  const isLimitReached = formItems.length >= FAQ_MAX_ITEMS;

  const addItem = () => {
    if (isLimitReached) return;

    newItemCounter.current += 1;
    const newItem = createEmptyFaqItem(`new-${newItemCounter.current}`);
    setFormItems((current) => [...current, newItem]);
  };

  const removeItem = (key: string) => {
    setFormItems((current) => current.filter((item) => item.key !== key));
  };

  const updateItem = (key: string, updatedItem: FaqSaveItem) => {
    setFormItems((current) => current.map((item) => (item.key === key ? { ...updatedItem, key } : item)));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    if (saving) return;

    handleSortableDragEnd(event, formItems.map((item) => item.key), reorderItems);
  };

  const reorderItems = (orderedKeys: string[]) => {
    setFormItems((current) => orderedKeys.flatMap((key) => current.filter((item) => item.key === key)));
  };

  return (
    <ContentPageLayout
      title={<Typography variant="h4">{FAQ_PAGE_TITLE}</Typography>}
      showBackButton={false}
      rightActions={
        <Button
          variant="filled"
          color="tertiary"
          size="medium"
          onClick={() => void handleSave()}
          disabled={!hasUnsavedChanges || saving}
        >
          {saving ? FAQ_SAVING_BUTTON_LABEL : FAQ_SAVE_BUTTON_LABEL}
        </Button>
      }
    >
      <CollapsibleBlock title={FAQ_PAGE_TITLE} defaultExpanded>
        <Typography variant="body2" sx={styles.description}>
          {FAQ_BLOCK_DESCRIPTION}
        </Typography>
        <Box sx={styles.list} data-testid="faq-list">
          <SortableList id="faq-records" items={formItems.map((item) => item.key)} onDragEnd={handleDragEnd}>
            {formItems.map((record, index) => (
              <SortableItemWrapper key={record.key} id={record.key} disabled={saving}>
                <FaqRecordCard
                  record={record}
                  index={index}
                  disabled={saving}
                  dragHandle={<Grip />}
                  onChange={(updated) => updateItem(record.key, updated)}
                  onDelete={() => removeItem(record.key)}
                />
              </SortableItemWrapper>
            ))}
          </SortableList>
        </Box>
        <Box sx={styles.addAction}>
          <Button
            variant="filled"
            color="primary"
            size="medium"
            startIcon={<PlusIcon />}
            onClick={addItem}
            disabled={isLimitReached || saving}
          >
            {FAQ_ADD_BUTTON_LABEL}
          </Button>
          {isLimitReached && (
            <Typography variant="body2" role="status" data-testid="faq-limit-message">
              {FAQ_ITEMS_LIMIT_MESSAGE}
            </Typography>
          )}
        </Box>
      </CollapsibleBlock>
    </ContentPageLayout>
  );
};

export default FaqPageContent;
