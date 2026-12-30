'use client';

import { Box, Button, CircularProgress, Divider, Stack, Typography } from '@mui/material';
import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import React, { useEffect, useState } from 'react';

import { styles } from './EditablePageLayout.styles';
import DiscardChangesModal from '~/shared/components/design-system/discard-changes-modal/DiscardChangesModal';
import { EmptyState } from '~/shared/components/empty-state';
import { Header } from '~/shared/components/header/Header';
import LanguageSwitcher from '~/shared/components/language-switcher/LanguageSwitcher';
import { PageSectionsEditor } from '~/shared/components/page-sections/PageSectionsEditor';
import { usePageEditor } from '~/shared/hooks/use-page-editor/usePageEditor';
import { useSavePageBlocks } from '~/shared/hooks/use-save-page/UseSavePage';
import { useStore } from '~/store';
import { useGetPageQuery } from '~/types/graphql/generated/graphql';

interface EditablePageLayoutProps {
  pageSlug: string;
  headerTitle: string;
  children: React.ReactNode;
  variant?: 'default' | 'simple-layout';
  validateBeforeSave?: () => boolean | 'uk' | 'en';
  blockIdToPublish?: string;
  backHref?: string;
  allowPageSections?: boolean;
}

const PAGE_LOADING = {
  title: 'Завантаження сторінки',
  description: 'Зачекайте, поки завершиться запит.'
};

const PAGE_ERROR = {
  title: 'Помилка завантаження сторінки',
  description: 'Не вдалося завантажити дані.',
  retryLabel: 'Спробувати ще раз'
};

