'use client';

import toast from 'react-hot-toast';

import { ArchiveCaseModalView } from './archive-case-modal-view/ArchiveCaseModalView';
import { ARCHIVE_CASE_MODAL_LABELS, PDF_FILE_ACCEPT } from '~/constants/archive';
import { resolveErrorMessage } from '~/lib/utils/resolveErrorMessage';
import DiscardChangesModal from '~/shared/components/design-system/discard-changes-modal/DiscardChangesModal';
import { MediaModal } from '~/shared/components/media-modal/MediaModal';
import type { MediaModalResult } from '~/shared/components/media-modal/MediaModal.types';
import { resolvePdfAttachmentFromMediaModal } from '~/shared/components/media-modal/resolvePdfAttachmentFromMediaModal';
import UploadView from '~/shared/components/media-modal/views/upload-view/UploadView';
import {
  ArchiveCaseInitialData,
  ArchiveCaseSaveData,
  useArchiveCaseModal
} from '~/shared/hooks/use-archive-case-modal/useArchiveCaseModal';
import { useCreateCase, useUpdateCase } from '~/shared/hooks/use-funds/useFunds';
import { CaseStatus, useCreateAssetMutation } from '~/types/graphql/generated/graphql';

interface ArchiveCaseModalProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  mode?: 'create' | 'edit';
  cipher?: string;
  initialData?: ArchiveCaseInitialData;
  fundId?: string;
  caseId?: string;
  onSaved?: () => void;
}

export const ArchiveCaseModal = ({
  isOpen,
  setIsOpen,
  mode = 'create',
  cipher,
  initialData,
  fundId,
  caseId,
  onSaved
}: ArchiveCaseModalProps) => {
  const [createCase] = useCreateCase();
  const [updateCase] = useUpdateCase();
  const [createAsset] = useCreateAssetMutation();

  const handleSaveCase = async (input: ArchiveCaseSaveData): Promise<void> => {
    let pdfFile = null;

    if (input.pdfUrl) {
      pdfFile = {
        filename: input.pdfUrl.split('/').pop() ?? 'document.pdf',
        url: input.pdfUrl,
        mimeType: 'application/pdf'
      };
    }

    const mutationInput = {
      fundId: fundId ?? '',
      descriptionNumber: input.descriptionNumber,
      caseNumber: input.caseNumber,
      caseName: { uk: input.name, en: input.name },
      caseDate: { uk: input.dates, en: input.dates },
      sheetsNumber: input.sheetsNumber,
      caseDescriptions: { uk: input.nameDescription, en: input.nameDescription },
      detailedCaseDescription: {
        uk: input.contentDescription ?? null,
        en: input.contentDescription ?? null
      },
      pdfFile
    };
    if (caseId) {
      const { fundId: _fundId, ...caseInput } = mutationInput;
      await updateCase({ id: caseId, input: caseInput });
      toast.success('Справу успішно змінено');
    } else {
      await createCase({ ...mutationInput, status: CaseStatus.Draft });
      toast.success('Справу збережено.');
    }
    onSaved?.();
  };

  const {
    descriptionNumber,
    setDescriptionNumber,
    caseNumber,
    setCaseNumber,
    sheetsNumber,
    setSheetsNumber,
    caseDate,
    setCaseDate,
    currentPdfFile,
    detailedCaseDescription,
    setDetailedCaseDescription,
    caseName,
    setCaseName,
    caseDescriptions,
    setCaseDescriptions,
    isUploadModalOpen,
    handleOpenUploadFlow,
    handleCloseUploadFlow,
    isAllowedPdfFile,
    handleApplyPdf: applyPdfToForm,
    handleDeletePdf,
    handleSave,
    handleCancel,
    isDiscardModalOpen,
    handleConfirmDiscardModal,
    handleCloseDiscardModal,
    isSubmitDisabled,
    fieldErrors
  } = useArchiveCaseModal({
    setIsOpen,
    ...(initialData ? { initialData } : {}),
    ...(fundId || caseId ? { onSave: handleSaveCase } : {})
  });

  const handleApplyPdf = async (result: MediaModalResult) => {
    try {
      const resolved = await resolvePdfAttachmentFromMediaModal(result, createAsset, 'Не вдалося завантажити PDF файл');

      if (!resolved) {
        return;
      }

      applyPdfToForm({ uploadResult: resolved.pdf });
      if (resolved.source === 'upload') {
        toast.success('Файл успішно завантажено');
      }
      handleCloseUploadFlow();
    } catch (error) {
      toast.error(resolveErrorMessage(error, 'Не вдалося завантажити файл.'));
    }
  };

  const isCreate = mode === 'create';
  const discardTitle = isCreate ? 'Скасувати створення справи?' : 'Скасувати редагування?';
  const discardDescription = isCreate ? 'Незбережені дані будуть втрачені.' : 'Незбережені зміни будуть втрачені.';

  return (
    <>
      <MediaModal
        open={isUploadModalOpen}
        initial={{ tab: 'GALLERY' }}
        mediaKind="pdf"
        onClose={handleCloseUploadFlow}
        persistUploadAsAsset={false}
        onApply={handleApplyPdf}
        hideTabs={false}
        renderers={{
          upload: (props) => (
            <UploadView
              {...props}
              accept={PDF_FILE_ACCEPT}
              invalidFileError={ARCHIVE_CASE_MODAL_LABELS.invalidPdfError}
              isAllowedFile={isAllowedPdfFile}
              maxSizeBytes={undefined}
              fileTooLargeError={ARCHIVE_CASE_MODAL_LABELS.maximumSizeError}
            />
          )
        }}
      />

      <ArchiveCaseModalView
        isOpen={isOpen}
        onClose={handleCancel}
        mode={mode}
        cipher={cipher}
        descriptionNumber={descriptionNumber}
        setDescriptionNumber={setDescriptionNumber}
        caseNumber={caseNumber}
        setCaseNumber={setCaseNumber}
        sheetsNumber={sheetsNumber}
        setSheetsNumber={setSheetsNumber}
        caseDate={caseDate}
        setCaseDate={setCaseDate}
        currentPdfFile={currentPdfFile}
        detailedCaseDescription={detailedCaseDescription}
        setDetailedCaseDescription={setDetailedCaseDescription}
        caseName={caseName}
        setCaseName={setCaseName}
        caseDescriptions={caseDescriptions}
        setCaseDescriptions={setCaseDescriptions}
        handleOpenUploadFlow={handleOpenUploadFlow}
        handleDeletePdf={handleDeletePdf}
        handleSave={handleSave}
        handleCancel={handleCancel}
        isSubmitDisabled={isSubmitDisabled}
        fieldErrors={fieldErrors}
      />

      <DiscardChangesModal
        open={isDiscardModalOpen}
        handleClose={handleCloseDiscardModal}
        handleSubmit={handleConfirmDiscardModal}
        title={discardTitle}
        description={discardDescription}
        cancelButtonText="Продовжити редагування"
        confirmButtonText="Так, скасувати"
      />
    </>
  );
};
