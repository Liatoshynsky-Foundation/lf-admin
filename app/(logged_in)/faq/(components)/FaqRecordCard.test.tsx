import { fireEvent, render, screen } from '@testing-library/react';
import type { JSONContent } from '@tiptap/react';

import { FaqRecordCard } from './FaqRecordCard';
import { FAQ_ANSWER_MAX_LENGTH, FAQ_QUESTION_MAX_LENGTH } from '~/constants/faq';
import type { FaqSaveItem } from '~/shared/hooks/use-save-faq-items/useSaveFaqItems';

jest.mock('~/public/icons/trash.svg', () => ({
  __esModule: true,
  default: () => <svg data-testid="trash-icon" />
}));

jest.mock('~/shared/components/custom-formatting-field/CustomFormattingField', () => ({
  CustomFormattingField: ({ label, maxLength }: { label: string; maxLength?: number }) => (
    <div data-testid="answer-field" data-label={label} data-max-length={maxLength} />
  )
}));

const answerWithText = (text: string): JSONContent => ({
  type: 'doc',
  content: [{ type: 'paragraph', content: [{ type: 'text', text, marks: [{ type: 'bold' }] }] }]
});

const record: FaqSaveItem = {
  id: 'faq-1',
  question: { uk: 'Питання', en: '' },
  answer: { uk: answerWithText('Відповідь'), en: null }
};

const renderCard = (item: FaqSaveItem = record, onChange = jest.fn()) => {
  render(<FaqRecordCard record={item} index={0} disabled={false} onChange={onChange} onDelete={jest.fn()} />);
  return onChange;
};

describe('FaqRecordCard', () => {
  it('shows question counters for both languages', () => {
    renderCard();

    expect(screen.getByText(`7/${FAQ_QUESTION_MAX_LENGTH}`)).toBeInTheDocument();
    expect(screen.getByText(`0/${FAQ_QUESTION_MAX_LENGTH}`)).toBeInTheDocument();
  });

  it('counts only answer text, without formatting', () => {
    renderCard();

    expect(screen.getByText(`9/${FAQ_ANSWER_MAX_LENGTH}`)).toBeInTheDocument();
    expect(screen.getByText(`0/${FAQ_ANSWER_MAX_LENGTH}`)).toBeInTheDocument();
  });

  it('counts spaces in the question', () => {
    renderCard({ ...record, question: { uk: '  а б  ', en: '' } });

    expect(screen.getByText(`7/${FAQ_QUESTION_MAX_LENGTH}`)).toBeInTheDocument();
  });

  it('limits the question input to the max length', () => {
    renderCard();

    expect(screen.getByLabelText('Запитання (українською)')).toHaveAttribute(
      'maxLength',
      String(FAQ_QUESTION_MAX_LENGTH)
    );
    expect(screen.getByLabelText('Запитання (англійською)')).toHaveAttribute(
      'maxLength',
      String(FAQ_QUESTION_MAX_LENGTH)
    );
  });

  it('cuts pasted question text to the max length', () => {
    const onChange = renderCard();

    fireEvent.change(screen.getByLabelText('Запитання (англійською)'), {
      target: { value: 'a'.repeat(FAQ_QUESTION_MAX_LENGTH + 20) }
    });

    expect(onChange).toHaveBeenCalledWith({
      ...record,
      question: { uk: 'Питання', en: 'a'.repeat(FAQ_QUESTION_MAX_LENGTH) }
    });
  });

  it('passes the answer limit to both answer fields', () => {
    renderCard();

    const answerFields = screen.getAllByTestId('answer-field');
    expect(answerFields).toHaveLength(2);
    answerFields.forEach((field) => {
      expect(field).toHaveAttribute('data-max-length', String(FAQ_ANSWER_MAX_LENGTH));
    });
  });
});
