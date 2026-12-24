'use client';

import { Stack } from '@mui/material';
import { useEffect } from 'react';

import { HOME_PAGE_SECTIONS } from './homePageSections';
import { hasHomePageErrors } from './homePageValidation';
import { HomeSectionEditor } from './HomeSectionEditor';
import { PAGE_IDS } from '~/constants/pageBlocks';
import { EditBlockSkeleton } from '~/shared/components/edit-block-skeleton/EditBlockSkeleton';
import { useUnsavedChanges } from '~/shared/hooks/use-unsaved-changes/useUnsavedChanges';
import { useStore } from '~/store';

const VALIDITY_KEY = `${PAGE_IDS.HOME}:content`;

export const HomePageEditor = () => {
  const blocks = useStore((state) => state.blocks[PAGE_IDS.HOME]);
  const isChanged = useStore((state) => state.isChanged);
  const setFieldValidity = useStore((state) => state.setFieldValidity);

  const hasErrors = blocks !== undefined && hasHomePageErrors(blocks);

  useUnsavedChanges(isChanged);

  // blocks is in the deps on purpose: discardChanges clears invalidFields,
  // so the validity has to be set again after the content is restored.
  useEffect(() => {
    setFieldValidity(VALIDITY_KEY, hasErrors);
  }, [blocks, hasErrors, setFieldValidity]);

  useEffect(() => () => setFieldValidity(VALIDITY_KEY, false), [setFieldValidity]);

  if (!blocks) return <EditBlockSkeleton />;

  return (
    <Stack gap={3} data-testid="home-page-editor">
      {HOME_PAGE_SECTIONS.map((section) => (
        <HomeSectionEditor key={section.blockId} section={section} />
      ))}
    </Stack>
  );
};
