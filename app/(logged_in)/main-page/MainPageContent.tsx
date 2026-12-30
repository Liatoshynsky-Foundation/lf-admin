'use client';

import { Box } from '@mui/material';

import { styles } from './MainPageContent.styles';
import CardsGrid from '~/shared/components/cards-grid/CardsGrid';
import { EmptyState } from '~/shared/components/empty-state';
import PageCard from '~/shared/components/page-card/PageCard';
import { PageHeader, PageHeaderTab } from '~/shared/components/page-header/PageHeader';
import { PageCategory } from '~/types/enums/common.enums';
import type { PageCategories as PageCategoriesType } from '~/types/graphql/generated/graphql';
import { useGetPagesQuery } from '~/types/graphql/generated/graphql';

export type ValidTab = 'all' | Extract<PageCategoriesType, 'foundation' | 'other'>;

type MainPagesContentProps = Readonly<{
  activeTab: ValidTab;
}>;

const MAIN_PAGE_TABS: readonly PageHeaderTab[] = [
  { value: 'all', label: 'Всі', href: '/main-page' },
  { value: PageCategory.Foundation, label: 'Фундація', href: '/main-page/foundation' },
  { value: PageCategory.Other, label: 'Інші', href: '/main-page/other' }
];

const ALLOWED_SLUGS = new Set([
  'about-us',
  'privacy-policy',
  'artistry',
  'war-in-ukraine',
  'archive',
  'research',
  'news',
  'biography',
  'home'
]);

const PAGE_EDIT_ROUTES: Record<string, string> = {
  archive: '/archive-page',
  research: '/research-page',
  news: '/publications-page',
  biography: '/biography-page',
  home: '/home-page'
};

const PAGE_LOADING = {
  title: 'Завантаження сторінки',
  description: 'Зачекайте, поки завершиться запит.'
};

const PAGE_ERROR = {
  title: 'Помилка завантаження сторінки',
  description: 'Не вдалося завантажити секції.',
  retryLabel: 'Спробувати ще раз'
};

export function MainPagesContent({ activeTab }: MainPagesContentProps) {
  const { data, loading, refetch } = useGetPagesQuery({
    variables: { category: activeTab === 'all' ? undefined : activeTab },
    notifyOnNetworkStatusChange: true
  });

  if (loading) {
    return <EmptyState title={PAGE_LOADING.title} description={PAGE_LOADING.description} />;
  }

  const handleRetry = async () => {
    await refetch();
  };

  const retryAction = {
    label: PAGE_ERROR.retryLabel,
    onClick: handleRetry
  };

  if (!data) {
    return <EmptyState title={PAGE_ERROR.title} description={PAGE_ERROR.description} action={retryAction} />;
  }

  const visiblePages = data.pages.filter((item) => ALLOWED_SLUGS.has(item.slug));

  return (
    <Box sx={styles.mainPageContentWrapper}>
      <PageHeader title="Основні сторінки" activeTab={activeTab} tabs={MAIN_PAGE_TABS} />
      <CardsGrid columns={{ smCols: 1, mdCols: 2, xlCols: 3 }}>
        {visiblePages.map((item) => (
          <PageCard
            key={item.id}
            coverImage={item.coverImage}
            title={item.title}
            updatedAt={item.updatedAt}
            editHref={PAGE_EDIT_ROUTES[item.slug] ?? `/${item.slug}`}
            editSeoHref={`/main-page/pages/${item.slug}/seo`}
          />
        ))}
      </CardsGrid>
    </Box>
  );
}
