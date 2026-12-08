// Seeded demonstration accounts with precomputed SHA-256 hashes.
// Plain-text passwords are never stored in LocalStorage.

export const DEMO_ADMIN_INVITE_CODE = 'TASKFLOW-ADMIN-2026';

export const INITIAL_DEMO_USERS = [
  {
    id: 'usr-admin-1',
    name: 'Admin Portal',
    email: 'admin@taskflow.io',
    role: 'admin',
    title: 'Workspace Owner',
    initials: 'AD',
    employeeId: null,
    passwordHash: 'e86f78a8a3caf0b60d8e74e5942aa6d86dc150cd3c03338aef25b7d2d7e3acc7',
  },
  {
    id: 'usr-emp-1',
    name: 'Aarav Mehta',
    email: 'aarav@taskflow.io',
    role: 'employee',
    title: 'Product Designer',
    initials: 'AM',
    employeeId: 'emp-1',
    passwordHash: 'b4bd29480ab196faa782e0d4ecd10c2f4212814105227e5f7992f5bf4b212a64',
  },
  {
    id: 'usr-emp-2',
    name: 'Priya Nair',
    email: 'priya@taskflow.io',
    role: 'employee',
    title: 'Backend Engineer',
    initials: 'PN',
    employeeId: 'emp-2',
    passwordHash: 'b4bd29480ab196faa782e0d4ecd10c2f4212814105227e5f7992f5bf4b212a64',
  },
  {
    id: 'usr-emp-3',
    name: 'Rohan Kulkarni',
    email: 'rohan@taskflow.io',
    role: 'employee',
    title: 'Operations Lead',
    initials: 'RK',
    employeeId: 'emp-3',
    passwordHash: 'b4bd29480ab196faa782e0d4ecd10c2f4212814105227e5f7992f5bf4b212a64',
  },
  {
    id: 'usr-emp-4',
    name: 'Sneha Verma',
    email: 'sneha@taskflow.io',
    role: 'employee',
    title: 'Frontend Developer',
    initials: 'SV',
    employeeId: 'emp-4',
    passwordHash: 'b4bd29480ab196faa782e0d4ecd10c2f4212814105227e5f7992f5bf4b212a64',
  },
];
