'use client';

import { Box } from '@mui/material';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ChangeEvent, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';

import { useArchiveFiltering } from '../(hooks)/useArchiveFiltering';
import { useFundPublishWarning } from '../(hooks)/useFundPublishWarning';
import { type ArchiveCase, FundsTable } from './archive-funds-table/ArchiveFundsTable';
import { ArchiveCreateAction } from './ArchiveCreateAction';
import { styles } from './ArchivePageContent.styles';
import { PublishEmptyFundDialog } from './publish-empty-fund-dialog/PublishEmptyFundDialog';
import {
  ARCHIVE_EMPTY_STATE_NO_RESULTS_DESCRIPTION,
  ARCHIVE_EMPTY_STATE_NO_RESULTS_TITLE,
  ARCHIVE_ERROR_STATE_DESCRIPTION,
  ARCHIVE_ERROR_STATE_RETRY_LABEL,
  ARCHIVE_ERROR_STATE_TITLE,
  ARCHIVE_ITEMS_PER_PAGE,
  ARCHIVE_LOADING_STATE_DESCRIPTION,
  ARCHIVE_LOADING_STATE_TITLE,
  ARCHIVE_PAGE_TITLE,
  ARCHIVE_TABS,
  type ArchiveTabValue
} from '~/constants/archive';
import {
  CASES_EMPTY_STATE_DESCRIPTION,
  CASES_EMPTY_STATE_NO_RESULTS_DESCRIPTION,
  CASES_EMPTY_STATE_NO_RESULTS_TITLE,
  CASES_EMPTY_STATE_TITLE,
  CASES_ERROR_STATE_DESCRIPTION,
  CASES_ERROR_STATE_TITLE,
  CASES_LOADING_STATE_DESCRIPTION,
  CASES_LOADING_STATE_TITLE
} from '~/constants/case';
import { FundErrors } from '~/constants/errors';
import {
  type Fund,
  FUND_PUBLISH_SUCCESS_MESSAGE,
  FUNDS_EMPTY_STATE_DESCRIPTION,
  FUNDS_EMPTY_STATE_NO_RESULTS_DESCRIPTION,
  FUNDS_EMPTY_STATE_NO_RESULTS_TITLE,
  FUNDS_EMPTY_STATE_TITLE,
  FUNDS_ERROR_STATE_DESCRIPTION,
  FUNDS_ERROR_STATE_TITLE,
  FUNDS_LOADING_STATE_DESCRIPTION,
  FUNDS_LOADING_STATE_TITLE
} from '~/constants/fund';
import { EmptyState } from '~/shared/components/empty-state';
import { PageHeader } from '~/shared/components/page-header/PageHeader';
import { Pagination } from '~/shared/components/pagination/Pagination';
import { SearchStatusToolbar } from '~/shared/components/search-status-toolbar/SearchStatusToolbar';
import { useAllCases } from '~/shared/hooks/use-cases/useCases';
import { useAllFunds, usePaginatedFunds, useUpdateFund } from '~/shared/hooks/use-funds/useFunds';
import { BaseContentStatuses } from '~/types/enums/common.enums';
import { CaseStatus, FundStatus, SortOrder } from '~/types/graphql/generated/graphql';

interface ArchivePageContentProps {
  activeTab: ArchiveTabValue;
}

interface PaginationParams {
  page: number;
  showFunds: boolean;
  showCases: boolean;
  isAllTab: boolean;
  totalPages: number;
  knownFundPageCount: number;
  knownFundTotal: number;
  sortedCasesLength: number;
  orphanCasesLength: number;
}

interface PaginationData {
  fundPageCount: number;
  totalArchivePages: number;
  isCasePage: boolean;
  caseStart: number;
  orphanCaseStart: number;
  caseLimit: number;
  isCaseVisible: boolean;
}

interface VisibleCasesParams {
  paginationData: PaginationData;
  sortedCases: ArchiveCase[];
  orphanCases: ArchiveCase[];
  groupedCases: ArchiveCase[];
  visibleOrphanCases: ArchiveCase[];
  isAllTab: boolean;
}

