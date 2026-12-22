import { render, screen } from '@testing-library/react';

import PartnersPage from './page';

jest.mock('./(components)/PartnersPageContent', () => ({
  __esModule: true,
  default: () => <div data-testid="partners-page-content" />
}));

describe('PartnersPage', () => {
  it('renders the partners page content', () => {
    render(<PartnersPage />);

    expect(screen.getByTestId('partners-page-content')).toBeInTheDocument();
  });
});
