import '@testing-library/jest-dom';
import { fireEvent,render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';

import { EditablePageLayout } from './EditablePageLayout';
import { usePageEditor } from '~/shared/hooks/use-page-editor/usePageEditor';
import { useSavePageBlocks } from '~/shared/hooks/use-save-page/UseSavePage';
import { useGetPageQuery } from '~/types/graphql/generated/graphql';

const mockSetLocale = jest.fn();
const mockDiscardChanges = jest.fn();
const mockSetPageData = jest.fn();
const mockSetIsSaving = jest.fn();
const mockRefetch = jest.fn();

const defaultStoreState = {
  setLocale: mockSetLocale,
  discardChanges: mockDiscardChanges,
  setPageData: mockSetPageData,
  setIsSaving: mockSetIsSaving,
  isChanged: false,
  invalidFields: {},
  locale: 'uk' as 'uk' | 'en'
};

let mockStoreState = { ...defaultStoreState };

const PAGE_LOADING = {
  title: 'Завантаження сторінки',
  description: 'Зачекайте, поки завершиться запит.'
};

const PAGE_ERROR = {
  title: 'Помилка завантаження сторінки',
  description: 'Не вдалося завантажити дані.',
  retryLabel: 'Спробувати ще раз'
};

jest.mock('~/store', () => ({
  useStore: jest.fn((selector) => selector(mockStoreState))
}));

jest.mock('~/shared/hooks/use-page-editor/usePageEditor', () => ({
  usePageEditor: jest.fn()
}));

jest.mock('~/shared/hooks/use-save-page/UseSavePage', () => ({
  useSavePageBlocks: jest.fn()
}));

jest.mock('~/types/graphql/generated/graphql', () => ({
  useGetPageQuery: jest.fn()
}));

jest.mock('~/shared/components/header/Header');
jest.mock('~/shared/components/page-sections/PageSectionsEditor', () => ({
  PageSectionsEditor: () => <div data-testid="page-sections-editor" />
}));
jest.mock('~/shared/components/language-switcher/LanguageSwitcher', () => {
  const MockLanguageSwitcher = ({ languageSwitcher }: { languageSwitcher: (locale: 'uk' | 'en') => void }) => (
    <div data-testid="language-switcher">
      <button onClick={() => languageSwitcher('en')}>EN</button>
      <button onClick={() => languageSwitcher('uk')}>UK</button>
    </div>
  );
  MockLanguageSwitcher.displayName = 'MockLanguageSwitcher';
  return MockLanguageSwitcher;
});

jest.mock('~/shared/components/design-system/discard-changes-modal/DiscardChangesModal', () => {
  const MockDiscardChangesModal = ({
    open,
    handleSubmit,
    handleClose
  }: {
    open: boolean;
    handleSubmit: () => void;
    handleClose: () => void;
  }) =>
    open ? (
      <div role="dialog" aria-label="Підтвердження відмови від змін">
        <button onClick={handleSubmit}>Підтвердити</button>
        <button onClick={handleClose}>Повернутись</button>
      </div>
    ) : null;

  MockDiscardChangesModal.displayName = 'MockDiscardChangesModal';
  return MockDiscardChangesModal;
});

const pageSlug = 'test-page';
const headerTitle = 'Test Header Title';
const childrenText = 'Test Child Content';

const runSimulation = ({
  slug = pageSlug,
  title = headerTitle,
  childrenText: textVal = childrenText,
  variant,
  validateBeforeSave,
  allowPageSections = true
}: {
  slug?: string;
  title?: string;
  childrenText?: string;
  variant?: 'default' | 'simple-layout';
  validateBeforeSave?: () => boolean | 'uk' | 'en';
  allowPageSections?: boolean;
} = {}) => {
  return render(
    <EditablePageLayout
      pageSlug={slug}
      headerTitle={title}
      variant={variant}
      validateBeforeSave={validateBeforeSave}
      allowPageSections={allowPageSections}
    >
      <div data-testid="child-content">{textVal}</div>
    </EditablePageLayout>
  );
};

describe('EditablePageLayout', () => {
  const mockPreview = jest.fn();
  const mockSave = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();

    mockStoreState = { ...defaultStoreState };

    (useGetPageQuery as jest.Mock).mockReturnValue({
      data: null,
      loading: false
    });

    (usePageEditor as jest.Mock).mockReturnValue({
      preview: mockPreview,
      loading: false
    });

    (useSavePageBlocks as jest.Mock).mockReturnValue({
      save: mockSave,
      loading: false
    });
  });

  describe('UI', () => {
    it('should render Header and loading state when page query is loading', () => {
      (useGetPageQuery as jest.Mock).mockReturnValue({
        data: null,
        loading: true
      });

      runSimulation();

      expect(screen.getByTestId('header')).toBeInTheDocument();
      expect(screen.getByTestId('title')).toHaveTextContent(headerTitle);
      expect(screen.queryByTestId('child-content')).not.toBeInTheDocument();
      expect(screen.queryByTestId('page-sections-editor')).not.toBeInTheDocument();

      expect(screen.getByText(PAGE_LOADING.title)).toBeInTheDocument();
    });

    it('should render Header and error state if page query returned error', () => {
      (useGetPageQuery as jest.Mock).mockReturnValue({
        data: null,
        loading: false,
        error: 'New Error'
      });

      runSimulation();

      expect(screen.getByTestId('header')).toBeInTheDocument();
      expect(screen.getByTestId('title')).toHaveTextContent(headerTitle);
      expect(screen.queryByTestId('child-content')).not.toBeInTheDocument();
      expect(screen.queryByTestId('page-sections-editor')).not.toBeInTheDocument();

      expect(screen.getByText(PAGE_ERROR.title)).toBeInTheDocument();
      expect(screen.getByText(PAGE_ERROR.retryLabel)).toBeInTheDocument();
    });

    it('shows loading state when retry is clicked', async () => {
      (useGetPageQuery as jest.Mock).mockReturnValue({
        data: null,
        loading: false,
        error: 'New Error',
        refetch: mockRefetch
      });

      mockRefetch.mockImplementation(async () => {
        (useGetPageQuery as jest.Mock).mockReturnValue({
          data: null,
          loading: true
        });
      });

      runSimulation();

      expect(screen.getByText(PAGE_ERROR.title)).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: PAGE_ERROR.retryLabel }));

      await waitFor(() => {
        expect(mockRefetch).toHaveBeenCalledTimes(1);
      });

      runSimulation();

      expect(screen.getByText(PAGE_LOADING.title)).toBeInTheDocument();
    });

    it('should not render the sections editor when page sections are not allowed', () => {
      runSimulation({ allowPageSections: false });

      expect(screen.getByTestId('child-content')).toBeInTheDocument();
      expect(screen.queryByTestId('page-sections-editor')).not.toBeInTheDocument();
    });

    it('should not render the sections editor by default', () => {
      render(
        <EditablePageLayout pageSlug={pageSlug} headerTitle={headerTitle}>
          <div data-testid="child-content">{childrenText}</div>
        </EditablePageLayout>
      );

      expect(screen.queryByTestId('page-sections-editor')).not.toBeInTheDocument();
    });

    it('should render Header with correct title and children when loaded', () => {
      runSimulation();

      expect(screen.getByTestId('header')).toBeInTheDocument();
      expect(screen.getByTestId('title')).toHaveTextContent(headerTitle);
      expect(screen.getByTestId('child-content')).toHaveTextContent(childrenText);
      expect(screen.getByTestId('page-sections-editor')).toBeInTheDocument();
    });
  });

  describe('Query & store Logic', () => {
    it('should call useGetPageQuery with the correct slug', () => {
      runSimulation();

      expect(useGetPageQuery).toHaveBeenCalledWith({
        variables: { slug: pageSlug },
        notifyOnNetworkStatusChange: true
      });
    });

    it('should call setPageData with blocks and blocksOrder when page query finishes loading', () => {
      const mockBlocks = { block1: { id: 'block1', content: {} } };
      const mockBlocksOrder = ['block1'];

      (useGetPageQuery as jest.Mock).mockReturnValue({
        data: {
          pageBlocks: {
            blocks: mockBlocks,
            blocksOrder: mockBlocksOrder
          }
        },
        loading: false
      });

      runSimulation();

      expect(mockSetPageData).toHaveBeenCalledWith(pageSlug, mockBlocks, mockBlocksOrder, true);
    });

    it('should not call setPageData if data has no pageBlocks', () => {
      (useGetPageQuery as jest.Mock).mockReturnValue({
        data: null,
        loading: false
      });

      runSimulation();

      expect(mockSetPageData).not.toHaveBeenCalled();
    });
  });

  describe('Header logic', () => {
    it('should pass isSaving as true if editorLoading is true', () => {
      (usePageEditor as jest.Mock).mockReturnValue({
        preview: mockPreview,
        loading: true
      });

      runSimulation();

      expect(screen.getByTestId('saving-flag')).toHaveTextContent('true');
    });

    it('should pass isSaving as true if saveLoading is true', () => {
      (useSavePageBlocks as jest.Mock).mockReturnValue({
        save: mockSave,
        loading: true
      });

      runSimulation();

      expect(screen.getByTestId('saving-flag')).toHaveTextContent('true');
    });

    it('should pass isSaving as false if both loading are false', () => {
      runSimulation();

      expect(screen.getByTestId('saving-flag')).toHaveTextContent('false');
    });

    it('should pass isActionsDisabled as true on initial render (when isChanged is false)', () => {
      runSimulation();
      expect(screen.getByTestId('actions-disabled-flag')).toHaveTextContent('true');
    });

    it('should pass isActionsDisabled as false when isChanged is true', () => {
      mockStoreState.isChanged = true;
      runSimulation();
      expect(screen.getByTestId('actions-disabled-flag')).toHaveTextContent('false');
    });

    it('should trigger preview, save and discard callbacks when header controls are clicked and there are unsaved changes', async () => {
      const user = userEvent.setup();
      mockStoreState.isChanged = true;
      runSimulation();

      await user.click(screen.getByTestId('preview-btn'));
      expect(mockPreview).toHaveBeenCalled();

      await user.click(screen.getByTestId('save-btn'));
      expect(mockSave).toHaveBeenCalled();

      await user.click(screen.getByTestId('cancel-btn'));
      expect(mockDiscardChanges).toHaveBeenCalledWith(pageSlug);

      await user.click(screen.getByTestId('lang-en'));
      expect(screen.getByRole('dialog', { name: 'Підтвердження відмови від змін' })).toBeInTheDocument();
      expect(mockSetLocale).not.toHaveBeenCalled();
    });
  });

  describe('Save disabled on invalid titles', () => {
    it('should pass isSaveDisabled as false when there are no invalid fields', () => {
      runSimulation();
      expect(screen.getByTestId('save-disabled-flag')).toHaveTextContent('false');
    });

    it('should pass isSaveDisabled as true when at least one field is invalid', () => {
      mockStoreState.invalidFields = { 'privacy-policy:Cookies:title': true };
      runSimulation();
      expect(screen.getByTestId('save-disabled-flag')).toHaveTextContent('true');
    });
  });

  describe('Saving state sync', () => {
    it('should push isSaving=true into the store when a save is in progress', () => {
      (useSavePageBlocks as jest.Mock).mockReturnValue({
        save: mockSave,
        loading: true
      });

      runSimulation();

      expect(mockSetIsSaving).toHaveBeenCalledWith(true);
    });

    it('should push isSaving=true into the store when the editor/preview is loading', () => {
      (usePageEditor as jest.Mock).mockReturnValue({
        preview: mockPreview,
        loading: true
      });

      runSimulation();

      expect(mockSetIsSaving).toHaveBeenCalledWith(true);
    });

    it('should push isSaving=false into the store when neither is loading', () => {
      runSimulation();

      expect(mockSetIsSaving).toHaveBeenCalledWith(false);
    });
  });

  describe('validateBeforeSave logic', () => {
    it('should not call save if validateBeforeSave returns false', async () => {
      const user = userEvent.setup();
      mockStoreState.isChanged = true;
      const validateBeforeSave = jest.fn(() => false);
      runSimulation({ validateBeforeSave });

      await user.click(screen.getByTestId('save-btn'));

      expect(validateBeforeSave).toHaveBeenCalled();
      expect(mockSave).not.toHaveBeenCalled();
    });

    it('should call setLocale and not call save if validateBeforeSave returns a string', async () => {
      const user = userEvent.setup();
      mockStoreState.isChanged = true;
      const validateBeforeSave = jest.fn(() => 'en' as const);
      runSimulation({ validateBeforeSave });

      await user.click(screen.getByTestId('save-btn'));

      expect(validateBeforeSave).toHaveBeenCalled();
      expect(mockSetLocale).toHaveBeenCalledWith('en');
      expect(mockSave).not.toHaveBeenCalled();
    });

    it('should call save if validateBeforeSave returns true', async () => {
      const user = userEvent.setup();
      mockStoreState.isChanged = true;
      const validateBeforeSave = jest.fn(() => true);
      runSimulation({ validateBeforeSave });

      await user.click(screen.getByTestId('save-btn'));

      expect(validateBeforeSave).toHaveBeenCalled();
      expect(mockSave).toHaveBeenCalled();
    });
  });

  describe('simple-layout variant', () => {
    it('should not render the sections editor in simple-layout when page sections are not allowed', () => {
      runSimulation({ variant: 'simple-layout', allowPageSections: false });

      expect(screen.getByTestId('child-content')).toBeInTheDocument();
      expect(screen.queryByTestId('page-sections-editor')).not.toBeInTheDocument();
    });

    it('should render correctly with simple-layout', () => {
      runSimulation({ variant: 'simple-layout' });

      expect(screen.getByRole('heading', { name: headerTitle })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Зберегти' })).toBeInTheDocument();
      expect(screen.getByTestId('child-content')).toBeInTheDocument();
      expect(screen.getByTestId('page-sections-editor')).toBeInTheDocument();
    });

    it('should call handleSave when save button is clicked in simple-layout', async () => {
      const user = userEvent.setup();
      mockStoreState.isChanged = true;
      runSimulation({ variant: 'simple-layout' });

      await user.click(screen.getByRole('button', { name: 'Зберегти' }));

      expect(mockSave).toHaveBeenCalled();
    });

    it('should disable save button when loading or not changed', () => {
      mockStoreState.isChanged = false;
      const { rerender } = render(
        <EditablePageLayout pageSlug={pageSlug} headerTitle={headerTitle} variant="simple-layout">
          <div data-testid="child-content">{childrenText}</div>
        </EditablePageLayout>
      );
      expect(screen.getByRole('button', { name: 'Зберегти' })).toBeDisabled();

      mockStoreState.isChanged = true;
      (useSavePageBlocks as jest.Mock).mockReturnValue({ save: mockSave, loading: true });
      rerender(
        <EditablePageLayout pageSlug={pageSlug} headerTitle={headerTitle} variant="simple-layout">
          <div data-testid="child-content">{childrenText}</div>
        </EditablePageLayout>
      );
      const progressbar = screen.getByRole('progressbar');
      expect(progressbar.closest('button')).toBeDisabled();
      expect(progressbar).toBeInTheDocument();
    });

    it('should render loading skeleton content when query is loading in simple-layout', () => {
      (useGetPageQuery as jest.Mock).mockReturnValue({ data: null, loading: true });
      runSimulation({ variant: 'simple-layout' });

      expect(screen.queryByTestId('child-content')).not.toBeInTheDocument();
      expect(screen.queryByTestId('page-sections-editor')).not.toBeInTheDocument();
    });
  });

  describe('Locale change confirmation', () => {
    it('should change locale immediately when there are no unsaved changes', async () => {
      const user = userEvent.setup();
      mockStoreState.isChanged = false;
      runSimulation();

      await user.click(screen.getByTestId('lang-en'));
      expect(mockSetLocale).toHaveBeenCalledWith('en');
      expect(screen.queryByRole('dialog', { name: 'Підтвердження відмови від змін' })).not.toBeInTheDocument();
    });

    it('should open confirmation modal when changing locale with unsaved changes', async () => {
      const user = userEvent.setup();
      mockStoreState.isChanged = true;
      runSimulation();

      await user.click(screen.getByTestId('lang-en'));
      expect(screen.getByRole('dialog', { name: 'Підтвердження відмови від змін' })).toBeInTheDocument();
      expect(mockSetLocale).not.toHaveBeenCalled();
      expect(mockDiscardChanges).not.toHaveBeenCalled();
    });

    it('should discard changes and change locale when confirmation is accepted', async () => {
      const user = userEvent.setup();
      mockStoreState.isChanged = true;
      runSimulation();

      await user.click(screen.getByTestId('lang-en'));
      await user.click(screen.getByRole('button', { name: 'Підтвердити' }));

      expect(mockDiscardChanges).toHaveBeenCalledWith(pageSlug);
      expect(mockSetLocale).toHaveBeenCalledWith('en');
      expect(screen.queryByRole('dialog', { name: 'Підтвердження відмови від змін' })).not.toBeInTheDocument();
    });

    it('should close modal without discarding changes when confirmation is cancelled', async () => {
      const user = userEvent.setup();
      mockStoreState.isChanged = true;
      runSimulation();

      await user.click(screen.getByTestId('lang-en'));
      await user.click(screen.getByRole('button', { name: 'Повернутись' }));

      expect(mockDiscardChanges).not.toHaveBeenCalled();
      expect(mockSetLocale).not.toHaveBeenCalled();
      expect(screen.queryByRole('dialog', { name: 'Підтвердження відмови від змін' })).not.toBeInTheDocument();
    });

    it('should not open modal when selecting the current locale', async () => {
      const user = userEvent.setup();
      mockStoreState.isChanged = true;
      mockStoreState.locale = 'en';
      runSimulation();

      await user.click(screen.getByTestId('lang-en'));
      expect(mockSetLocale).not.toHaveBeenCalled();
      expect(mockDiscardChanges).not.toHaveBeenCalled();
      expect(screen.queryByRole('dialog', { name: 'Підтвердження відмови від змін' })).not.toBeInTheDocument();
    });
  });
});
