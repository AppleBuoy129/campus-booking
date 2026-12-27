import { fireEvent, render, screen } from '@testing-library/react';
import { LoanForm } from '@/components/LoanForm';

test('loan form shows a validation message for empty input', () => {
  const onSubmit = jest.fn();
  render(<LoanForm resources={[]} onSubmit={onSubmit} />);

  fireEvent.click(screen.getByRole('button', { name: 'Request loan' }));

  expect(screen.getByRole('alert')).toHaveTextContent('Choose equipment, a quantity of at least 1 and a due date.');
  expect(onSubmit).not.toHaveBeenCalled();
});
