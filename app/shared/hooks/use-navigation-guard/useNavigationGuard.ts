'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef } from 'react';

import { BACK_NAVIGATION } from '~/constants/navigation';
import { useStore } from '~/store';

export const useNavigationGuard = () => {
  const pathname = usePathname();
  const router = useRouter();

  const dirtyPaths = useStore((state) => state.dirtyPaths);
  const isSaving = useStore((state) => state.isSaving);
  const setPendingNavigation = useStore((state) => state.setPendingNavigation);
  const setDiscardModalOpen = useStore((state) => state.setDiscardModalOpen);
  const deferredNavigation = useRef<string | null>(null);

  const performNavigation = useCallback(
    (href: string) => {
      if (dirtyPaths[pathname]) {
        setPendingNavigation(href);
        setDiscardModalOpen(true);
        return;
      }

      if (href === BACK_NAVIGATION) {
        router.back();
      } else {
        router.push(href);
      }
    },
    [dirtyPaths, pathname, router, setDiscardModalOpen, setPendingNavigation]
  );

  useEffect(() => {
    if (isSaving || !deferredNavigation.current) return;

    const href = deferredNavigation.current;
    deferredNavigation.current = null;
    performNavigation(href);
  }, [isSaving, performNavigation]);

  const navigate = (href: string) => {
    if (isSaving) {
      deferredNavigation.current = href;
      return;
    }

    performNavigation(href);
  };

  const interceptLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (isSaving) {
      e.preventDefault();
      deferredNavigation.current = href;
      return;
    }

    if (dirtyPaths[pathname]) {
      e.preventDefault();

      setPendingNavigation(href);
      setDiscardModalOpen(true);
    }
  };

  const navigateBack = () => {
    if (isSaving) {
      deferredNavigation.current = BACK_NAVIGATION;
      return;
    }

    if (dirtyPaths[pathname]) {
      setPendingNavigation(BACK_NAVIGATION);
      setDiscardModalOpen(true);
      return;
    }

    router.back();
  };

  return {
    navigate,
    navigateBack,
    interceptLinkClick
  };
};
