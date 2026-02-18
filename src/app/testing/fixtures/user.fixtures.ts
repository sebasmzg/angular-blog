import { User } from '../../core/models';
import { mockTeams } from './team.fixtures';

export const mockUsers: User[] = [
  {
    id: 1,
    email: 'john@example.com',
    first_name: 'John',
    last_name: 'Doe',
    team: mockTeams[0],
    date_joined: '2025-01-15T09:30:00Z',
    is_superuser: false,
    is_staff: false,
  },
  {
    id: 2,
    email: 'jane@example.com',
    first_name: 'Jane',
    last_name: 'Smith',
    team: mockTeams[1],
    date_joined: '2025-01-15T09:30:00Z',
    is_superuser: false,
    is_staff: false,
  },
  {
    id: 3,
    email: 'admin@example.com',
    first_name: 'Admin',
    last_name: 'User',
    team: mockTeams[0],
    date_joined: '2025-01-15T09:30:00Z',
    is_superuser: true,
    is_staff: true,
  },
];

/**
 * Factory para crear usuarios custom
 * @example
 * const staffUser = createMockUser({ is_staff: true });
 */
export function createMockUser(overrides: Partial<User> = {}): User {
  return {
    id: 1,
    email: 'test@example.com',
    first_name: 'Test',
    last_name: 'User',
    team: mockTeams[0],
    date_joined: '2025-01-15T09:30:00Z',
    is_superuser: false,
    is_staff: false,
    ...overrides,
  };
}

// Usuarios específicos para casos de uso comunes
export const mockAuthor = mockUsers[0];
export const mockStaffUser = mockUsers[2];
export const mockRegularUser = mockUsers[1];
