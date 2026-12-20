import { fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';

import { createBiographyHero, createBiographySections } from './biography.fixtures';
import { BiographyEditor } from './BiographyEditor';
import { useUnsavedChanges } from '~/shared/hooks/use-unsaved-changes/useUnsavedChanges';
import { useStore } from '~/store';
import type { BiographyItem } from '~/types/store/pages/biography';

jest.mock('~/ds-components/collapsible-block/CollapsibleBlock', () => ({
  __esModule: true,
  default: ({ title, children }: { title: string; children: ReactNode }) => (
    <section aria-label={title}>
      <h2>{title}</h2>
      {children}
    </section>
  )
}));

jest.mock('./BiographyItemEditor', () => ({
  BiographyItemEditor: ({ item, onChange }: { item: BiographyItem; onChange: (next: BiographyItem) => void }) => (
    <button onClick={() => onChange(item)}>{`item ${item.id}`}</button>
  )
}));

jest.mock('./BiographyHeroEditor', () => ({
  BiographyHeroEditor: ({ onChange, hero }: { hero: object; onChange: (next: object) => void }) => (
    <button onClick={() => onChange({ ...hero, noteText: { uk: 'Нова', en: 'New' } })}>hero</button>
  )
}));

jest.mock('~/shared/hooks/use-unsaved-changes/useUnsavedChanges', () => ({ useUnsavedChanges: jest.fn() }));
jest.mock('~/shared/components/edit-block-skeleton/EditBlockSkeleton', () => ({
  EditBlockSkeleton: () => <div data-testid="edit-block-skeleton" />
}));

const loadPage = (biographyContent = createBiographySections(), heroSection: object | null = createBiographyHero()) =>
  useStore.setState({ blocks: { biography: { heroSection, biographyContent } as never }, blocksOrder: { biography: [] } });

describe('BiographyEditor', () => {
  beforeEach(() => {
    useStore.setState({
      blocks: {},
      blocksOrder: {},
      invalidFields: {},
      isChanged: false,
      locale: 'uk'
    });
  });

  it('shows a skeleton while the page is loading', () => {
    render(<BiographyEditor />);

    expect(screen.getByTestId('edit-block-skeleton')).toBeInTheDocument();
  });

  it('shows an empty state when there are no hero and year sections', () => {
    loadPage([], null);
    render(<BiographyEditor />);

    expect(screen.getByTestId('biography-editor-empty')).toBeInTheDocument();
  });

  it('shows the year sections and their blocks in the same order as on the site', () => {
    loadPage();
    render(<BiographyEditor />);

    expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual(['1900-1910', '1910']);
    expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual([
      'hero',
      'item chronology-1',
      'item excerpt-1',
      'item images-1',
      'item full-1'
    ]);
  });

  it('edits the year label and marks the page as unsaved', () => {
    loadPage();
    render(<BiographyEditor />);

    fireEvent.change(screen.getAllByRole('textbox')[1], { target: { value: '1911' } });

    expect(screen.getByRole('heading', { name: '1911' })).toBeInTheDocument();
    expect(useStore.getState().isChanged).toBe(true);
    expect(useUnsavedChanges).toHaveBeenLastCalledWith(true);
  });

  it.each(['item full-1', 'hero'])('saves %s changes to the store', (button) => {
    loadPage();
    render(<BiographyEditor />);

    fireEvent.click(screen.getByText(button));

    expect(useStore.getState().isChanged).toBe(true);
  });

  it('renders sections that were saved without ids', () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    loadPage(createBiographySections().map((section) => ({ ...section, id: '', items: section.items.map((item) => ({ ...item, id: '' })) })));
    render(<BiographyEditor />);

    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(2);
    expect(errorSpy).not.toHaveBeenCalledWith(expect.stringContaining('unique "key"'), expect.anything(), expect.anything());
    errorSpy.mockRestore();
  });

  it('blocks saving while the year label is empty', () => {
    loadPage();
    render(<BiographyEditor />);

    fireEvent.change(screen.getAllByRole('textbox')[0], { target: { value: ' ' } });

    expect(screen.getByText('Рік не може бути порожнім')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Секція без року' })).toBeInTheDocument();
    expect(useStore.getState().invalidFields).toEqual({ 'biography:content': true });

    fireEvent.change(screen.getAllByRole('textbox')[0], { target: { value: '1900' } });

    expect(useStore.getState().invalidFields).toEqual({});
  });
});
