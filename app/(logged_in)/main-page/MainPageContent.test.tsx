import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import React from 'react';

import { MainPagesContent } from './MainPageContent';
import { PageCategory } from '~/types/enums/common.enums';
import { useGetPagesQuery } from '~/types/graphql/generated/graphql';

jest.mock('~/types/graphql/generated/graphql', () => ({
  useGetPagesQuery: jest.fn()
}));

jest.mock('~/shared/components/page-header/PageHeader', () => ({
  PageHeader: jest.fn(({ title, activeTab, tabs }) => (
    <div data-testid="mock-page-header" data-active-tab={activeTab}>
      <h2>{title}</h2>
      <div data-testid="mock-tabs">{JSON.stringify(tabs)}</div>
    </div>
  ))
}));

jest.mock('~/shared/components/cards-grid/CardsGrid', () => ({
  __esModule: true,
  default: jest.fn(({ children, columns }) => (
    <div data-testid="mock-cards-grid" data-columns={JSON.stringify(columns)}>
      {children}
    </div>
  ))
}));

jest.mock('~/shared/components/page-card/PageCard', () => ({
  __esModule: true,
  default: jest.fn(({ coverImage, title, updatedAt, editHref, editSeoHref }) => (
    <div data-testid="mock-page-card" data-title={title}>
      <h3>{title}</h3>
      <span>{coverImage}</span>
      <span>{updatedAt}</span>
      <span>{editHref}</span>
      <span>{editSeoHref}</span>
    </div>
  ))
}));

const MOCK_BASE_PAGES = [
  { id: '1', slug: 'about-us', title: 'About Us', coverImage: 'img1.png', updatedAt: '2026-06-23' },
  { id: '2', slug: 'privacy-policy', title: 'Privacy Policy', coverImage: 'img2.png', updatedAt: '2026-06-23' },
  { id: '3', slug: 'research', title: 'Research', coverImage: 'img3.png', updatedAt: '2026-06-23' }
];

const PAGE_LOADING = {
  title: 'Завантаження сторінки',
  description: 'Зачекайте, поки завершиться запит.'
};

const PAGE_ERROR = {
  title: 'Помилка завантаження сторінки',
  description: 'Не вдалося завантажити секції.',
  retryLabel: 'Спробувати ще раз'
};

const mockRefetch = jest.fn();