interface VisibleOrphanCaseLimitParams {
  isCasePage: boolean;
  page: number;
  fundPageCount: number;
  caseLimit: number;
  visibleFundCount: number;
}

interface FundPageCountParams {
  showFunds: boolean;
  knownFundTotal: number;
  totalPages: number;
  knownFundPageCount: number;
}

interface OrphanCaseStartParams {
  isGroupedAllTab: boolean;
  page: number;
  fundPageCount: number;
  lastFundPageCapacity: number;
  caseStart: number;
}

const getFundPageCount = ({
  showFunds,
  knownFundTotal,
  totalPages,
  knownFundPageCount
}: FundPageCountParams): number => {
  if (!showFunds) {
    return 0;
  }

  if (knownFundTotal > 0) {
    return Math.ceil(knownFundTotal / ARCHIVE_ITEMS_PER_PAGE);
  }

  return totalPages || knownFundPageCount;
};

const getOrphanCaseStart = ({
  isGroupedAllTab,
  page,
  fundPageCount,
  lastFundPageCapacity,
  caseStart
}: OrphanCaseStartParams): number => {
  if (!isGroupedAllTab) {
    return caseStart;
  }

  if (page === fundPageCount) {
    return 0;
  }

  return lastFundPageCapacity + (page - fundPageCount - 1) * ARCHIVE_ITEMS_PER_PAGE;
};

const getVisibleOrphanCaseLimit = ({
  isCasePage,
  page,
  fundPageCount,
  caseLimit,
  visibleFundCount
}: VisibleOrphanCaseLimitParams): number => {
  if (isCasePage || page !== fundPageCount) {
    return caseLimit;
  }

  return Math.max(0, ARCHIVE_ITEMS_PER_PAGE - visibleFundCount);
};

const getPageCount = (showItems: boolean, itemCount: number): number => {
  if (!showItems) {
    return 0;
  }

  return Math.ceil(itemCount / ARCHIVE_ITEMS_PER_PAGE);
};

const getPaginationData = ({
  page,
  showFunds,
  showCases,
  isAllTab,
  totalPages,
  knownFundPageCount,
  knownFundTotal,
  sortedCasesLength,
  orphanCasesLength
}: PaginationParams): PaginationData => {
  const fundPageCount = getFundPageCount({ showFunds, knownFundTotal, totalPages, knownFundPageCount });

  const remainder = knownFundTotal % ARCHIVE_ITEMS_PER_PAGE;
  const fallbackItemCount = remainder || ARCHIVE_ITEMS_PER_PAGE;
  const lastFundItemCount = fundPageCount > 0 && knownFundTotal > 0 ? fallbackItemCount : 0;

  const firstCasePageCapacity =
    fundPageCount > 0 ? Math.max(0, ARCHIVE_ITEMS_PER_PAGE - lastFundItemCount) : ARCHIVE_ITEMS_PER_PAGE;

  const remainingCasesAfterFunds = Math.max(0, sortedCasesLength - firstCasePageCapacity);
  const isAllTabWithFunds = Boolean(isAllTab && fundPageCount > 0);
  const isGroupedAllTab = isAllTabWithFunds && showFunds;
  const casesToPaginate = isAllTabWithFunds ? remainingCasesAfterFunds : sortedCasesLength;
  const casePageCount = getPageCount(showCases, casesToPaginate);
  const lastFundPageCapacity = firstCasePageCapacity;
  const orphanCasesAfterLastFundPage = Math.max(0, orphanCasesLength - lastFundPageCapacity);
  const orphanCasePagesAfterLastFundPage = getPageCount(showCases, orphanCasesAfterLastFundPage);

  const combinedPageCount = fundPageCount > 0 ? fundPageCount + orphanCasePagesAfterLastFundPage : casePageCount;
  const totalArchivePages = isAllTab ? combinedPageCount : casePageCount || fundPageCount;

  const isMissingFunds = Boolean(!showFunds || page > fundPageCount);
  const isCasePage = Boolean(showCases && isMissingFunds);
  const isBoundaryPage = Boolean(isAllTab && !isGroupedAllTab && page === fundPageCount);

  const allTabCaseStartOffset = isBoundaryPage
    ? 0
    : firstCasePageCapacity + (page - fundPageCount - 1) * ARCHIVE_ITEMS_PER_PAGE;
  const caseStart = isAllTabWithFunds ? allTabCaseStartOffset : (page - 1) * ARCHIVE_ITEMS_PER_PAGE;
  const orphanCaseStart = getOrphanCaseStart({
    isGroupedAllTab,
    page,
    fundPageCount,
    lastFundPageCapacity,
    caseStart
  });

  const caseLimit = isBoundaryPage ? firstCasePageCapacity : ARCHIVE_ITEMS_PER_PAGE;
  const isCaseVisible = Boolean(showCases && (isGroupedAllTab || isCasePage || isBoundaryPage));

  return {
    fundPageCount,
    totalArchivePages,
    isCasePage,
    caseStart,
    orphanCaseStart,
    caseLimit,
    isCaseVisible
  };
};

