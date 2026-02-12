import { Team } from '../../core/models';

export const mockTeams: Team[] = [
  {
    id: 1,
    name: 'Default',
    description: 'Default team for new users',
    created_at: '2025-01-01T10:00:00Z',
    updated_at: '2025-01-01T10:00:00Z',
  },
  {
    id: 2,
    name: 'Engineering',
    description: 'Engineering team',
    created_at: '2025-01-01T10:00:00Z',
    updated_at: '2025-01-01T10:00:00Z',
  },
  {
    id: 3,
    name: 'Marketing',
    description: 'Marketing team',
    created_at: '2025-01-01T10:00:00Z',
    updated_at: '2025-01-01T10:00:00Z',
  },
];

/**
 * Factory function para crear teams custom
 * @example
 * const myTeam = createMockTeam({ name: 'DevOps', id: 99 });
 */
export function createMockTeam(overrides: Partial<Team> = {}): Team {
  return {
    id: 1,
    name: 'Test Team',
    description: 'Test Description',
    created_at: '2025-01-01T10:00:00Z',
    updated_at: '2025-01-01T10:00:00Z',
    ...overrides,
  };
}
