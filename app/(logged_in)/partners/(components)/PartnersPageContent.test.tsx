import '@testing-library/jest-dom';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type { ReactNode } from 'react';

import PartnersPageContent from './PartnersPageContent';
import { PARTNERS_EMPTY_MESSAGE, PARTNERS_ERROR, PARTNERS_LOADING, PARTNERS_PAGE_TITLE } from '~/constants/partners';
import type { PartnerRecord } from '~/shared/hooks/use-partner-items/usePartnerItems';
import { useStore } from '~/store';

const mockUsePartnerItems = jest.fn();
const mockSavePartnerItems = jest.fn();
const mockToastSuccess = jest.fn();
const mockToastError = jest.fn();

jest.mock('~/shared/hooks/use-partner-items/usePartnerItems', () => ({
  usePartnerItems: () => mockUsePartnerItems()
}));

jest.mock('~/shared/hooks/use-save-partner-items/useSavePartnerItems', () => ({
  useSavePartnerItems: () => ({ savePartnerItems: mockSavePartnerItems })
}));

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    success: (...args: unknown[]) => mockToastSuccess(...args),
    error: (...args: unknown[]) => mockToastError(...args)
  }
}));

jest.mock('next/navigation', () => ({
  usePathname: () => '/partners'
}));

jest.mock('~/shared/components/media-modal/MediaModal', () => ({
  MediaModal: () => null
}));

jest.mock('~/shared/components/content-page-layout/ContentPageLayout', () => ({
  ContentPageLayout: ({
    title,
    children,
    rightActions
  }: {
    title: ReactNode;
    children: ReactNode;
    rightActions: ReactNode;
  }) => (
    <main>
      {title}
      {rightActions}
      {children}
    </main>
  )
}));

jest.mock('~/ds-components/collapsible-block/CollapsibleBlock', () => ({
  __esModule: true,
  default: ({ children }: { children: ReactNode }) => <section>{children}</section>
}));

const filledPartner: PartnerRecord = {
  id: 'partner-1',
  logo: 'https://cdn.example.org/logo.png',
  alt: { uk: 'Логотип фонду', en: 'Fund logo' },
  url: 'https://fund.example.org'
};

const emptyPartner: PartnerRecord = {
  id: 'partner-2',
  logo: '',
  alt: { uk: '', en: '' },
  url: ''
};

const setHookState = (items: PartnerRecord[] | null, loading = false, error?: Error) =>
  mockUsePartnerItems.mockReturnValue({ items, loading, error });

