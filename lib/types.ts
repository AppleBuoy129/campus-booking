export type Role = 'student' | 'staff';

export type Resource = {
  id: string;
  name: string;
  category: string;
  description: string;
  location: string;
  totalUnits: number;
  availableUnits: number;
};

export type LoanStatus = 'requested' | 'approved' | 'returned';

export type LoanInput = { resourceId: string; quantity: number; dueDate: string };

export type Loan = LoanInput & { id: string; userId: string; resourceName?: string; status: LoanStatus };
