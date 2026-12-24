import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';

import { PartnerRecordCard } from './PartnerRecordCard';
import { useImageAvailable } from '~/shared/hooks/use-image-available/useImageAvailable';
import type { PartnerRecord } from '~/shared/hooks/use-partner-items/usePartnerItems';

jest.mock('~/shared/hooks/use-image-available/useImageAvailable', () => ({
  useImageAvailable: jest.fn(() => true)
}));

jest.mock('~/shared/components/media-modal/MediaModal', () => ({
  MediaModal: ({ open, onApply }: { open: boolean; onApply: (result: unknown) => void }) =>
    open ? (
      <button
        type="button"
        onClick={() =>
          onApply({
            selected: { kind: 'gallery', id: 'g1', fileName: 'new.png', src: 'https://cdn.example.org/new.png', locale: 'uk' },
            crop: null
          })
        }
      >
        pick-image
      </button>
    ) : null
}));

const baseRecord: PartnerRecord = { id: 'p1', logo: '', alt: { uk: '', en: '' }, url: '' };

let latest: PartnerRecord;

const Harness = ({ initial }: { initial: PartnerRecord }) => {
  const [record, setRecord] = useState(initial);
  latest = record;

  return <PartnerRecordCard record={record} index={0} onChange={setRecord} />;
};

const renderCard = (overrides: Partial<PartnerRecord> = {}) => render(<Harness initial={{ ...baseRecord, ...overrides }} />);

const ukAlt = () => screen.getByLabelText('Опис зображення (українською)');
const urlField = () => screen.getByLabelText('Посилання');

describe('PartnerRecordCard', () => {
  beforeEach(() => {
    jest.mocked(useImageAvailable).mockReturnValue(true);
  });

  it('adds and replaces the logo through the media modal', () => {
    renderCard();

    fireEvent.click(screen.getByRole('button', { name: 'Обрати логотип' }));
    fireEvent.click(screen.getByRole('button', { name: 'pick-image' }));

    expect(latest.logo).toBe('https://cdn.example.org/new.png');
    expect(screen.getByRole('button', { name: 'Змінити логотип' })).toBeInTheDocument();
  });

  it('shows a message when the logo is gone from the media library and keeps the record editable', () => {
    jest.mocked(useImageAvailable).mockReturnValue(false);
    renderCard({ logo: 'https://cdn.example.org/deleted.png', alt: { uk: 'Лого', en: 'Logo' } });

    expect(
      screen.getByText('Зображення більше не доступне в медіабібліотеці. Оберіть інше зображення.')
    ).toBeInTheDocument();
    expect(ukAlt()).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Змінити логотип' })).toBeEnabled();
  });

  it('limits alt text to 250 characters, removes line breaks and shows the counter', () => {
    renderCard();

    expect(ukAlt()).toHaveAttribute('maxLength', '250');
    fireEvent.change(ukAlt(), { target: { value: `Перший\nрядок ${'а'.repeat(300)}` } });

    expect(latest.alt.uk).toHaveLength(250);
    expect(latest.alt.uk).not.toContain('\n');
    expect(screen.getByText('250/250')).toBeInTheDocument();
    expect(screen.getByText('0/250')).toBeInTheDocument();
  });

  it('trims alt text on blur', () => {
    renderCard();

    fireEvent.change(ukAlt(), { target: { value: '  Лого фонду  ' } });
    fireEvent.blur(ukAlt());

    expect(latest.alt.uk).toBe('Лого фонду');
  });

  it('reminds about empty alt text only when a logo exists', () => {
    const { unmount } = renderCard();
    expect(screen.queryByText('Додайте опис зображення українською.')).not.toBeInTheDocument();
    unmount();

    renderCard({ logo: 'https://cdn.example.org/logo.png', alt: { uk: '', en: 'Logo' } });
    expect(screen.getByText('Додайте опис зображення українською.')).toBeInTheDocument();
    expect(screen.queryByText('Додайте опис зображення англійською.')).not.toBeInTheDocument();
  });

  it('trims the URL and adds https:// on blur', () => {
    renderCard();

    fireEvent.change(urlField(), { target: { value: '  example.org ' } });
    fireEvent.blur(urlField());

    expect(latest.url).toBe('https://example.org');
    expect(urlField()).toHaveAttribute('aria-invalid', 'false');
  });

  it('shows an error for an unsupported scheme and hides it when the field is cleared', () => {
    renderCard();

    fireEvent.change(urlField(), { target: { value: 'ftp://example.org' } });
    fireEvent.blur(urlField());
    expect(screen.getByText('Введіть коректне посилання, наприклад https://example.org.')).toBeInTheDocument();

    fireEvent.change(urlField(), { target: { value: '' } });
    expect(screen.queryByText('Введіть коректне посилання, наприклад https://example.org.')).not.toBeInTheDocument();
  });

  it('does not cut a URL longer than 500 characters', () => {
    const longUrl = `https://example.org/${'a'.repeat(500)}`;
    renderCard();

    fireEvent.change(urlField(), { target: { value: longUrl } });
    fireEvent.blur(urlField());

    expect(latest.url).toBe(longUrl);
    expect(screen.getByText('Посилання не може перевищувати 500 символів.')).toBeInTheDocument();
  });
});