export const EditablePageLayout = ({
  pageSlug,
  headerTitle,
  children,
  variant = 'default',
  validateBeforeSave,
  blockIdToPublish,
  backHref,
  allowPageSections = false
}: EditablePageLayoutProps) => {
  const [isMounted, setIsMounted] = useState(false);
  const [isDiscardChangesModalOpen, setIsDiscardChangesModalOpen] = useState(false);
  const [pendingLocale, setPendingLocale] = useState<'uk' | 'en' | null>(null);

  const setLocale = useStore((s) => s.setLocale);
  const setPageData = useStore((state) => state.setPageData);
  const isChanged = useStore((s) => s.isChanged);
  const discardChanges = useStore((s) => s.discardChanges);
  const hasInvalidFields = useStore((s) => Object.values(s.invalidFields).some(Boolean));
  const setIsSaving = useStore((s) => s.setIsSaving);
  const locale = useStore((s) => s.locale);

  const {
    data,
    loading: queryLoading,
    error: queryError,
    refetch
  } = useGetPageQuery({
    variables: { slug: pageSlug },
    notifyOnNetworkStatusChange: true
  });

  useEffect(() => {
    if (data?.pageBlocks) {
      setPageData(pageSlug, data.pageBlocks.blocks, data.pageBlocks.blocksOrder, true);
    }
  }, [data, setPageData, pageSlug]);

  const { preview, loading: editorLoading } = usePageEditor(pageSlug);
  const { save, loading: saveLoading } = useSavePageBlocks(pageSlug, blockIdToPublish, headerTitle);
  const isSaving = editorLoading || saveLoading;

  const handleSave = () => {
    if (validateBeforeSave) {
      const validationResult = validateBeforeSave();
      if (validationResult === false) return;
      if (typeof validationResult === 'string') {
        setLocale(validationResult);
        return;
      }
    }
    void Promise.resolve(save()).catch(() => {});
  };

  const handleLocaleChange = (newLocale: 'uk' | 'en') => {
    if (locale === newLocale) return;

    if (isChanged) {
      setPendingLocale(newLocale);
      setIsDiscardChangesModalOpen(true);
      return;
    }

    setLocale(newLocale);
  };

  const closeDiscardChangesModal = () => {
    setPendingLocale(null);
    setIsDiscardChangesModalOpen(false);
  };

  const handleConfirmLocaleChange = () => {
    if (!pendingLocale) return;

    discardChanges(pageSlug);
    setLocale(pendingLocale);
    closeDiscardChangesModal();
  };

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    setIsSaving(isSaving);
  }, [isSaving, setIsSaving]);

  const handleRetry = async () => {
    await refetch();
  };

  const retryAction = {
    label: PAGE_ERROR.retryLabel,
    onClick: handleRetry
  };

  const renderErrorContent = () => (
    <EmptyState title={PAGE_ERROR.title} description={PAGE_ERROR.description} action={retryAction} />
  );

  const renderLoadingContent = () => <EmptyState title={PAGE_LOADING.title} description={PAGE_LOADING.description} />;

  const isLoading = !isMounted || queryLoading;

  let content : React.ReactNode;

  if (isLoading) {
    content = renderLoadingContent();
  } else if (queryError) {
    content = renderErrorContent();
  } else {
    content = children;
  }

  const discardChangesModalDescription =
    'Усі незбережені зміни буде втрачено. Ви впевнені, що хочете перемкнути мову без збереження?';

  if (variant === 'simple-layout') {
    return (
      <Box sx={{ width: '100%', bgcolor: 'adminBlue.50', minHeight: '100vh' }}>
        <Stack sx={{ p: '32px 32px 16px 32px' }} direction="row" justifyContent="space-between" bgcolor="white">
          <Stack direction="row" alignItems="center" gap={2}>
            {backHref && (
              <>
                <Link href={backHref} style={{ display: 'flex', alignItems: 'center', color: 'black' }}>
                  <ChevronLeft strokeWidth={1} size={24} />
                </Link>
                <Divider orientation="vertical" flexItem sx={{ my: 1, borderColor: 'grey.400' }} />
              </>
            )}
            <Typography variant="h4" component="h1" fontSize="32px" fontWeight={700} lineHeight={1.4}>
              {headerTitle}
            </Typography>
          </Stack>
          <Stack direction="row" gap={2} alignItems="center">
            <LanguageSwitcher languageSwitcher={handleLocaleChange} />
            <Button
              onClick={handleSave}
              disabled={isLoading || !isChanged || saveLoading}
              sx={{
                bgcolor: 'yellow.500',
                width: '120px',
                height: '40px',
                '&:hover': { bgcolor: 'yellow.600' },
                '&.Mui-disabled': {
                  bgcolor: 'yellow.600',
                  color: 'black'
                }
              }}
            >
              {saveLoading ? <CircularProgress size={24} color="inherit" /> : 'Зберегти'}
            </Button>
          </Stack>
        </Stack>
        {isLoading ? (
          <Box sx={{ p: '32px' }}>{content}</Box>
        ) : (
          <>
            {content}
            {allowPageSections && (
              <Box sx={{ px: '32px', pb: '32px' }}>
                <PageSectionsEditor pageSlug={pageSlug} />
              </Box>
            )}
          </>
        )}
        <DiscardChangesModal
          open={isDiscardChangesModalOpen}
          description={discardChangesModalDescription}
          handleSubmit={handleConfirmLocaleChange}
          handleClose={closeDiscardChangesModal}
        />
      </Box>
    );
  }

  return (
    <Box sx={styles.pageContainer}>
      <Header
        title={headerTitle}
        onPreview={preview}
        onSave={handleSave}
        isActionsDisabled={isLoading || !isChanged}
        isSaveDisabled={isLoading || hasInvalidFields}
        onCancel={() => discardChanges(pageSlug)}
        isSaving={isSaving}
        onLanguageChange={handleLocaleChange}
      />
      {content}
      {!isLoading && !queryError && allowPageSections && <PageSectionsEditor pageSlug={pageSlug} />}
      <DiscardChangesModal
        open={isDiscardChangesModalOpen}
        description={discardChangesModalDescription}
        handleSubmit={handleConfirmLocaleChange}
        handleClose={closeDiscardChangesModal}
      />
    </Box>
  );
};
