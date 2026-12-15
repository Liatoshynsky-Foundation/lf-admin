import '@testing-library/jest-dom';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type { JSONContent } from '@tiptap/react';
import type { ReactNode } from 'react';

import FaqPageContent from './FaqPageContent';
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
  FAQ_SAVING_BUTTON_LABEL
} from '~/constants/faq';
import type { FaqRecord } from '~/shared/hooks/use-faq-items/useFaqItems';
import { useNavigationGuard } from '~/shared/hooks/use-navigation-guard/useNavigationGuard';
import type { FaqSaveItem } from '~/shared/hooks/use-save-faq-items/useSaveFaqItems';
import { useStore } from '~/store';

const mockUseFaqItems = jest.fn();
const mockSaveFaqItems = jest.fn();
const mockToastSuccess = jest.fn();
const mockToastError = jest.fn();
const mockRouterPush = jest.fn();
const mockRouterBack = jest.fn();

jest.mock('~/public/icons/plus.svg', () => ({
  __esModule: true,
  default: () => <svg data-testid="plus-icon" />
}));

jest.mock('~/public/icons/trash.svg', () => ({
  __esModule: true,
  default: () => <svg data-testid="trash-icon" />
}));

jest.mock('next/navigation', () => ({
  usePathname: () => '/faq',
  useRouter: () => ({ push: mockRouterPush, back: mockRouterBack })
}));

jest.mock('~/shared/hooks/use-faq-items/useFaqItems', () => ({
  useFaqItems: () => mockUseFaqItems()
}));

jest.mock('~/shared/hooks/use-save-faq-items/useSaveFaqItems', () => ({
  useSaveFaqItems: () => ({ saveFaqItems: mockSaveFaqItems })
}));

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    success: (...args: unknown[]) => mockToastSuccess(...args),
    error: (...args: unknown[]) => mockToastError(...args)
  }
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

jest.mock('~/shared/components/custom-formatting-field/CustomFormattingField', () => ({
  CustomFormattingField: ({
    label,
    value,
    editable,
    onChange
  }: {
    label: string;
    value?: JSONContent;
    editable?: boolean;
    onChange: (value: JSONContent) => void;
  }) => (
    <div data-testid="answer-field" data-label={label} data-editable={String(editable)}>
      {JSON.stringify(value ?? null)}
      <button
        type="button"
        aria-label={`edit ${label}`}
        disabled={!editable}
        onClick={() => onChange(mockAnswer(`Updated ${label}`))}
      >
        Edit
      </button>
      <button
        type="button"
        aria-label={`clear ${label}`}
        disabled={!editable}
        onClick={() => onChange(mockEmptyAnswer())}
      >
        Clear
      </button>
    </div>
  )
}));

const mockAnswer = (text: string): JSONContent => ({
  type: 'doc',
  content: [{ type: 'paragraph', content: [{ type: 'text', text }] }]
});

const mockEmptyAnswer = (): JSONContent => ({
  type: 'doc',
  content: [{ type: 'paragraph' }]
});

const records: FaqRecord[] = [
  {
    id: 'faq-1',
    question: { uk: 'Перше питання', en: 'First question' },
    answer: { uk: mockAnswer('Перша відповідь'), en: mockAnswer('First answer') }
  },
  {
    id: 'faq-2',
    question: { uk: 'Друге питання', en: '' },
    answer: { uk: mockAnswer('Друга відповідь'), en: null }
  }
];

const mockState = (state: { items: FaqRecord[] | null; loading: boolean }) =>
  mockUseFaqItems.mockReturnValue({ error: undefined, ...state });

const NavigationTrigger = () => {
  const { navigate } = useNavigationGuard();

  return <button onClick={() => navigate('/target')}>Navigate</button>;
};