describe('PartnersPageContent', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useStore.setState({ dirtyPaths: {}, isSaving: false });
  });

  it('shows the loading state while the request is pending', () => {
    setHookState(null, true);

    render(<PartnersPageContent />);

    expect(screen.queryByRole('button', { name: 'Зберегти зміни' })).not.toBeInTheDocument();
    expect(screen.getByText(PARTNERS_LOADING.title)).toBeInTheDocument();
    expect(screen.queryByTestId('partners-list')).not.toBeInTheDocument();
  });

  it('shows the error message when loading fails', () => {
    setHookState(null, false, new Error('Network error'));

    render(<PartnersPageContent />);

    expect(
      screen.getByText('Не вдалося завантажити інформацію про партнерів. Оновіть сторінку, щоб спробувати ще раз.')
    ).toBeInTheDocument();
    expect(screen.getByText(PARTNERS_ERROR.title)).toBeInTheDocument();
    expect(screen.queryByTestId('partners-list')).not.toBeInTheDocument();
  });

  it('shows an empty state message when there are no saved partners', () => {
    setHookState([]);

    render(<PartnersPageContent />);

    expect(screen.getByRole('heading', { name: PARTNERS_PAGE_TITLE })).toBeInTheDocument();
    expect(screen.getByText('Партнерів ще немає.')).toBeInTheDocument();
    expect(screen.getByTestId('partners-list')).toBeEmptyDOMElement();
  });

  it('shows all fields of each partner in saved order', () => {
    setHookState([filledPartner, emptyPartner]);

    render(<PartnersPageContent />);

    const [first, second] = screen.getAllByTestId('partner-record');
    const firstRecord = within(first);

    expect(firstRecord.getByText('Партнер 1')).toBeInTheDocument();
    expect(firstRecord.getByRole('img', { name: 'Логотип фонду' })).toHaveAttribute('src', filledPartner.logo);
    expect(firstRecord.getByLabelText('Опис зображення (українською)')).toHaveValue('Логотип фонду');
    expect(firstRecord.getByLabelText('Опис зображення (англійською)')).toHaveValue('Fund logo');
    expect(firstRecord.getByLabelText('Посилання')).toHaveValue('https://fund.example.org');
    expect(within(second).getByText('Партнер 2')).toBeInTheDocument();
    expect(screen.queryByText(PARTNERS_EMPTY_MESSAGE)).not.toBeInTheDocument();
  });

  it('uses a fallback image description when the Ukrainian one is empty', () => {
    setHookState([
      { ...filledPartner, alt: { uk: '', en: 'Fund logo' } },
      { ...filledPartner, id: 'partner-3', alt: { uk: '', en: '' } }
    ]);

    render(<PartnersPageContent />);

    expect(screen.getByRole('img', { name: 'Fund logo' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Партнер 2' })).toBeInTheDocument();
  });

  it('shows placeholders for empty fields without filling them in', () => {
    setHookState([emptyPartner]);

    render(<PartnersPageContent />);

    const record = within(screen.getByTestId('partner-record'));
    const fields: Array<[string, string]> = [
      ['Опис зображення (українською)', 'Опишіть зображення українською'],
      ['Опис зображення (англійською)', 'Опишіть зображення англійською'],
      ['Посилання', 'Наприклад: https://example.org']
    ];

    expect(record.getByText('Оберіть або завантажте логотип')).toBeInTheDocument();
    expect(record.queryByRole('img')).not.toBeInTheDocument();
    fields.forEach(([label, placeholder]) => {
      const field = record.getByLabelText(label);
      expect(field).toHaveValue('');
      expect(field).toHaveAttribute('placeholder', placeholder);
    });
  });

  it('does not mark the section as unsaved when the page opens', () => {
    setHookState([filledPartner]);

    render(<PartnersPageContent />);

    expect(useStore.getState().dirtyPaths['/partners']).toBeFalsy();
  });

  it('marks the section as unsaved after an edit and clears it when the edit is undone', () => {
    setHookState([filledPartner]);

    render(<PartnersPageContent />);

    const urlField = screen.getByLabelText('Посилання');
    fireEvent.change(urlField, { target: { value: 'https://new.example.org' } });
    expect(useStore.getState().dirtyPaths).toEqual({ '/partners': true });

    fireEvent.change(urlField, { target: { value: filledPartner.url } });
    expect(useStore.getState().dirtyPaths['/partners']).toBeFalsy();
  });

  it('only enables save when loaded form data differs from the saved state', () => {
    setHookState([filledPartner]);

    render(<PartnersPageContent />);

    const saveButton = screen.getByRole('button', { name: 'Зберегти зміни' });
    const urlField = screen.getByLabelText('Посилання');

    expect(saveButton).toBeDisabled();
    fireEvent.change(urlField, { target: { value: 'https://changed.example.org' } });
    expect(saveButton).toBeEnabled();

    fireEvent.change(urlField, { target: { value: filledPartner.url } });
    expect(saveButton).toBeDisabled();
  });

  it('submits the whole list and uses the successful response as the new baseline', async () => {
    setHookState([filledPartner, emptyPartner]);
    const savedItems = [{ ...filledPartner, url: 'https://updated.example.org' }, emptyPartner];
    let finishSave: (items: PartnerRecord[]) => void = () => undefined;
    mockSavePartnerItems.mockImplementation(
      () =>
        new Promise((resolve) => {
          finishSave = resolve;
        })
    );

    render(<PartnersPageContent />);

    fireEvent.change(screen.getAllByLabelText('Посилання')[0], {
      target: { value: 'https://updated.example.org' }
    });
    fireEvent.click(screen.getByRole('button', { name: 'Зберегти зміни' }));

    expect(mockSavePartnerItems).toHaveBeenCalledWith([
      { ...filledPartner, url: 'https://updated.example.org' },
      emptyPartner
    ]);
    expect(screen.getByRole('button', { name: 'Збереження…' })).toBeDisabled();
    expect(screen.getAllByLabelText('Посилання')[0]).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Збереження…' }));
    expect(mockSavePartnerItems).toHaveBeenCalledTimes(1);

    await act(async () => finishSave(savedItems));

    await waitFor(() => expect(mockToastSuccess).toHaveBeenCalledWith('Зміни збережено.'));
    expect(screen.getByRole('button', { name: 'Зберегти зміни' })).toBeDisabled();
    expect(useStore.getState().isSaving).toBe(false);
  });

  it('keeps form changes after a failed save and allows retry', async () => {
    setHookState([filledPartner]);
    mockSavePartnerItems
      .mockRejectedValueOnce(new Error('network error'))
      .mockResolvedValueOnce([{ ...filledPartner, url: 'https://updated.example.org' }]);

    render(<PartnersPageContent />);

    const urlField = screen.getByLabelText('Посилання');
    fireEvent.change(urlField, { target: { value: 'https://updated.example.org' } });
    fireEvent.click(screen.getByRole('button', { name: 'Зберегти зміни' }));

    await waitFor(() => expect(mockToastError).toHaveBeenCalledWith('Не вдалося зберегти зміни. Спробуйте ще раз.'));
    expect(urlField).toHaveValue('https://updated.example.org');
    expect(screen.getByRole('button', { name: 'Зберегти зміни' })).toBeEnabled();

    fireEvent.click(screen.getByRole('button', { name: 'Зберегти зміни' }));
    await waitFor(() => expect(mockSavePartnerItems).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Зберегти зміни' })).toBeDisabled());
  });

  it('highlights invalid URLs and blocks submission while allowing empty values', async () => {
    setHookState([{ ...emptyPartner, url: 'https://old.example.org' }]);
    mockSavePartnerItems.mockResolvedValue([emptyPartner]);

    render(<PartnersPageContent />);

    const urlField = screen.getByLabelText('Посилання');
    fireEvent.change(urlField, { target: { value: 'ftp://invalid.example.org' } });
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Зберегти зміни' })));

    expect(urlField).toHaveAttribute('aria-invalid', 'true');
    expect(mockSavePartnerItems).not.toHaveBeenCalled();

    fireEvent.change(urlField, { target: { value: '' } });
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Зберегти зміни' })));

    expect(mockSavePartnerItems).toHaveBeenCalledWith([emptyPartner]);
  });
});
