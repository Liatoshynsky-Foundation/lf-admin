import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';

import HomePageContent from './page';

jest.mock('~/shared/components/editable-page-layout/EditablePageLayout', () => ({
  EditablePageLayout: ({ pageSlug, headerTitle, children }: { pageSlug: string; headerTitle: string; children: ReactNode }) => (
    <main data-page-slug={pageSlug}>
      <h1>{headerTitle}</h1>
      {children}
    </main>
  )
}));

jest.mock('./(components)/HomePageEditor', () => ({ HomePageEditor: () => <p>editor</p> }));

describe('HomePageContent', () => {
  it('opens the editor of the Home page', () => {
    render(<HomePageContent />);

    expect(screen.getByRole('main')).toHaveAttribute('data-page-slug', 'home');
    expect(screen.getByRole('heading', { name: 'Головна сторінка' })).toBeInTheDocument();
    expect(screen.getByText('editor')).toBeInTheDocument();
  });
});
