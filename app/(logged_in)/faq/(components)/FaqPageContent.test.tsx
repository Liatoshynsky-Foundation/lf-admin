import '@testing-library/jest-dom';
import type { DragEndEvent } from '@dnd-kit/core';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type { JSONContent } from '@tiptap/react';
import type { ComponentProps, ReactNode } from 'react';

import FaqPageContent from './FaqPageContent';
import { createDragEndEvent } from '~/__mocks__/utils';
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
import type { SortableList as SortableListComponent } from '~/shared/components/sortable-list/SortableList';
import type { FaqRecord } from '~/shared/hooks/use-faq-items/useFaqItems';
import { useNavigationGuard } from '~/shared/hooks/use-navigation-guard/useNavigationGuard';
import type { FaqSaveItem } from '~/shared/hooks/use-save-faq-items/useSaveFaqItems';
import DiscardModalProvider from '~/shared/providers/discard-modal-provider/DiscardModalProvider';
import { useStore } from '~/store';

const mockUseFaqItems = jest.fn();
const mockSaveFaqItems = jest.fn();
const mockToastSuccess = jest.fn();
const mockToastError = jest.fn();
const mockRouterPush = jest.fn();
const mockRouterBack = jest.fn();
const mockRefetch = jest.fn();
let mockOnRecordDrop: (event: DragEndEvent) => void;

jest.mock('~/shared/components/sortable-list/SortableList', () => {
  const { SortableList: ActualSortableList } = jest.requireActual('~/shared/components/sortable-list/SortableList');
  return {
    SortableList: (props: ComponentProps<typeof SortableListComponent>) => {
      mockOnRecordDrop = props.onDragEnd;
      return <ActualSortableList {...props} />;
    }
  };
});

jest.mock('~/public/icons/grip-vertical.svg', () => ({
  __esModule: true,
  default: () => <svg data-testid="grip-icon" />
}));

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
        aria-label={`bold ${label}`}
        disabled={!editable}
        onClick={() => onChange(mockAnswer(value?.content?.[0]?.content?.[0]?.text ?? '', [{ type: 'bold' }]))}
      >
        Bold
      </button>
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

