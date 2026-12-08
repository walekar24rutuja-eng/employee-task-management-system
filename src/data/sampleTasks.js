// Initial task dataset and shared constants.
// Loaded into LocalStorage on first visit.

export const TASK_STATUSES = ['New', 'Accepted', 'Completed', 'Failed'];

export const TASK_PRIORITIES = ['High', 'Medium', 'Low'];

export const TASK_CATEGORIES = [
  'Design',
  'Engineering',
  'Operations',
  'Frontend',
  'QA Testing',
  'HR & Ops',
];

export const SAMPLE_TASKS = [
  {
    id: 'TSK-101',
    title: 'Design Onboarding Flow Wireframes',
    description:
      'Create responsive Figma wireframes for the new employee onboarding portal and share for design review.',
    assigneeId: 'emp-1',
    assignee: 'Aarav Mehta',
    assigneeInitials: 'AM',
    category: 'Design',
    priority: 'High',
    dueDate: '2026-12-12',
    status: 'New',
  },
  {
    id: 'TSK-102',
    title: 'Build Authentication API Endpoints',
    description:
      'Implement login validation and role-based session handling for Admin and Employee accounts.',
    assigneeId: 'emp-2',
    assignee: 'Priya Nair',
    assigneeInitials: 'PN',
    category: 'Engineering',
    priority: 'High',
    dueDate: '2026-12-14',
    status: 'Accepted',
  },
  {
    id: 'TSK-103',
    title: 'Prepare Q4 Sprint Metrics Report',
    description:
      'Compile weekly velocity, completion rates, and blocker summaries for the leadership sync.',
    assigneeId: 'emp-3',
    assignee: 'Rohan Kulkarni',
    assigneeInitials: 'RK',
    category: 'Operations',
    priority: 'Medium',
    dueDate: '2026-12-10',
    status: 'Completed',
  },
  {
    id: 'TSK-104',
    title: 'Migrate Legacy CSS Modules',
    description:
      'Refactor older stylesheet definitions into unified CSS custom properties across dashboard views.',
    assigneeId: 'emp-4',
    assignee: 'Sneha Verma',
    assigneeInitials: 'SV',
    category: 'Frontend',
    priority: 'Low',
    dueDate: '2026-12-08',
    status: 'Failed',
  },
  {
    id: 'TSK-105',
    title: 'Audit Mobile Table Responsiveness',
    description:
      'Test task overview cards and navigation drawer breakpoints on 375px and 768px viewports.',
    assigneeId: 'emp-1',
    assignee: 'Aarav Mehta',
    assigneeInitials: 'AM',
    category: 'QA Testing',
    priority: 'Medium',
    dueDate: '2026-12-15',
    status: 'Accepted',
  },
  {
    id: 'TSK-106',
    title: 'Update Employee Handbook Assets',
    description:
      'Upload refreshed brand guidelines and workspace setup checklists to the internal portal.',
    assigneeId: 'emp-2',
    assignee: 'Priya Nair',
    assigneeInitials: 'PN',
    category: 'HR & Ops',
    priority: 'Low',
    dueDate: '2026-12-16',
    status: 'Completed',
  },
];
