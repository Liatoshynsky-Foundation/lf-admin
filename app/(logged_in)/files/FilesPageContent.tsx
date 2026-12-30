'use client';

import { ApolloError } from '@apollo/client';
import { Box, Button } from '@mui/material';
import { Upload } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';

import { getFilePageContentWrapper, styles } from './FilesPageContent.styles';
import {
  FILE_TABS,
  FILES_EMPTY_STATE_DESCRIPTION,
  FILES_EMPTY_STATE_NO_RESULTS_DESCRIPTION,
  FILES_EMPTY_STATE_NO_RESULTS_TITLE,
  FILES_EMPTY_STATE_TITLE,
  FILES_ERROR_STATE_DESCRIPTION,
  FILES_ERROR_STATE_RETRY_LABEL,
  FILES_ERROR_STATE_TITLE,
  FILES_FAVORITES_EMPTY_STATE_BUTTON,
  FILES_FAVORITES_EMPTY_STATE_DESCRIPTION,
  FILES_FAVORITES_EMPTY_STATE_TITLE,
  FILES_LOADING_STATE_DESCRIPTION,
  FILES_LOADING_STATE_TITLE,
  FILES_PAGE_TITLE,
  FILES_UPLOAD_ACCEPT,
  FILES_UPLOAD_ALLOWED_EXTENSIONS,
  FILES_UPLOAD_ALLOWED_MIME_TYPES,
  FILES_UPLOAD_BUTTON_LABEL,
  FILES_UPLOAD_ERROR,
  FILES_UPLOAD_FAILED_ERROR,
  type FilesTabValue,
  MAIN_COMPOSITION_DELETE_ERROR,
  MAIN_COMPOSITION_DELETE_MESSAGE
} from '~/constants/files';
import { downloadFile } from '~/lib/utils/downloadFile';
import FavouriteStarIcon from '~/public/icons/favourite-star.svg';
import DeleteFileModal from '~/shared/components/delete-file-modal/DeleteFileModal';
import { EmptyState } from '~/shared/components/empty-state';
import { type FileDetailsSidebarFile, FileInfoSidebar } from '~/shared/components/file-info-sidebar/FileInfoSidebar';
import {
  FilesCardsLayout,
  type FilesCardsLayoutAction,
  type FilesCardsLayoutItem,
  type FilesCardsLayoutView
} from '~/shared/components/files-cards-layout';
import { FilteringToolbar, SortSelect } from '~/shared/components/filtering-toolbar';
import { MediaModal } from '~/shared/components/media-modal/MediaModal';
import type { MediaModalRenderers } from '~/shared/components/media-modal/MediaModal.renderers';
import type {
  MediaModalOpenState,
  MediaModalResult,
  UploadResult
} from '~/shared/components/media-modal/MediaModal.types';
import { UploadView } from '~/shared/components/media-modal/views/upload-view/UploadView';
import { PageHeader } from '~/shared/components/page-header/PageHeader';
import { RenameFileModal } from '~/shared/components/rename-file-modal/RenameFileModal';
import { ViewToggle } from '~/shared/components/view-toggle';
import { useAllAssets } from '~/shared/hooks/use-assets/useAssets';
import { useFilesFiltering } from '~/shared/hooks/use-files';
import { toCreateAssetInput, useHybridFiles, useR2Files } from '~/shared/hooks/use-files/useHybridFiles';
import {
  AssetType,
  useCreateAssetMutation,
  useDeleteAssetMutation,
  useSetMainCompositionMutation,
  useUpdateAssetMutation
} from '~/types/graphql/generated/graphql';

type FilesPageContentProps = Readonly<{
  activeTab: FilesTabValue;
}>;

const supportedUploadMimeTypes = new Set<string>(FILES_UPLOAD_ALLOWED_MIME_TYPES);
const supportedUploadExtensions = new Set<string>(FILES_UPLOAD_ALLOWED_EXTENSIONS);

const isFilesSupportedFile = (file: File): boolean => {
  const mimeType = file.type.toLowerCase();

  if (mimeType) {
    return supportedUploadMimeTypes.has(mimeType);
  }

  const extension = file.name.split('.').pop()?.toLowerCase();

  return Boolean(extension && supportedUploadExtensions.has(extension));
};

const isR2Url = (url: URL): boolean => {
  return url.hostname.endsWith('.r2.dev') || url.hostname.startsWith('r2.');
};