const mockAnswer = (text: string, marks?: JSONContent['marks']): JSONContent => ({
  type: 'doc',
  content: [{ type: 'paragraph', content: [{ type: 'text', text, marks }] }]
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

const mockState = (state: { items: FaqRecord[] | null; loading: boolean; refetch?: () => void }) =>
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

    expect(screen.getByText(FAQ_ERROR.description)).toBeInTheDocument();
    expect(screen.getByText(FAQ_ERROR.title)).toBeInTheDocument();
    expect(screen.getByText(FAQ_ERROR.retryLabel)).toBeInTheDocument();
    expect(screen.queryByTestId('faq-list')).not.toBeInTheDocument();
  });

  it('shows loading state when retry is clicked', async () => {
    mockState({ items: null, loading: false, refetch: mockRefetch });

    mockRefetch.mockImplementation(async () => {
      mockState({ items: null, loading: true });
    });

    const { rerender } = render(<FaqPageContent />);

    expect(screen.getByText(FAQ_ERROR.title)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: FAQ_ERROR.retryLabel }));

    await waitFor(() => {
      expect(mockRefetch).toHaveBeenCalledTimes(1);
    });

    rerender(<FaqPageContent />);

    expect(screen.getByText(FAQ_LOADING.title)).toBeInTheDocument();
  });

  it('shows an empty list when there are no saved records', () => {
    mockState({ items: [], loading: false });

    render(<FaqPageContent />);

    expect(screen.getByRole('heading', { name: FAQ_PAGE_TITLE })).toBeInTheDocument();
    expect(screen.getByText(FAQ_BLOCK_DESCRIPTION)).toBeInTheDocument();
    expect(screen.getByTestId('faq-list')).toBeInTheDocument();
    expect(screen.queryByTestId('faq-record')).not.toBeInTheDocument();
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

  describe('leaving the FAQ page', () => {
    const navigate = () => fireEvent.click(screen.getByRole('button', { name: 'Navigate' }));
    const editQuestion = () =>
      fireEvent.change(screen.getByDisplayValue('Перше питання'), { target: { value: 'Чернетка' } });

    beforeEach(() => {
      mockState({ items: records, loading: false });
      render(
        <DiscardModalProvider>
          <FaqPageContent />
          <NavigationTrigger />
        </DiscardModalProvider>
      );
    });

    it('navigates immediately without prompting or saving an unchanged section', () => {
      navigate();

      expect(mockRouterPush).toHaveBeenCalledWith('/target');
      expect(screen.queryByText('Незбережені зміни')).not.toBeInTheDocument();
      expect(mockSaveFaqItems).not.toHaveBeenCalled();
    });

    it('keeps the draft and cancels navigation when editing continues', () => {
      editQuestion();
      navigate();

      expect(screen.getByText('Незбережені зміни')).toBeInTheDocument();
      expect(
        screen.getByText('У вас є незбережені зміни. Якщо ви залишите сторінку, ці зміни буде втрачено.')
      ).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: 'Продовжити редагування' }));

      expect(screen.queryByText('Незбережені зміни')).not.toBeInTheDocument();
      expect(useStore.getState().pendingNavigation).toBeNull();
      expect(screen.getByDisplayValue('Чернетка')).toBeInTheDocument();
      expect(mockRouterPush).not.toHaveBeenCalled();
      expect(mockRouterBack).not.toHaveBeenCalled();
      expect(mockSaveFaqItems).not.toHaveBeenCalled();
    });

    it('opens the requested destination without saving the draft on discard', () => {
      editQuestion();
      navigate();
      expect(mockRouterPush).not.toHaveBeenCalled();

      fireEvent.click(screen.getByRole('button', { name: 'Вийти без збереження' }));

      expect(mockRouterPush).toHaveBeenCalledTimes(1);
      expect(mockRouterPush).toHaveBeenCalledWith('/target');
      expect(screen.queryByText('Незбережені зміни')).not.toBeInTheDocument();
      expect(mockSaveFaqItems).not.toHaveBeenCalled();
      expect(records[0].question.uk).toBe('Перше питання');
    });

    it.each([
      [
        'formatting only',
        () =>
          fireEvent.click(within(screen.getAllByTestId('faq-record')[0]).getByLabelText('bold Відповідь (англійською)'))
      ],
      ['adding a record', () => fireEvent.click(screen.getByRole('button', { name: FAQ_ADD_BUTTON_LABEL }))],
      ['deleting a record', () => fireEvent.click(screen.getByLabelText('Видалити запитання 2'))],
      ['reordering records', () => act(() => mockOnRecordDrop(createDragEndEvent('faq-1', 'faq-2')))],
      [
        'an edit outside the visible area',
        () => {
          fireEvent.change(screen.getByDisplayValue('Друге питання'), { target: { value: 'Нове питання' } });
          screen.getAllByTestId('faq-record')[1].hidden = true;
        }
      ]
    ] as const)('warns before leaving after %s', (_, change) => {
      change();
      navigate();

      expect(screen.getByText('Незбережені зміни')).toBeInTheDocument();
      expect(mockRouterPush).not.toHaveBeenCalled();
      expect(mockSaveFaqItems).not.toHaveBeenCalled();
    });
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

  describe('reordering records', () => {
    const getUkQuestions = () =>
      screen
        .getAllByTestId('faq-record')
        .map((record) => (within(record).getByLabelText('Запитання (українською)') as HTMLTextAreaElement).value);

    const dragRecord = (from: string, to: string | null) => act(() => mockOnRecordDrop(createDragEndEvent(from, to)));

    beforeEach(() => {
      mockState({ items: records, loading: false });
    });

    it('shows a drag handle inside each record', () => {
      render(<FaqPageContent />);

      const renderedRecords = screen.getAllByTestId('faq-record');
      expect(renderedRecords).toHaveLength(records.length);
      renderedRecords.forEach((record) => {
        expect(within(record).getByRole('button', { description: /To pick up a draggable item/i })).toBeInTheDocument();
      });
    });

    it('moves the whole record with all four fields to the new position', () => {
      render(<FaqPageContent />);

      dragRecord('faq-1', 'faq-2');

      const [first, second] = screen.getAllByTestId('faq-record');
      expect(within(first).getByText('Запитання 1')).toBeInTheDocument();
      expect(within(first).getByLabelText('Запитання (українською)')).toHaveValue('Друге питання');
      expect(within(first).getByLabelText('Запитання (англійською)')).toHaveValue('');
      expect(within(first).getAllByTestId('answer-field')[0]).toHaveTextContent('Друга відповідь');
      expect(within(first).getAllByTestId('answer-field')[1]).toHaveTextContent('null');

      expect(within(second).getByText('Запитання 2')).toBeInTheDocument();
      expect(within(second).getByLabelText('Запитання (українською)')).toHaveValue('Перше питання');
      expect(within(second).getByLabelText('Запитання (англійською)')).toHaveValue('First question');
      expect(within(second).getAllByTestId('answer-field')[0]).toHaveTextContent('Перша відповідь');
      expect(within(second).getAllByTestId('answer-field')[1]).toHaveTextContent('First answer');
    });

    it('keeps pending edits and formatting after the move and saves the new order', async () => {
      mockSaveFaqItems.mockImplementation(async (items: FaqSaveItem[]) => items);
      render(<FaqPageContent />);

      const firstRecord = within(screen.getAllByTestId('faq-record')[0]);
      fireEvent.change(firstRecord.getByLabelText('Запитання (англійською)'), {
        target: { value: 'Edited question' }
      });
      fireEvent.click(firstRecord.getByRole('button', { name: 'edit Відповідь (англійською)' }));

      dragRecord('faq-1', 'faq-2');

      const movedRecord = within(screen.getAllByTestId('faq-record')[1]);
      expect(movedRecord.getByLabelText('Запитання (англійською)')).toHaveValue('Edited question');
      expect(movedRecord.getAllByTestId('answer-field')[1]).toHaveTextContent('Updated Відповідь (англійською)');

      fireEvent.click(screen.getByRole('button', { name: FAQ_SAVE_BUTTON_LABEL }));

      await waitFor(() =>
        expect(mockSaveFaqItems).toHaveBeenCalledWith([
          records[1],
          {
            ...records[0],
            question: { ...records[0].question, en: 'Edited question' },
            answer: { ...records[0].answer, en: mockAnswer('Updated Відповідь (англійською)') }
          }
        ])
      );
    });

    it('marks the new order as unsaved and clears it when moved back', () => {
      render(<FaqPageContent />);

      const saveButton = screen.getByRole('button', { name: FAQ_SAVE_BUTTON_LABEL });
      expect(saveButton).toBeDisabled();

      dragRecord('faq-1', 'faq-2');
      expect(saveButton).toBeEnabled();
      expect(mockSaveFaqItems).not.toHaveBeenCalled();

      dragRecord('faq-1', 'faq-2');
      expect(getUkQuestions()).toEqual(['Перше питання', 'Друге питання']);
      expect(saveButton).toBeDisabled();
    });

    it.each([
      ['faq-1', null],
      ['faq-1', 'faq-1'],
      ['unknown', 'faq-2']
    ])('ignores an invalid or unchanged drop (%s, %s)', (activeId, overId) => {
      render(<FaqPageContent />);

      dragRecord(activeId, overId);

      expect(getUkQuestions()).toEqual(['Перше питання', 'Друге питання']);
      expect(screen.getByRole('button', { name: FAQ_SAVE_BUTTON_LABEL })).toBeDisabled();
    });

    it('moves a newly added record together with its content', () => {
      render(<FaqPageContent />);

      fireEvent.click(screen.getByRole('button', { name: FAQ_ADD_BUTTON_LABEL }));
      const newRecord = within(screen.getAllByTestId('faq-record')[2]);
      fireEvent.change(newRecord.getByLabelText('Запитання (українською)'), { target: { value: 'Нове питання' } });

      dragRecord('new-1', 'faq-1');

      expect(getUkQuestions()).toEqual(['Нове питання', 'Перше питання', 'Друге питання']);
    });

    it('keeps the changed order and allows retry when saving fails', async () => {
      mockSaveFaqItems.mockRejectedValueOnce(new Error('network error'));
      render(<FaqPageContent />);

      dragRecord('faq-1', 'faq-2');
      fireEvent.click(screen.getByRole('button', { name: FAQ_SAVE_BUTTON_LABEL }));

      await waitFor(() => expect(mockToastError).toHaveBeenCalledWith(FAQ_SAVE_ERROR));
      expect(getUkQuestions()).toEqual(['Друге питання', 'Перше питання']);
      expect(screen.getByRole('button', { name: FAQ_SAVE_BUTTON_LABEL })).toBeEnabled();
    });

    it('adopts the saved order as the new baseline after a successful save', async () => {
      mockSaveFaqItems.mockImplementation(async (items: FaqSaveItem[]) => items);
      render(<FaqPageContent />);

      dragRecord('faq-1', 'faq-2');
      fireEvent.click(screen.getByRole('button', { name: FAQ_SAVE_BUTTON_LABEL }));

      await waitFor(() => expect(mockToastSuccess).toHaveBeenCalledWith(FAQ_SAVE_SUCCESS));
      expect(mockSaveFaqItems).toHaveBeenCalledWith([records[1], records[0]]);
      expect(getUkQuestions()).toEqual(['Друге питання', 'Перше питання']);
      expect(screen.getByRole('button', { name: FAQ_SAVE_BUTTON_LABEL })).toBeDisabled();
    });

    it('does not reorder while saving', async () => {
      mockSaveFaqItems.mockImplementation(() => new Promise(() => undefined));
      render(<FaqPageContent />);

      fireEvent.change(screen.getAllByLabelText('Запитання (українською)')[0], { target: { value: 'Нове' } });
      fireEvent.click(screen.getByRole('button', { name: FAQ_SAVE_BUTTON_LABEL }));
      await waitFor(() => expect(screen.getByRole('button', { name: FAQ_SAVING_BUTTON_LABEL })).toBeDisabled());

      expect(screen.getAllByRole('button', { description: /To pick up a draggable item/i })[0]).toHaveAttribute(
        'aria-disabled',
        'true'
      );

      dragRecord('faq-1', 'faq-2');

      expect(getUkQuestions()).toEqual(['Нове', 'Друге питання']);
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

      expect(screen.getByTestId('faq-list')).toBeInTheDocument();
      expect(screen.queryByTestId('faq-record')).not.toBeInTheDocument();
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
