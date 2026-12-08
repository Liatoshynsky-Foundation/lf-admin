import '@testing-library/jest-dom';
import { render, screen, within } from '@testing-library/react';
import type { JSONContent } from '@tiptap/react';
import type { ReactNode } from 'react';

import FaqPageContent from './FaqPageContent';
import { FAQ_BLOCK_DESCRIPTION, FAQ_ERROR, FAQ_LOADING, FAQ_PAGE_TITLE } from '~/constants/faq';
import type { FaqRecord } from '~/shared/hooks/use-faq-items/useFaqItems';

const mockUseFaqItems = jest.fn();

jest.mock('~/shared/hooks/use-faq-items/useFaqItems', () => ({
  useFaqItems: () => mockUseFaqItems()
}));

jest.mock('~/shared/components/content-page-layout/ContentPageLayout', () => ({
  ContentPageLayout: ({ title, children }: { title: ReactNode; children: ReactNode }) => (
    <main>
      {title}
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
    editable
  }: {
    label: string;
    value?: JSONContent;
    editable?: boolean;
  }) => (
    <div data-testid="answer-field" data-label={label} data-editable={String(editable)}>
      {JSON.stringify(value ?? null)}
    </div>
  )
}));

const answer = (text: string): JSONContent => ({
  type: 'doc',
  content: [{ type: 'paragraph', content: [{ type: 'text', text }] }]
});

const records: FaqRecord[] = [
  {
    id: 'faq-1',
    question: { uk: 'Перше питання', en: 'First question' },
    answer: { uk: answer('Перша відповідь'), en: answer('First answer') }
  },
  {
    id: 'faq-2',
    question: { uk: 'Друге питання', en: '' },
    answer: { uk: answer('Друга відповідь'), en: null }
  }
];

const mockState = (state: { items: FaqRecord[] | null; loading: boolean }) =>
  mockUseFaqItems.mockReturnValue({ error: undefined, ...state });

describe('FaqPageContent', () => {
  beforeEach(() => jest.clearAllMocks());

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

  it('shows the fields as read-only and keeps empty fields empty with a placeholder', () => {
    mockState({ items: [records[1]], loading: false });

    render(<FaqPageContent />);

    const enQuestion = within(screen.getByTestId('faq-record-en')).getByLabelText('Запитання (англійською)');

    expect(enQuestion).toHaveValue('');
    expect(enQuestion).toHaveAttribute('placeholder', 'Введіть запитання англійською');
    expect(enQuestion).toHaveAttribute('readonly');
    screen.getAllByTestId('answer-field').forEach((field) => expect(field).toHaveAttribute('data-editable', 'false'));
  });
});
