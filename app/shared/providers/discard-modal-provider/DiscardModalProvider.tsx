'use client';
import { usePathname, useRouter } from 'next/navigation';
import { ReactNode, useEffect, useState } from 'react';

import { BACK_NAVIGATION } from '~/constants/navigation';
import DiscardChangesModal from '~/shared/components/design-system/discard-changes-modal/DiscardChangesModal';
import { useStore } from '~/store';

const FAQ_DIALOG_TEXTS = {
  title: 'Незбережені зміни',
  description: 'У вас є незбережені зміни. Якщо ви залишите сторінку, ці зміни буде втрачено.',
  cancelButtonText: 'Продовжити редагування',
  confirmButtonText: 'Вийти без збереження'
};

export default function DiscardModalProvider({ children }: { readonly children: ReactNode }) {
  const router = useRouter();

  const isFaqPage = usePathname() === '/faq';

  const [open, setOpen] = useState(false);

  const pendingNavigation = useStore((state) => state.pendingNavigation);
  const isDiscardModalOpen = useStore((state) => state.isDiscardModalOpen);
  const setPendingNavigation = useStore((state) => state.setPendingNavigation);
  const setDiscardModalOpen = useStore((state) => state.setDiscardModalOpen);

  const handleCancel = () => {
    setPendingNavigation(null);
    setDiscardModalOpen(false);

    setOpen(false);
  };
  const handleConfirm = () => {
    if (!pendingNavigation) {
      setOpen(false);
      return;
    }

    if (pendingNavigation === BACK_NAVIGATION) {
      router.back();
    } else {
      router.push(pendingNavigation);
    }

    setPendingNavigation(null);
    setDiscardModalOpen(false);
    setOpen(false);
  };

  useEffect(() => {
    if (isDiscardModalOpen) {
      setOpen(true);
    }
  }, [isDiscardModalOpen]);

  return (
    <>
      <DiscardChangesModal
        open={open}
        handleClose={handleCancel}
        handleSubmit={handleConfirm}
        {...(isFaqPage ? FAQ_DIALOG_TEXTS : {})}
      />
      {children}
    </>
  );
}
