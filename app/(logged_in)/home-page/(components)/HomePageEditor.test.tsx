import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';

import { createHomeBlocks } from './homePage.fixtures';
import { HomePageEditor } from './HomePageEditor';
import { createDocNode } from '~/__mocks__/utils';
import { useUnsavedChanges } from '~/shared/hooks/use-unsaved-changes/useUnsavedChanges';
import { useStore } from '~/store';

jest.mock('~/shared/components/design-system/text-field/TextField');
jest.mock('~/shared/hooks/use-unsaved-changes/useUnsavedChanges', () => ({ useUnsavedChanges: jest.fn() }));

jest.mock('~/shared/components/edit-block-skeleton/EditBlockSkeleton', () => ({
  EditBlockSkeleton: () => <p>loading</p>
}));

jest.mock('~/ds-components/collapsible-block/CollapsibleBlock', () => ({
  __esModule: true,
  default: ({ title, children }: { title: string; children: ReactNode }) => (
    <section aria-label={title}>
      <h2>{title}</h2>
      {children}
    </section>
  )
}));

jest.mock('~/ds-components/photo-block/PhotoBlock', () => ({
  ImagePreviewBlock: ({
    title,
    imageUrl,
    onChangeImage
  }: {
    title: string;
    imageUrl: string;
    onChangeImage: (url: string) => void;
  }) => (
    <>
      <span>{imageUrl}</span>
      <button onClick={() => onChangeImage('/new.png')}>{`Replace ${title}`}</button>
      <button onClick={() => onChangeImage('')}>{`Remove ${title}`}</button>
    </>
  )
}));

const TEXT_ERROR = 'Заповніть текст українською та англійською мовами';

const getSection = (name: string) => within(screen.getByRole('region', { name }));
const getBlocks = () => useStore.getState().blocks.home;

const renderEditor = () => {
  useStore.getState().setPageData('home', { ...createHomeBlocks() }, [], true);
  render(<HomePageEditor />);
  return userEvent.setup();
};

describe('HomePageEditor', () => {
  beforeEach(() => {
    useStore.setState({
      blocks: {},
      originalBlocks: {},
      initializedPages: {},
      invalidFields: {},
      isChanged: false,
      locale: 'uk'
    });
  });

  it('shows a skeleton while the page is loading', () => {
    render(<HomePageEditor />);

    expect(screen.getByText('loading')).toBeInTheDocument();
  });

  it('shows 8 sections in the same order as on the site', () => {
    renderEditor();

    expect(screen.getAllByRole('heading', { level: 2 }).map(({ textContent }) => textContent)).toEqual([
      'Початок сторінки',
      'Хто він, Борис Лятошинський?',
      'Карусель фотографій',
      'Музика Лятошинського',
      'Події та заходи',
      'Новини Фундації',
      'Архів Лятошинського',
      'Наші партнери'
    ]);
  });

  it('does not allow editing titles or adding and deleting sections and photos', () => {
    renderEditor();

    expect(screen.queryByRole('button', { name: /Заголовок|Додати|Видалити/ })).not.toBeInTheDocument();
    expect(getSection('Музика Лятошинського').getAllByRole('button', { name: /^Change/ })).toHaveLength(1);
  });

  it.each([
    ['Початок сторінки', 'Текст цитати', 'HomeIntro', 'quoteText'],
    ['Початок сторінки', 'Підпис до цитати', 'HomeIntro', 'quoteSource'],
    ['Початок сторінки', 'Вітальний текст', 'HomeIntro', 'text'],
    ['Хто він, Борис Лятошинський?', 'Короткий текст біля заголовка', 'HomeBiography', 'shortText'],
    ['Наші партнери', 'Основний текст', 'HomePartners', 'text']
  ] as const)('%s: edits «%s» only for the current language', async (section, field, blockId, name) => {
    const user = renderEditor();

    await user.click(getSection(section).getByRole('button', { name: `Change ${field}` }));

    const original = createHomeBlocks()[blockId] as unknown as Record<string, { en: unknown }>;
    expect(getBlocks()[blockId]).toMatchObject({
      [name]: { uk: createDocNode(`Updated ${field}`), en: original[name].en }
    });
    expect(useUnsavedChanges).toHaveBeenLastCalledWith(true);
  });

  it('edits the English version', async () => {
    useStore.setState({ locale: 'en' });
    const user = renderEditor();

    await user.click(getSection('Події та заходи').getByRole('button', { name: 'Change Основний текст' }));

    expect(getBlocks().HomeEvents?.text).toEqual({
      uk: createDocNode('Події'),
      en: createDocNode('Updated Основний текст')
    });
  });

  it('replaces the welcome photo', async () => {
    const user = renderEditor();

    await user.click(screen.getByRole('button', { name: 'Replace Фото біля вітального тексту' }));

    expect(getBlocks().HomeIntro?.image).toEqual({ ...createHomeBlocks().HomeIntro.image, src: '/new.png' });
  });

  it('replaces a carousel photo in the same place', async () => {
    const user = renderEditor();
    const [first, second] = createHomeBlocks().HomeGallery.photos;

    await user.click(screen.getByRole('button', { name: 'Replace Фото 2' }));

    expect(getBlocks().HomeGallery?.photos).toEqual([first, { ...second, src: '/new.png' }]);
  });

  it('edits a carousel photo caption', async () => {
    const user = renderEditor();

    await user.click(screen.getByRole('button', { name: 'Change Підпис до зображення (Фото 1)' }));

    expect(getBlocks().HomeGallery?.photos[0].caption.uk).toEqual(
      createDocNode('Updated Підпис до зображення (Фото 1)')
    );
  });

  it('blocks saving while a required text is empty', async () => {
    const user = renderEditor();
    const section = getSection('Новини Фундації');

    await user.click(section.getByRole('button', { name: 'Clear Основний текст' }));

    expect(section.getByText(TEXT_ERROR)).toBeInTheDocument();
    expect(useStore.getState().invalidFields).toEqual({ 'home:content': true });

    await user.click(section.getByRole('button', { name: 'Change Основний текст' }));

    expect(section.queryByText(TEXT_ERROR)).not.toBeInTheDocument();
    expect(useStore.getState().invalidFields).toEqual({});
  });

  it('blocks saving while a photo is missing', async () => {
    const user = renderEditor();

    await user.click(screen.getByRole('button', { name: 'Remove Фото 1' }));

    expect(screen.getByText('Додайте зображення')).toBeInTheDocument();
    expect(useStore.getState().invalidFields).toEqual({ 'home:content': true });
  });

  it('allows an empty quote caption', async () => {
    const user = renderEditor();

    await user.click(getSection('Архів Лятошинського').getByRole('button', { name: 'Clear Підпис до цитати' }));

    expect(useStore.getState().invalidFields).toEqual({});
  });

  it('restores the content and allows saving after the changes are discarded', async () => {
    const user = renderEditor();

    await user.click(getSection('Музика Лятошинського').getByRole('button', { name: 'Clear Основний текст' }));
    act(() => useStore.getState().discardChanges('home'));

    expect(getBlocks()).toEqual(createHomeBlocks());
    expect(useStore.getState().invalidFields).toEqual({});
  });
});
