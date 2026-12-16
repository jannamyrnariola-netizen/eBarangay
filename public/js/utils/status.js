// Request statuses and the rules for moving between them. Shared by browser and server.
export const STATUSES = ['Pending', 'Under Review', 'Approved', 'Ready for Pickup', 'Released', 'Rejected', 'Cancelled'];

// The normal path a request follows (used for the progress tracker).
export const PROGRESS_STEPS = ['Pending', 'Under Review', 'Approved', 'Ready for Pickup', 'Released'];

// What staff may change a status to.
export const NEXT_STATUSES = {
  'Pending': ['Under Review', 'Rejected'],
  'Under Review': ['Approved', 'Rejected'],
  'Approved': ['Ready for Pickup'],
  'Ready for Pickup': ['Released'],
  'Released': [],
  'Rejected': [],
  'Cancelled': [],
};

export const ACTION_LABELS = {
  'Under Review': 'Start review',
  'Approved': 'Approve',
  'Ready for Pickup': 'Mark ready for pickup',
  'Released': 'Mark released',
  'Rejected': 'Reject',
};

export const canTransition = (from, to) => (NEXT_STATUSES[from] ?? []).includes(to);

export const getStatusLabel = (status) => status;

export const getStatusClass = (status) => `status-${String(status).toLowerCase().replace(/\s+/g, '-')}`;
