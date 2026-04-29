// src/constants/roles.ts
export const ROLES = {
  SuperAdmin: 'SuperAdmin',
  ClinicAdmin: 'ClinicAdmin',
  Doctor: 'Doctor',
  Receptionist: 'Receptionist',
  Billing: 'Billing',
} as const;

export type RoleName = (typeof ROLES)[keyof typeof ROLES];