describe('FaqPageContent', () => {
  beforeEach(() => {
    jest.restoreAllMocks();
    jest.clearAllMocks();
    useStore.setState({
      dirtyPaths: {},
      isSaving: false,
      isDiscardModalOpen: false,
      pendingNavigation: null
    });
    jest.spyOn(useStore.getState(), 'setIsSaving');
  });

  it('shows the loading state while the request is pending', () => {
    mockState({ items: null, loading: true });

    render(<FaqPageContent />);

    expect(screen.getByText(FAQ_LOADING.title)).toBeInTheDocument();
    expect(screen.queryByTestId('faq-list')).not.toBeInTheDocument();
  });

  it('shows the error message when loading fails', () => {
    mockState({ items: null, loading: false });

    render(<FaqPageContent />);

    expect(
      screen.getByText('Не вдалося завантажити запитання. Оновіть сторінку, щоб спробувати ще раз.')
    ).toBeInTheDocument();
    expect(screen.getByText(FAQ_ERROR.title)).toBeInTheDocument();
    expect(screen.queryByTestId('faq-list')).not.toBeInTheDocument();
  });

  it('shows an empty list when there are no saved records', () => {
    mockState({ items: [], loading: false });

    render(<FaqPageContent />);

    expect(screen.getByRole('heading', { name: FAQ_PAGE_TITLE })).toBeInTheDocument();
    expect(screen.getByText(FAQ_BLOCK_DESCRIPTION)).toBeInTheDocument();
    expect(screen.getByTestId('faq-list')).toBeEmptyDOMElement();
    expect(screen.getByRole('button', { name: FAQ_ADD_BUTTON_LABEL })).toBeEnabled();
    expect(screen.getByRole('button', { name: FAQ_SAVE_BUTTON_LABEL })).toBeDisabled();
  });

  it('shows the records in their saved order', () => {
    mockState({ items: records, loading: false });

    render(<FaqPageContent />);

    const renderedRecords = screen.getAllByTestId('faq-record');

    expect(renderedRecords).toHaveLength(2);
    expect(within(renderedRecords[0]).getByText('Запитання 1')).toBeInTheDocument();
    expect(within(renderedRecords[0]).getByDisplayValue('Перше питання')).toBeInTheDocument();
    expect(within(renderedRecords[1]).getByText('Запитання 2')).toBeInTheDocument();
    expect(within(renderedRecords[1]).getByDisplayValue('Друге питання')).toBeInTheDocument();
  });

  it('shows both question and answer pairs grouped by language', () => {
    mockState({ items: [records[0]], loading: false });

    render(<FaqPageContent />);

    const ukGroup = screen.getByTestId('faq-record-uk');
    const enGroup = screen.getByTestId('faq-record-en');

    expect(within(ukGroup).getByText('Українська')).toBeInTheDocument();
    expect(within(ukGroup).getByLabelText('Запитання (українською)')).toHaveValue('Перше питання');
    expect(within(ukGroup).getByTestId('answer-field')).toHaveAttribute('data-label', 'Відповідь (українською)');
    expect(within(ukGroup).getByTestId('answer-field')).toHaveTextContent('Перша відповідь');

    expect(within(enGroup).getByText('Англійська')).toBeInTheDocument();
    expect(within(enGroup).getByLabelText('Запитання (англійською)')).toHaveValue('First question');
    expect(within(enGroup).getByTestId('answer-field')).toHaveAttribute('data-label', 'Відповідь (англійською)');
    expect(within(enGroup).getByTestId('answer-field')).toHaveTextContent('First answer');
  });

  it('shows editable fields and keeps empty fields empty with a placeholder', () => {
    mockState({ items: [records[1]], loading: false });

    render(<FaqPageContent />);

    const enQuestion = within(screen.getByTestId('faq-record-en')).getByLabelText('Запитання (англійською)');

    expect(enQuestion).toHaveValue('');
    expect(enQuestion).toHaveAttribute('placeholder', 'Введіть запитання англійською');
    expect(enQuestion).not.toHaveAttribute('readonly');
    screen.getAllByTestId('answer-field').forEach((field) => expect(field).toHaveAttribute('data-editable', 'true'));
  });

  it('enables save only after a change and disables it again when the form is reverted', () => {
    mockState({ items: [records[0]], loading: false });

    render(<FaqPageContent />);

    const saveButton = screen.getByRole('button', { name: FAQ_SAVE_BUTTON_LABEL });
    const question = screen.getByLabelText('Запитання (українською)');

    expect(saveButton).toBeDisabled();
    fireEvent.change(question, { target: { value: 'Змінене питання' } });
    expect(saveButton).toBeEnabled();

    fireEvent.change(question, { target: { value: 'Перше питання' } });
    expect(saveButton).toBeDisabled();
  });

  it('saves all edited fields and adopts the response as the new baseline', async () => {
    mockState({ items: records, loading: false });
    const updatedItems = [
      {
        ...records[0],
        question: { ...records[0].question, uk: 'Оновлене питання' },
        answer: { ...records[0].answer, uk: mockAnswer('Оновлена відповідь') }
      },
      records[1]
    ];
    let finishSave: (items: FaqSaveItem[]) => void = () => undefined;
    mockSaveFaqItems.mockImplementation(
      () =>
        new Promise((resolve) => {
          finishSave = resolve;
        })
    );

    render(<FaqPageContent />);

    const firstRecord = within(screen.getAllByTestId('faq-record')[0]);
    fireEvent.change(firstRecord.getByLabelText('Запитання (українською)'), {
      target: { value: 'Оновлене питання' }
    });
    fireEvent.click(firstRecord.getByRole('button', { name: 'edit Відповідь (українською)' }));
    fireEvent.click(screen.getByRole('button', { name: FAQ_SAVE_BUTTON_LABEL }));

    expect(mockSaveFaqItems).toHaveBeenCalledWith([
      {
        ...records[0],
        question: { ...records[0].question, uk: 'Оновлене питання' },
        answer: { ...records[0].answer, uk: mockAnswer('Updated Відповідь (українською)') }
      },
      records[1]
    ]);
    expect(screen.getByRole('button', { name: FAQ_SAVING_BUTTON_LABEL })).toBeDisabled();
    expect(firstRecord.getByLabelText('Запитання (українською)')).toBeDisabled();

    await act(async () => finishSave(updatedItems));

    await waitFor(() => expect(mockToastSuccess).toHaveBeenCalledWith(FAQ_SAVE_SUCCESS));
    expect(screen.getByRole('button', { name: FAQ_SAVE_BUTTON_LABEL })).toBeDisabled();
    expect(useStore.getState().setIsSaving).toHaveBeenNthCalledWith(1, true);
    expect(useStore.getState().setIsSaving).toHaveBeenLastCalledWith(false);
  });

  it('keeps entered changes after failure and allows retry', async () => {
    mockState({ items: [records[0]], loading: false });
    mockSaveFaqItems
      .mockRejectedValueOnce(new Error('network error'))
      .mockResolvedValueOnce([{ ...records[0], question: { ...records[0].question, uk: 'Оновлене питання' } }]);

    render(<FaqPageContent />);

    const question = screen.getByLabelText('Запитання (українською)');
    fireEvent.change(question, { target: { value: 'Оновлене питання' } });
    fireEvent.click(screen.getByRole('button', { name: FAQ_SAVE_BUTTON_LABEL }));

    await waitFor(() => expect(mockToastError).toHaveBeenCalledWith(FAQ_SAVE_ERROR));
    expect(question).toHaveValue('Оновлене питання');
    expect(screen.getByRole('button', { name: FAQ_SAVE_BUTTON_LABEL })).toBeEnabled();

    fireEvent.click(screen.getByRole('button', { name: FAQ_SAVE_BUTTON_LABEL }));
    await waitFor(() => expect(mockSaveFaqItems).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(screen.getByRole('button', { name: FAQ_SAVE_BUTTON_LABEL })).toBeDisabled());
  });

  it('prompts before deferred navigation when saving fails with unsaved changes', async () => {
    mockState({ items: [records[0]], loading: false });
    let rejectSave: (reason?: Error) => void = () => undefined;
    mockSaveFaqItems.mockImplementation(
      () =>
        new Promise((_resolve, reject) => {
          rejectSave = reject;
        })
    );

    render(
      <>
        <FaqPageContent />
        <NavigationTrigger />
      </>
    );

    const question = screen.getByLabelText('Запитання (українською)');
    fireEvent.change(question, { target: { value: 'Оновлене питання' } });
    fireEvent.click(screen.getByRole('button', { name: FAQ_SAVE_BUTTON_LABEL }));
    fireEvent.click(screen.getByRole('button', { name: 'Navigate' }));

    expect(useStore.getState().isSaving).toBe(true);
    expect(useStore.getState().isDiscardModalOpen).toBe(false);
    expect(mockRouterPush).not.toHaveBeenCalled();

    await act(async () => rejectSave(new Error('network error')));

    await waitFor(() => expect(mockToastError).toHaveBeenCalledWith(FAQ_SAVE_ERROR));
    await waitFor(() => expect(useStore.getState().isDiscardModalOpen).toBe(true));
    expect(useStore.getState().pendingNavigation).toBe('/target');
    expect(question).toHaveValue('Оновлене питання');
    expect(screen.getByRole('button', { name: FAQ_SAVE_BUTTON_LABEL })).toBeEnabled();
    expect(mockRouterPush).not.toHaveBeenCalled();
  });

  it('does not expose reorder actions', () => {
    mockState({ items: records, loading: false });

    render(<FaqPageContent />);

    expect(screen.queryByRole('button', { name: /Перемістити запитання/ })).not.toBeInTheDocument();
  });

  it('clearing an initially empty answer reverts the form to the saved state', () => {
    mockState({ items: [records[1]], loading: false });

    render(<FaqPageContent />);

    const saveButton = screen.getByRole('button', { name: FAQ_SAVE_BUTTON_LABEL });
    const englishAnswer = within(screen.getByTestId('faq-record-en')).getByTestId('answer-field');

    expect(saveButton).toBeDisabled();
    fireEvent.click(within(englishAnswer).getByRole('button', { name: 'edit Відповідь (англійською)' }));
    expect(saveButton).toBeEnabled();

    fireEvent.click(within(englishAnswer).getByRole('button', { name: 'clear Відповідь (англійською)' }));
    expect(saveButton).toBeDisabled();
  });

  describe('adding records', () => {
    const createRecords = (count: number): FaqRecord[] =>
      Array.from({ length: count }, (_, index) => ({
        id: `faq-${index}`,
        question: { uk: `Питання ${index}`, en: '' },
        answer: { uk: null, en: null }
      }));

    it('appends one empty record at the bottom and keeps existing content', () => {
      mockState({ items: records, loading: false });

      render(<FaqPageContent />);

      fireEvent.click(screen.getByRole('button', { name: FAQ_ADD_BUTTON_LABEL }));

      const renderedRecords = screen.getAllByTestId('faq-record');
      expect(renderedRecords).toHaveLength(3);
      expect(within(renderedRecords[0]).getByDisplayValue('Перше питання')).toBeInTheDocument();
      expect(within(renderedRecords[1]).getByDisplayValue('Друге питання')).toBeInTheDocument();

      const newRecord = within(renderedRecords[2]);
      expect(newRecord.getByText('Запитання 3')).toBeInTheDocument();
      expect(newRecord.getByLabelText('Запитання (українською)')).toHaveValue('');
      expect(newRecord.getByLabelText('Запитання (англійською)')).toHaveValue('');
      newRecord.getAllByTestId('answer-field').forEach((field) => expect(field).toHaveTextContent('null'));
    });

    it('appends one record per click and marks the section as unsaved', () => {
      mockState({ items: [], loading: false });

      render(<FaqPageContent />);

      const addButton = screen.getByRole('button', { name: FAQ_ADD_BUTTON_LABEL });
      fireEvent.click(addButton);
      fireEvent.click(addButton);

      expect(screen.getAllByTestId('faq-record')).toHaveLength(2);
      expect(screen.getByRole('button', { name: FAQ_SAVE_BUTTON_LABEL })).toBeEnabled();
      expect(useStore.getState().dirtyPaths['/faq']).toBe(true);
    });

    it('saves a new record only with the section', async () => {
      mockState({ items: [], loading: false });
      mockSaveFaqItems.mockResolvedValue([
        { id: 'faq-new', question: { uk: 'Нове питання', en: '' }, answer: { uk: null, en: null } }
      ]);

      render(<FaqPageContent />);

      fireEvent.click(screen.getByRole('button', { name: FAQ_ADD_BUTTON_LABEL }));
      expect(mockSaveFaqItems).not.toHaveBeenCalled();

      fireEvent.change(screen.getByLabelText('Запитання (українською)'), { target: { value: 'Нове питання' } });
      fireEvent.click(screen.getByRole('button', { name: FAQ_SAVE_BUTTON_LABEL }));

      expect(mockSaveFaqItems).toHaveBeenCalledWith([
        { question: { uk: 'Нове питання', en: '' }, answer: { uk: null, en: null } }
      ]);
      await waitFor(() => expect(screen.getByRole('button', { name: FAQ_SAVE_BUTTON_LABEL })).toBeDisabled());
    });

    it('disables adding and shows the limit message at the maximum number of records', () => {
      mockState({ items: createRecords(FAQ_MAX_ITEMS - 1), loading: false });

      render(<FaqPageContent />);

      const addButton = screen.getByRole('button', { name: FAQ_ADD_BUTTON_LABEL });
      expect(screen.queryByText(FAQ_ITEMS_LIMIT_MESSAGE)).not.toBeInTheDocument();

      fireEvent.click(addButton);

      expect(screen.getAllByTestId('faq-record')).toHaveLength(FAQ_MAX_ITEMS);
      expect(addButton).toBeDisabled();
      expect(screen.getByText(FAQ_ITEMS_LIMIT_MESSAGE)).toBeInTheDocument();
    });
  });
  describe('deleting records', () => {
    const thirdRecord: FaqRecord = {
      id: 'faq-3',
      question: { uk: 'Третє питання', en: 'Third question' },
      answer: { uk: null, en: null }
    };

    it('removes the whole record and keeps the others in order', () => {
      mockState({ items: [...records, thirdRecord], loading: false });

      render(<FaqPageContent />);

      fireEvent.click(screen.getByRole('button', { name: 'Видалити запитання 2' }));

      const renderedRecords = screen.getAllByTestId('faq-record');
      expect(renderedRecords).toHaveLength(2);
      expect(within(renderedRecords[0]).getByDisplayValue('Перше питання')).toBeInTheDocument();
      expect(within(renderedRecords[1]).getByText('Запитання 2')).toBeInTheDocument();
      expect(within(renderedRecords[1]).getByDisplayValue('Третє питання')).toBeInTheDocument();
      expect(screen.queryByDisplayValue('Друге питання')).not.toBeInTheDocument();
    });

    it('keeps pending changes in other records', () => {
      mockState({ items: records, loading: false });

      render(<FaqPageContent />);

      fireEvent.change(screen.getAllByLabelText('Запитання (українською)')[0], {
        target: { value: 'Змінене питання' }
      });
      fireEvent.click(screen.getByRole('button', { name: 'Видалити запитання 2' }));

      expect(screen.getAllByTestId('faq-record')).toHaveLength(1);
      expect(screen.getByLabelText('Запитання (українською)')).toHaveValue('Змінене питання');
    });

    it('marks the section as unsaved and saves the remaining records only with the section', async () => {
      mockState({ items: records, loading: false });
      mockSaveFaqItems.mockResolvedValue([records[0]]);

      render(<FaqPageContent />);

      fireEvent.click(screen.getByRole('button', { name: 'Видалити запитання 2' }));

      expect(mockSaveFaqItems).not.toHaveBeenCalled();
      expect(useStore.getState().dirtyPaths['/faq']).toBe(true);

      fireEvent.click(screen.getByRole('button', { name: FAQ_SAVE_BUTTON_LABEL }));

      expect(mockSaveFaqItems).toHaveBeenCalledWith([records[0]]);
      await waitFor(() => expect(screen.getByRole('button', { name: FAQ_SAVE_BUTTON_LABEL })).toBeDisabled());
    });

    it('allows deleting all records and keeps the page available', () => {
      mockState({ items: records, loading: false });

      render(<FaqPageContent />);

      fireEvent.click(screen.getByRole('button', { name: 'Видалити запитання 2' }));
      fireEvent.click(screen.getByRole('button', { name: 'Видалити запитання 1' }));

      expect(screen.getByTestId('faq-list')).toBeEmptyDOMElement();
      expect(screen.getByRole('button', { name: FAQ_ADD_BUTTON_LABEL })).toBeEnabled();
      expect(screen.getByRole('button', { name: FAQ_SAVE_BUTTON_LABEL })).toBeEnabled();
    });

    it('cancels an unsaved new record without marking the section as changed', () => {
      mockState({ items: records, loading: false });

      render(<FaqPageContent />);

      fireEvent.click(screen.getByRole('button', { name: FAQ_ADD_BUTTON_LABEL }));
      expect(screen.getByRole('button', { name: FAQ_SAVE_BUTTON_LABEL })).toBeEnabled();

      fireEvent.click(screen.getByRole('button', { name: 'Видалити запитання 3' }));

      expect(screen.getAllByTestId('faq-record')).toHaveLength(2);
      expect(screen.getByRole('button', { name: FAQ_SAVE_BUTTON_LABEL })).toBeDisabled();
    });

    it('re-enables adding and hides the limit message after deleting at the limit', () => {
      const limitRecords: FaqRecord[] = Array.from({ length: FAQ_MAX_ITEMS }, (_, index) => ({
        id: `faq-${index}`,
        question: { uk: `Питання ${index}`, en: '' },
        answer: { uk: null, en: null }
      }));
      mockState({ items: limitRecords, loading: false });

      render(<FaqPageContent />);

      const addButton = screen.getByRole('button', { name: FAQ_ADD_BUTTON_LABEL });
      expect(addButton).toBeDisabled();
      expect(screen.getByText(FAQ_ITEMS_LIMIT_MESSAGE)).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: 'Видалити запитання 1' }));

      expect(addButton).toBeEnabled();
      expect(screen.queryByText(FAQ_ITEMS_LIMIT_MESSAGE)).not.toBeInTheDocument();
    });

    it('disables delete actions while saving', () => {
      mockState({ items: records, loading: false });
      mockSaveFaqItems.mockReturnValue(new Promise(() => undefined));

      render(<FaqPageContent />);

      fireEvent.change(screen.getAllByLabelText('Запитання (українською)')[0], { target: { value: 'Змінене' } });
      fireEvent.click(screen.getByRole('button', { name: FAQ_SAVE_BUTTON_LABEL }));

      expect(screen.getByRole('button', { name: 'Видалити запитання 1' })).toBeDisabled();
    });
  });
});