const getR2FileEndpoint = (fileUrl: string): string => {
  const parsedUrl = new URL(fileUrl, 'http://localhost');

  if (!isR2Url(parsedUrl)) {
    return fileUrl;
  }

  const pathParts = parsedUrl.pathname.split('/').filter(Boolean).map(decodeURIComponent);
  const filename = pathParts.pop();

  if (!filename) {
    throw new Error('Не вдалося визначити файл.');
  }

  const folder = pathParts.join('/');
  const encodedFilename = encodeURIComponent(filename);

  if (!folder) {
    return `/api/uploads/${encodedFilename}`;
  }

  return `/api/uploads/${encodedFilename}?folder=${encodeURIComponent(folder)}`;
};

const getR2DeleteEndpoint = (fileUrl: string): string => {
  const endpoint = getR2FileEndpoint(fileUrl);

  if (endpoint === fileUrl) {
    const parsedUrl = new URL(fileUrl, 'http://localhost');
    const filename = parsedUrl.pathname.split('/').findLast(Boolean);

    if (!filename) {
      throw new Error('Не вдалося визначити файл для видалення.');
    }

    return `/api/uploads/${encodeURIComponent(decodeURIComponent(filename))}`;
  }

  return endpoint;
};

const deleteR2FileByUrl = async (fileUrl: string): Promise<void> => {
  const response = await fetch(getR2DeleteEndpoint(fileUrl), { method: 'DELETE' });
  const data = await response.json().catch(() => null);

  if (!response.ok || data?.success === false) {
    throw new Error(data?.error ?? 'Не вдалося видалити файл із Cloudflare R2.');
  }
};

const renderFilesUpload: MediaModalRenderers['upload'] = (props) => (
  <UploadView
    {...props}
    accept={FILES_UPLOAD_ACCEPT}
    invalidFileError={FILES_UPLOAD_ERROR}
    isAllowedFile={isFilesSupportedFile}
    ariaLabel="Upload file"
  />
);