const getVisibleCases = ({
  paginationData,
  sortedCases,
  orphanCases,
  groupedCases,
  visibleOrphanCases,
  isAllTab
}: VisibleCasesParams): ArchiveCase[] => {
  if (!paginationData.isCaseVisible) {
    return [];
  }

  if (paginationData.isCasePage) {
    const cases = isAllTab ? orphanCases : sortedCases;
    const start = isAllTab ? paginationData.orphanCaseStart : paginationData.caseStart;
    return cases.slice(start, start + paginationData.caseLimit);
  }

  if (!isAllTab) {
    return sortedCases.slice(paginationData.caseStart, paginationData.caseStart + paginationData.caseLimit);
  }

  return [...groupedCases, ...visibleOrphanCases];
};

export const ArchivePageContent = ({ activeTab }: ArchivePageContentProps) => {
  const searchParams = useSearchParams();
  const { searchProps, statusFilterProps, appliedSearch } = useArchiveFiltering(searchParams.get('search') ?? '');
  const [page, setPage] = useState(1);
  const [knownFundPageCount, setKnownFundPageCount] = useState(0);
  const [knownFundTotal, setKnownFundTotal] = useState(0);
  const [knownCasesLength, setKnownCasesLength] = useState(0);
  const [publishCandidate, setPublishCandidate] = useState<Fund | null>(null);
  const [caseToEdit, setCaseToEdit] = useState<ArchiveCase>();
  const [statusOverrides, setStatusOverrides] = useState<Record<string, { status: BaseContentStatuses; updatedAt: string }>>({});
  const [updateFund] = useUpdateFund();
  const checkFundPublishWarning = useFundPublishWarning();
  const router = useRouter();
  const pathname = usePathname();
  const sharedCaseId = searchParams.get('caseId');
  const archiveTabs = ARCHIVE_TABS.map((tab) => {
    const params = new URLSearchParams();
    if (searchProps.search) {
      params.set('search', searchProps.search);
    }

    const query = params.toString();
    return { ...tab, href: query ? `${tab.href}?${query}` : tab.href };
  });

  const filterValues = statusFilterProps.value;
  const isAllStatus = filterValues.length === 0;
  const showFunds = activeTab === 'all' || activeTab === 'funds';
  const showCases = activeTab === 'all' || activeTab === 'cases';
  const isAllTab = activeTab === 'all';

  const search = appliedSearch?.trim() || undefined;
  const fundStatuses = isAllStatus ? undefined : (filterValues as FundStatus[]);

  const caseStatuses = isAllStatus
    ? undefined
    : filterValues.flatMap((status) => {
      if (status === FundStatus.Published) {
        return [CaseStatus.Published];
      }

      if (status === FundStatus.Hidden) {
        return [CaseStatus.Draft];
      }

      return [];
    });

  const fundRequestPage = knownFundPageCount > 0 ? Math.min(page, knownFundPageCount) : page;
  const {
    funds,
    total,
    totalPages,
    loading: fundsLoading,
    error: fundsError,
    refetch
  } = usePaginatedFunds(
    fundRequestPage,
    ARCHIVE_ITEMS_PER_PAGE,
    {
      search,
      statuses: fundStatuses,
      sort: [{ field: 'fundNumber', order: SortOrder.Asc }]
    },
    { skip: !showFunds }
  );
  const {
    funds: allFunds,
    loading: allFundsLoading,
    error: allFundsError,
    refetch: refetchAllFunds
  } = useAllFunds(undefined, {
    skip: !isAllTab
  });

  const {
    cases,
    loading: casesLoading,
    error: casesError,
    refetch: refetchCases
  } = useAllCases(
    {
      search,
      statuses: caseStatuses
    },
    { skip: !showCases }
  );

  useEffect(() => {
    setPage(1);
    setKnownFundPageCount(0);
    setKnownFundTotal(0);
    setKnownCasesLength(0);
  }, [appliedSearch, filterValues]);

  useEffect(() => {
    setKnownFundPageCount(totalPages);
    setKnownFundTotal(total);
  }, [total, totalPages]);

  useEffect(() => {
    if (!casesLoading && cases.length > 0) {
      setKnownCasesLength((prev) => Math.max(prev, cases.length));
    }
  }, [cases.length, casesLoading]);

  const handlePageChange = (_: ChangeEvent<unknown>, value: number) => {
    setPage(value);
  };

  const fundsWithOverrides = useMemo(
    () =>
      funds.map((fund) => {
        const override = statusOverrides[fund.id];
        return override ? { ...fund, status: override.status, updatedAt: override.updatedAt } : fund;
      }),
    [funds, statusOverrides]
  );

  const sortedFunds = [...fundsWithOverrides].sort((a, b) => Number(a.fundNumber) - Number(b.fundNumber));
  const sortedCases = [...cases].sort((a, b) => Number(a.caseNumber) - Number(b.caseNumber));

  useEffect(() => {
    if (!sharedCaseId || casesLoading) {
      return;
    }

    const sharedCase = cases.find((item) => item.id === sharedCaseId);
    if (sharedCase && caseToEdit?.id !== sharedCase.id) {
      setCaseToEdit(sharedCase);
    } else if (!sharedCase) {
      toast.error('Справу не знайдено');
    }

    const nextParams = new URLSearchParams(searchParams.toString());
    nextParams.delete('caseId');
    const query = nextParams.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [caseToEdit?.id, cases, casesLoading, pathname, router, searchParams, sharedCaseId]);
  const shouldUseAllFundsForGrouping = isAllTab && !appliedSearch && isAllStatus;
  const fundIdsForCaseGrouping = new Set(
    (shouldUseAllFundsForGrouping ? allFunds : sortedFunds).map((fund) => fund.id)
  );
  const orphanCases = sortedCases.filter((caseItem) => !fundIdsForCaseGrouping.has(caseItem.fundId));
  const effectiveCasesLength = Math.max(sortedCases.length, casesLoading ? knownCasesLength : 0);

  const paginationData = getPaginationData({
    page,
    showFunds,
    showCases,
    isAllTab,
    totalPages,
    knownFundPageCount,
    knownFundTotal,
    sortedCasesLength: effectiveCasesLength,
    orphanCasesLength: orphanCases.length
  });

  const visibleFunds = paginationData.isCasePage ? [] : sortedFunds;
  const visibleFundIds = new Set(visibleFunds.map((fund) => fund.id));
  const groupedCases = sortedCases.filter((caseItem) => visibleFundIds.has(caseItem.fundId));
  const visibleOrphanCases = orphanCases.slice(
    paginationData.orphanCaseStart,
    paginationData.orphanCaseStart +
      getVisibleOrphanCaseLimit({
        isCasePage: paginationData.isCasePage,
        page,
        fundPageCount: paginationData.fundPageCount,
        caseLimit: paginationData.caseLimit,
        visibleFundCount: visibleFunds.length
      })
  );
  const visibleCases = getVisibleCases({
    paginationData,
    sortedCases,
    orphanCases,
    groupedCases,
    visibleOrphanCases,
    isAllTab
  });
  const totalArchivePages = paginationData.totalArchivePages;

  useEffect(() => {
    if (fundsLoading || casesLoading || allFundsLoading) {
      return;
    }

    if (totalArchivePages > 0 && page > totalArchivePages) {
      setPage(totalArchivePages);
    }
  }, [page, totalArchivePages, fundsLoading, casesLoading, allFundsLoading]);

  const hasActiveSearch = Boolean(appliedSearch);
  const hasActiveStatusFilter = !isAllStatus;
  const hasActiveCriteria = hasActiveSearch || hasActiveStatusFilter;
  const hasFunds = visibleFunds.length > 0;
  const hasCases = visibleCases.length > 0;
  const isAllTabLoading = isAllTab && (fundsLoading || casesLoading || allFundsLoading);
  const isAllTabError = isAllTab && Boolean(fundsError || casesError || allFundsError);

  const publishFund = async (fund: Fund) => {
    try {
      const result = await updateFund({
        id: fund.id,
        input: { status: FundStatus.Published }
      });
      const updatedAt = result?.data?.updateFund?.updatedAt ?? new Date().toISOString();

      setStatusOverrides((prev) => ({
        ...prev,
        [fund.id]: { status: BaseContentStatuses.Published, updatedAt }
      }));
      toast.success(FUND_PUBLISH_SUCCESS_MESSAGE);
    } catch {
      toast.error(FundErrors.FAILED_TO_PUBLISH);
    }
  };

  const handlePublishRequest = async (fund: Fund) => {
    if (fund.status !== BaseContentStatuses.Hidden) {
      return;
    }

    const warningResult = await checkFundPublishWarning({
      fundId: fund.id,
      casesCount: fund.cases
    });

    if (warningResult === 'error') {
      toast.error(FundErrors.FAILED_TO_PUBLISH);
      return;
    }

    if (warningResult === 'show-warning') {
      setPublishCandidate(fund);
      return;
    }

    await publishFund(fund);
  };

  const handleUnpublishRequest = async (fund: Fund) => {
    if (fund.status !== BaseContentStatuses.Published) {
      return;
    }

    try {
      const result = await updateFund({
        id: fund.id,
        input: { status: FundStatus.Hidden }
      });
      const updatedAt = result?.data?.updateFund?.updatedAt ?? new Date().toISOString();

      setStatusOverrides((prev) => ({
        ...prev,
        [fund.id]: { status: BaseContentStatuses.Hidden, updatedAt }
      }));
      toast.success('Фонд успішно сховано');
    } catch {
      toast.error('Не вдалося сховати фонд');
    }
  };

  const handleConfirmEmptyFundPublish = async () => {
    if (!publishCandidate) {
      return;
    }

    await publishFund(publishCandidate);
    setPublishCandidate(null);
  };

  const fundsNoResultsTitle = isAllTab ? ARCHIVE_EMPTY_STATE_NO_RESULTS_TITLE : FUNDS_EMPTY_STATE_NO_RESULTS_TITLE;
  const fundsNoResultsDescription = isAllTab
    ? ARCHIVE_EMPTY_STATE_NO_RESULTS_DESCRIPTION
    : FUNDS_EMPTY_STATE_NO_RESULTS_DESCRIPTION;

  const handleRetry = async () => {
    if (activeTab === 'funds') {
      await refetch();
      return;
    }

    if (activeTab === 'cases') {
      await refetchCases();
      return;
    }

    await Promise.all([
      ...(fundsError ? [refetch()] : []),
      ...(casesError ? [refetchCases()] : []),
      ...(allFundsError ? [refetchAllFunds()] : [])
    ]);
  };

  const retryAction = {
    label: ARCHIVE_ERROR_STATE_RETRY_LABEL,
    onClick: handleRetry
  };

  const renderFundsSection = () => {
    if (fundsLoading) {
      return <EmptyState title={FUNDS_LOADING_STATE_TITLE} description={FUNDS_LOADING_STATE_DESCRIPTION} />;
    }

    if (fundsError) {
      return <EmptyState title={FUNDS_ERROR_STATE_TITLE} description={FUNDS_ERROR_STATE_DESCRIPTION} action={retryAction} />;
    }

    if (hasFunds || hasCases) {
      return (
        <FundsTable
          funds={visibleFunds}
          cases={visibleCases}
          hasActiveSearch={hasActiveSearch}
          hasActiveStatusFilter={hasActiveStatusFilter}
          onDeleted={refetch}
          onCaseChanged={refetchCases}
          onPublish={handlePublishRequest}
          onUnpublish={handleUnpublishRequest}
          groupCasesByFund={isAllTab}
          caseToEdit={caseToEdit}
        />
      );
    }

    if (isAllTab && hasCases) {
      return null;
    }

    if (hasActiveCriteria) {
      return <EmptyState title={fundsNoResultsTitle} description={fundsNoResultsDescription} />;
    }

    return <EmptyState title={FUNDS_EMPTY_STATE_TITLE} description={FUNDS_EMPTY_STATE_DESCRIPTION} />;
  };

  const renderCasesSection = () => {
    if (casesLoading) {
      return <EmptyState title={CASES_LOADING_STATE_TITLE} description={CASES_LOADING_STATE_DESCRIPTION} />;
    }

    if (casesError) {
      return <EmptyState title={CASES_ERROR_STATE_TITLE} description={CASES_ERROR_STATE_DESCRIPTION} action={retryAction} />;
    }

    if (hasCases) return null;

    if (isAllTab) {
      return null;
    }

    if (hasActiveCriteria) {
      return (
        <EmptyState title={CASES_EMPTY_STATE_NO_RESULTS_TITLE} description={CASES_EMPTY_STATE_NO_RESULTS_DESCRIPTION} />
      );
    }

    return <EmptyState title={CASES_EMPTY_STATE_TITLE} description={CASES_EMPTY_STATE_DESCRIPTION} />;
  };

  const renderSections = () => {
    if (isAllTabLoading) {
      return <EmptyState title={ARCHIVE_LOADING_STATE_TITLE} description={ARCHIVE_LOADING_STATE_DESCRIPTION} />;
    }

    if (isAllTabError) {
      return <EmptyState title={ARCHIVE_ERROR_STATE_TITLE} description={ARCHIVE_ERROR_STATE_DESCRIPTION} action={retryAction} />;
    }

    if (!isAllTab && (casesLoading || casesError)) {
      return renderCasesSection();
    }

    if (hasFunds || hasCases) {
      return renderFundsSection();
    }

    return activeTab === 'cases' ? renderCasesSection() : renderFundsSection();
  };

  return (
    <Box sx={styles.pageContainer}>
      <PageHeader
        title={ARCHIVE_PAGE_TITLE}
        activeTab={activeTab}
        tabs={archiveTabs}
        action={<ArchiveCreateAction />}
      />
      <SearchStatusToolbar
        dataTestId="archive-control-panel"
        searchProps={searchProps}
        statusFilterProps={statusFilterProps}
      />

      <Box sx={styles.sections}>{renderSections()}</Box>

      {totalArchivePages > 1 && (
        <Pagination totalPages={totalArchivePages} currentPage={page} onPageChange={handlePageChange} />
      )}

      <PublishEmptyFundDialog
        open={Boolean(publishCandidate)}
        onCancel={() => setPublishCandidate(null)}
        onConfirm={handleConfirmEmptyFundPublish}
      />
    </Box>
  );
};
