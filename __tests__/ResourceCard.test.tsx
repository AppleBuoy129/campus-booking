import { render, screen } from '@testing-library/react';
import { ResourceCard } from '@/components/ResourceCard';

const resource = { id: '1', name: 'Oscilloscope', category: 'Electronics', description: '', location: 'Lab 1', totalUnits: 6, availableUnits: 4 };

test('resource card shows its availability', () => {
  const { rerender } = render(<ResourceCard resource={resource} />);
  expect(screen.getByText('4 of 6 available')).toBeInTheDocument();

  rerender(<ResourceCard resource={{ ...resource, availableUnits: 0 }} />);
  expect(screen.getByText('Not available')).toBeInTheDocument();
});