export function FilesPageContent({ activeTab }: FilesPageContentProps) {
  const [view, setView] = useState<FilesCardsLayoutView>('grid');
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const fileCardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const pendingAssetCreationRef = useRef<Record<string, Promise<string>>>({});
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [deleteModalState, setDeleteModalState] = useState<{ open: boolean; fileId: string | null }>({
    open: false,
    fileId: null
  });
  const [uploadModalInitial, setUploadModalInitial] = useState<MediaModalOpenState | undefined>(undefined);
  const [renameModalState, setRenameModalState] = useState<{ open: boolean; fileId: string; currentFilename: string }>({
    open: false,
    fileId: '',
    currentFilename: ''
  });
  const { data, loading: assetsLoading, error: assetsError, refetch } = useAllAssets();
  const { files: r2Files, loading: r2Loading, error: r2Error, removeFileByUrl: removeR2FileByUrl } = useR2Files();
  const [createAsset] = useCreateAssetMutation();
  const [updateAsset] = useUpdateAssetMutation();
  const [deleteAsset, { loading: isDeleting }] = useDeleteAssetMutation();
  const [setMainComposition] = useSetMainCompositionMutation();
  const loading = assetsLoading || r2Loading;
  const error = assetsError || r2Error;

  const handleItemRef = useCallback((itemId: string, node: HTMLDivElement | null) => {
    fileCardRefs.current[itemId] = node;
  }, []);

  const handleItemClick = (item: FilesCardsLayoutItem) => {
    setSelectedFileId(item.id);
  };

  const handleOpenUploadFlow = () => {
    setUploadModalInitial({ tab: 'UPLOAD' });
    setIsUploadModalOpen(true);
  };

  const handleCloseUploadFlow = () => {
    setIsUploadModalOpen(false);
    setUploadModalInitial(undefined);
  };

  const handleUploadApply = async (result: MediaModalResult & { uploadResult?: UploadResult }) => {
    if (result.selected.kind !== 'upload' || !result.uploadResult) {
      return;
    }

    const file = result.selected.file;
    const { url, filename, originalName, mimeType, size } = result.uploadResult;

    let assetType = AssetType.Document;
    const type = file.type.toLowerCase();
    const name = file.name.toLowerCase();

    if (type.includes('spreadsheet') || name.endsWith('.xlsx') || name.endsWith('.xls'))
      assetType = AssetType.Spreadsheet;
    else if (type.includes('pdf') || name.endsWith('.pdf')) assetType = AssetType.Pdf;
    else if (type.includes('zip') || type.includes('rar') || name.endsWith('.rar')) assetType = AssetType.Archive;
    else if (type.startsWith('audio/')) assetType = AssetType.Audio;
    else if (type.startsWith('image/')) assetType = AssetType.Image;

    const createResult = await createAsset({
      variables: {
        input: {
          filename: filename,
          originalname: originalName,
          url: url,
          mimeType: mimeType,
          sizeBytes: size,
          type: assetType
        }
      },
      refetchQueries: ['AllAssets']
    });

    if (!createResult.data?.createAsset) {
      throw new Error(FILES_UPLOAD_FAILED_ERROR);
    }

    await refetch();
  };

  const allFiles = useHybridFiles(data?.allAssets, r2Files);

  const ensureAssetPersisted = async (fileId: string): Promise<string> => {
    const file = allFiles.find((item) => item.id === fileId);

    if (!file) {
      throw new Error('Файл не знайдено');
    }

    if (!file.isOrphan) {
      return file.id;
    }

    const assetKey = file.downloadUrl ?? file.id;
    const pendingAssetCreation = pendingAssetCreationRef.current[assetKey];

    if (pendingAssetCreation) {
      return pendingAssetCreation;
    }

    const assetCreation = (async () => {
      const createResult = await createAsset({
        variables: {
          input: toCreateAssetInput(file)
        }
      });

      const createdAsset = createResult.data?.createAsset;

      if (!createdAsset) {
        throw new Error(FILES_UPLOAD_FAILED_ERROR);
      }

      await refetch();

      if (selectedFileId === fileId) {
        setSelectedFileId(createdAsset.id);
      }

      return createdAsset.id;
    })();

    pendingAssetCreationRef.current[assetKey] = assetCreation;

    try {
      return await assetCreation;
    } finally {
      delete pendingAssetCreationRef.current[assetKey];
    }
  };

  const updatePersistedAsset = async (
    fileId: string,
    input: { isStarred?: boolean; filename?: string; description?: string }
  ) => {
    const persistedId = await ensureAssetPersisted(fileId);

    await updateAsset({
      variables: {
        id: persistedId,
        input
      }
    });

    await refetch();
  };

  const handleDownload = async (fileUrl: string, filename: string) => {
    await downloadFile(getR2FileEndpoint(fileUrl), filename);
  };

  const handleCopyLink = async (item: FilesCardsLayoutItem) => {
    const file = allFiles.find((f) => f.id === item.id);

    if (!file?.downloadUrl) {
      toast.error('Посилання на файл відсутнє');
      return;
    }

    try {
      const fileLink = new URL(file.downloadUrl, window.location.origin).toString();
      await navigator.clipboard.writeText(fileLink);
      toast.success('Посилання скопійовано в буфер обміну.');
    } catch {
      toast.error('Не вдалося скопіювати посилання. Спробуйте ще раз.');
    }
  };

  const handleCloseDeleteModal = () => {
    setDeleteModalState({ open: false, fileId: null });
  };

  const handleRename = async (fileId: string, newFilename: string) => {
    const file = allFiles.find((f) => f.id === fileId);
    
    if (!file) {
      throw new Error('Файл не знайдено');
    }
    const oldUrl = file.downloadUrl ?? file.id;
    await updatePersistedAsset(fileId, { filename: newFilename });
    removeR2FileByUrl(oldUrl);
  };

  const handleMakePrimary = async (fileId: string) => {
    try {
      const persistedId = await ensureAssetPersisted(fileId);
      await setMainComposition({
        variables: {
          id: persistedId
        }
      });
      await refetch();
      toast.success('Файл встановлено як основну композицію.');
    }
    catch {
      toast.error('Не вдалося встановити файл як основну композицію. Спробуйте ще раз.');
    }
  };

  const handleItemAction = (action: FilesCardsLayoutAction, item: FilesCardsLayoutItem) => {
    switch (action) {
    case 'rename':
      setRenameModalState({ open: true, fileId: item.id, currentFilename: item.name });
      return;

    case 'delete':
      setDeleteModalState({ open: true, fileId: item.id });
      return;

    case 'download': {
      const file = allFiles.find((file) => file.id === item.id);
      if (file?.downloadUrl) {
        void handleDownload(file.downloadUrl, file.name);
      } else {
        toast.error('Посилання на завантаження відсутнє');
      }
      return;
    }

    case 'copy-link':
      void handleCopyLink(item);
      return;

    case 'make-primary':
      void handleMakePrimary(item.id);
      return;

    default: {
      const exhaustiveCheck: never = action;
      return exhaustiveCheck;
    }
    }
  };

  const handleDeleteConfirm = async (id: string) => {
    try {
      const fileToDelete = allFiles.find((file) => file.id === id);

      if (!fileToDelete) {
        throw new Error('Файл не знайдено');
      }

      if (fileToDelete.isMainComposition === true) {
        toast.error(MAIN_COMPOSITION_DELETE_MESSAGE);
        handleCloseDeleteModal();
        return;
      }

      const fileUrlToDelete = fileToDelete.downloadUrl ?? fileToDelete.id;

      if (fileToDelete.isOrphan) {
        await deleteR2FileByUrl(fileUrlToDelete);
        toast.success('Файл успішно видалено');
        handleCloseDeleteModal();
        if (selectedFileId === id) setSelectedFileId(null);
        removeR2FileByUrl(fileUrlToDelete);
        return;
      }

      const persistedId = fileToDelete.id;

      await deleteAsset({
        variables: { id: persistedId },
        update: (cache) => {
          cache.evict({ id: cache.identify({ __typename: 'Asset', id: persistedId }) });
          cache.gc();
        }
      });
      toast.success('Файл успішно видалено');
      handleCloseDeleteModal();
      if (selectedFileId === id || selectedFileId === persistedId) setSelectedFileId(null);
      removeR2FileByUrl(fileUrlToDelete);
      await refetch();
    } catch (error: unknown) {
      const isMainCompositionError =
        (error instanceof Error && error.message === MAIN_COMPOSITION_DELETE_ERROR) ||
        (error instanceof ApolloError &&
          error.graphQLErrors.some(({ message }) => message === MAIN_COMPOSITION_DELETE_ERROR));

      if (isMainCompositionError) {
        toast.error(MAIN_COMPOSITION_DELETE_MESSAGE);
        handleCloseDeleteModal();
        return;
      }

      const message = error instanceof Error ? error.message : 'Не вдалося видалити файл. Спробуйте пізніше.';
      toast.error(message);
    }
  };

  const fileForDeleteModal = useMemo(() => {
    if (!deleteModalState.fileId) return null;
    const file = allFiles.find((f) => f.id === deleteModalState.fileId);
    if (!file) return null;

    return {
      id: file.id,
      filename: file.name,
      usageRefs: []
    };
  }, [deleteModalState.fileId, allFiles]);

  const { filteredFiles, toolbarProps, sortProps } = useFilesFiltering(allFiles, activeTab);

  const hasActiveCriteria = Boolean(toolbarProps.search?.search.trim()) || Boolean(toolbarProps.activeFiltersCount);
  const isFavoritesTab = activeTab === 'favorites';
  const hasNoFiles = !loading && !error && filteredFiles.length === 0;

  useEffect(() => {
    if (!filteredFiles.length) {
      setSelectedFileId(null);
      return;
    }

    if (selectedFileId && !filteredFiles.some((file) => file.id === selectedFileId)) {
      setSelectedFileId(null);
    }
  }, [filteredFiles, selectedFileId]);

  useEffect(() => {
    if (!selectedFileId) {
      return;
    }

    fileCardRefs.current[selectedFileId]?.scrollIntoView({
      block: 'nearest',
      inline: 'nearest',
      behavior: 'smooth'
    });
  }, [selectedFileId]);

  useEffect(() => {
    if (!selectedFileId) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedFileId(null);
      }
    };

    globalThis.addEventListener('keydown', handleKeyDown);

    return () => {
      globalThis.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedFileId]);

  const selectedFile = useMemo(
    () => filteredFiles.find((file) => file.id === selectedFileId) ?? null,
    [filteredFiles, selectedFileId]
  );

  const sidebarFile: FileDetailsSidebarFile | null = selectedFile
    ? {
      id: selectedFile.id,
      type: selectedFile.type,
      filename: selectedFile.name,
      previewUrl: selectedFile.previewUrl,
      addedBy: selectedFile.addedBy,
      addedAt: selectedFile.dateAdded,
      format: selectedFile.format,
      size: selectedFile.size,
      usageLinks: selectedFile.usage,
      description: selectedFile.description,
      isStarred: selectedFile.isStarred,
      downloadUrl: selectedFile.downloadUrl
    }
    : null;

  const handleRetry = async () => {
    await refetch();
  };

  const retryAction = {
    label: FILES_ERROR_STATE_RETRY_LABEL,
    onClick: handleRetry
  };

  return (
    <Box sx={getFilePageContentWrapper(Boolean(sidebarFile))}>
      <PageHeader
        title={FILES_PAGE_TITLE}
        activeTab={activeTab}
        tabs={FILE_TABS}
        action={
          <Button
            variant="contained"
            onClick={handleOpenUploadFlow}
            endIcon={<Upload size={20} aria-hidden="true" />}
            sx={styles.pageHeaderButton}
          >
            {FILES_UPLOAD_BUTTON_LABEL}
          </Button>
        }
      />

      <FilteringToolbar
        {...toolbarProps}
        dataTestId="control-panel"
        rightSlot={<ViewToggle value={view} onChange={setView} />}
        bottomTrailingContent={<SortSelect {...sortProps} minWidth={208} dataTestId="files-sort-select" />}
      />

      <Box sx={styles.contentLayout}>
        <Box sx={styles.filesArea}>
          {loading && <EmptyState title={FILES_LOADING_STATE_TITLE} description={FILES_LOADING_STATE_DESCRIPTION} />}

          {!loading && error && (
            <EmptyState
              title={FILES_ERROR_STATE_TITLE}
              description={FILES_ERROR_STATE_DESCRIPTION}
              action={retryAction}
            />
          )}

          {!loading && !error && filteredFiles.length > 0 && (
            <FilesCardsLayout
              view={view}
              items={filteredFiles}
              selectedItemId={selectedFileId}
              gridColumns={sidebarFile ? { xlCols: 3 } : undefined}
              setItemRef={handleItemRef}
              onItemClick={handleItemClick}
              onItemAction={handleItemAction}
              onItemToggleStar={(item, next) => updatePersistedAsset(item.id, { isStarred: next })}
              isFileInfoSidebarOpen={Boolean(sidebarFile)}
            />
          )}

          {hasNoFiles && isFavoritesTab && !hasActiveCriteria && (
            <EmptyState
              title={FILES_FAVORITES_EMPTY_STATE_TITLE}
              description={FILES_FAVORITES_EMPTY_STATE_DESCRIPTION}
              icon={<FavouriteStarIcon />}
              action={{ label: FILES_FAVORITES_EMPTY_STATE_BUTTON, href: '/files' }}
            />
          )}

          {hasNoFiles && hasActiveCriteria && (
            <EmptyState
              title={FILES_EMPTY_STATE_NO_RESULTS_TITLE}
              description={FILES_EMPTY_STATE_NO_RESULTS_DESCRIPTION}
            />
          )}

          {hasNoFiles && !isFavoritesTab && !hasActiveCriteria && (
            <EmptyState title={FILES_EMPTY_STATE_TITLE} description={FILES_EMPTY_STATE_DESCRIPTION} />
          )}
        </Box>
      </Box>
      {sidebarFile && (
        <FileInfoSidebar
          file={sidebarFile}
          onClose={() => setSelectedFileId(null)}
          onToggleStar={(fileId, next) => updatePersistedAsset(fileId, { isStarred: next })}
          onDescriptionSave={(fileId, description) => updatePersistedAsset(fileId, { description })}
          onDeleteRequest={(fileId) => setDeleteModalState({ open: true, fileId })}
          onRequestAction={(action) => {
            if (action.type === 'rename') {
              setRenameModalState({
                open: true,
                fileId: action.fileId,
                currentFilename: sidebarFile.filename
              });
            }
          }}
        />
      )}
      <MediaModal
        open={isUploadModalOpen}
        initial={uploadModalInitial}
        onClose={handleCloseUploadFlow}
        onApply={handleUploadApply}
        renderers={{ upload: renderFilesUpload }}
        hideTabs={true}
        persistUploadAsAsset={false}
      />
      <RenameFileModal
        open={renameModalState.open}
        fileId={renameModalState.fileId}
        currentFilename={renameModalState.currentFilename}
        onClose={() => setRenameModalState((prev) => ({ ...prev, open: false }))}
        onRename={handleRename}
      />
      <DeleteFileModal
        disableScrollLock
        open={deleteModalState.open}
        onClose={handleCloseDeleteModal}
        onConfirm={handleDeleteConfirm}
        file={fileForDeleteModal}
        isDeleting={isDeleting}
      />
    </Box>
  );
}