describe('MainPagesContent Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return loading state if loading is true', () => {
    (useGetPagesQuery as jest.Mock).mockReturnValue({
      loading: true,
      data: undefined
    });

    render(<MainPagesContent activeTab="all" />);
    expect(screen.getByText(PAGE_LOADING.title)).toBeInTheDocument();
  });

  it('should return error state if data is not present (undefined)', () => {
    (useGetPagesQuery as jest.Mock).mockReturnValue({
      loading: false,
      data: undefined
    });

    render(<MainPagesContent activeTab="all" />);
    expect(screen.getByText(PAGE_ERROR.title)).toBeInTheDocument();
    expect(screen.getByText(PAGE_ERROR.retryLabel)).toBeInTheDocument();
  });

  it('shows loading state when retry is clicked', async () => {
    (useGetPagesQuery as jest.Mock).mockReturnValue({
      loading: false,
      data: undefined,
      refetch: mockRefetch
    });

    mockRefetch.mockImplementation(async () => {
      (useGetPagesQuery as jest.Mock).mockReturnValue({
        loading: true,
        data: undefined
      });
    });

    const { rerender } = render(<MainPagesContent activeTab="all" />);

    expect(screen.getByText(PAGE_ERROR.retryLabel)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: PAGE_ERROR.retryLabel }));

    await waitFor(() => {
      expect(mockRefetch).toHaveBeenCalledTimes(1);
    });

    rerender(<MainPagesContent activeTab="all" />);

    expect(screen.getByText(PAGE_LOADING.title)).toBeInTheDocument();
  });

  it('should display only pages with allowed slugs ("about-us", "privacy-policy", "research")', () => {
    const mockExtendedPages = [
      ...MOCK_BASE_PAGES,
      { id: '4', slug: 'unknown-page', title: 'Unknown Page', coverImage: 'img4.png', updatedAt: '2026-06-23' },
      { id: '5', slug: 'contact', title: 'Contact Us', coverImage: 'img5.png', updatedAt: '2026-06-23' }
    ];

    (useGetPagesQuery as jest.Mock).mockReturnValue({
      loading: false,
      data: { pages: mockExtendedPages }
    });

    render(<MainPagesContent activeTab="all" />);

    expect(screen.getAllByTestId('mock-page-card')).toHaveLength(3);
    expect(screen.getByText('About Us')).toBeInTheDocument();
    expect(screen.getByText('Privacy Policy')).toBeInTheDocument();
    expect(screen.getByText('Research')).toBeInTheDocument();

    expect(screen.queryByText('Unknown Page')).not.toBeInTheDocument();
    expect(screen.queryByText('Contact Us')).not.toBeInTheDocument();
  });

  it('should render the PageHeader, CardsGrid, and PageCard with correct props', () => {
    const mockPages = [
      { id: '1', slug: 'about-us', title: 'About Us', coverImage: 'img1.png', updatedAt: '2026-06-23' }
    ];

    (useGetPagesQuery as jest.Mock).mockReturnValue({
      loading: false,
      data: { pages: mockPages }
    });

    render(<MainPagesContent activeTab={PageCategory.Foundation} />);

    const header = screen.getByTestId('mock-page-header');
    expect(header).toBeInTheDocument();
    expect(screen.getByText('Основні сторінки')).toBeInTheDocument();
    expect(header).toHaveAttribute('data-active-tab', 'foundation');

    const tabsElement = screen.getByTestId('mock-tabs');
    expect(tabsElement).toBeInTheDocument();
    const tabsContent = JSON.parse(tabsElement.textContent);
    expect(tabsContent).toEqual([
      { value: 'all', label: 'Всі', href: '/main-page' },
      { value: 'foundation', label: 'Фундація', href: '/main-page/foundation' },
      { value: 'other', label: 'Інші', href: '/main-page/other' }
    ]);

    const grid = screen.getByTestId('mock-cards-grid');
    expect(grid).toBeInTheDocument();

    const card = screen.getByTestId('mock-page-card');
    expect(card).toBeInTheDocument();
    expect(card).toHaveAttribute('data-title', 'About Us');

    expect(screen.getByText('img1.png')).toBeInTheDocument();
    expect(screen.getByText('2026-06-23')).toBeInTheDocument();
  });

  it('should call useGetPagesQuery with correct variables', () => {
    (useGetPagesQuery as jest.Mock).mockReturnValue({
      loading: false,
      data: { pages: [] }
    });

    render(<MainPagesContent activeTab="all" />);
    expect(useGetPagesQuery).toHaveBeenLastCalledWith({
      variables: { category: undefined },
      notifyOnNetworkStatusChange: true
    });

    render(<MainPagesContent activeTab={PageCategory.Foundation} />);
    expect(useGetPagesQuery).toHaveBeenLastCalledWith({
      variables: { category: PageCategory.Foundation },
      notifyOnNetworkStatusChange: true
    });
  });

  it('should render PageCard with correct editHref for standard pages and custom route for research', () => {
    (useGetPagesQuery as jest.Mock).mockReturnValue({
      loading: false,
      data: { pages: MOCK_BASE_PAGES }
    });

    render(<MainPagesContent activeTab="all" />);

    expect(screen.getAllByTestId('mock-page-card')).toHaveLength(3);
    expect(screen.getByText('/about-us')).toBeInTheDocument();
    expect(screen.getByText('/privacy-policy')).toBeInTheDocument();
    expect(screen.getByText('/research-page')).toBeInTheDocument();
  });
  
  it('should display the Biography card with its editor and SEO links', () => {
    (useGetPagesQuery as jest.Mock).mockReturnValue({
      loading: false,
      data: {
        pages: [
          ...MOCK_BASE_PAGES,
          { id: '4', slug: 'biography', title: 'Біографія', coverImage: 'biography.png', updatedAt: '2026-11-17' }
        ]
      }
    });

    render(<MainPagesContent activeTab="all" />);

    expect(screen.getAllByTestId('mock-page-card')).toHaveLength(4);
    expect(screen.getByText('Біографія')).toBeInTheDocument();
    expect(screen.getByText('biography.png')).toBeInTheDocument();
    expect(screen.getByText('/biography-page')).toBeInTheDocument();
    expect(screen.getByText('/main-page/pages/biography/seo')).toBeInTheDocument();
  });

  it('should display the Home card with its editor link', () => {
    (useGetPagesQuery as jest.Mock).mockReturnValue({
      loading: false,
      data: {
        pages: [
          { id: '1', slug: 'home', title: 'Головна сторінка', coverImage: 'home.png', updatedAt: '2026-12-22' }
        ]
      }
    });

    render(<MainPagesContent activeTab="all" />);

    expect(screen.getByRole('heading', { name: 'Головна сторінка' })).toBeInTheDocument();
    expect(screen.getByText('/home-page')).toBeInTheDocument();
    expect(screen.getByText('/main-page/pages/home/seo')).toBeInTheDocument();
  });
});
