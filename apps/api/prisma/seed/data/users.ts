import { RoleName, UserStatus } from '@prisma/client';

import { SeedUser } from '../types';

const users: SeedUser[] = [
  {
    email: 'admin@dealeredge.io',
    password: 'Admin123!@#',
    firstName: 'System',
    lastName: 'Administrator',
    phoneNumber: '+1234567890',
    roleName: RoleName.DEALER_EDGE_SUPER_ADMIN,
    status: UserStatus.ACTIVE,
    dealershipName: '',
  },
  // Staff Admin for system operations
  {
    email: 'staff.admin@dealeredge.io',
    password: 'Staff2024!',
    firstName: 'Staff',
    lastName: 'Admin',
    roleName: RoleName.DEALER_EDGE_STAFF_USER,
    status: UserStatus.ACTIVE,
    dealershipName: '',
  },
];

export default users;
