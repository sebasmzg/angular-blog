import { TestBed } from '@angular/core/testing';
import { CanActivateFn, Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { postEditGuard } from './post-edit-guard';
import { Auth } from '../services/auth';
import { Posts } from '../../features/posts/services/posts';
import { Notification } from '../services/notification';
import { Post } from '../models/post.model';
import { User } from '../models/user.model';
import { Team } from '../models/team.model';

describe('postEditGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) =>
    TestBed.runInInjectionContext(() => postEditGuard(...guardParameters));

  let authServiceMock: {
    isAuthenticated: ReturnType<typeof vi.fn>;
    getCurrentUser: ReturnType<typeof vi.fn>;
  };
  let routerMock: {
    navigate: ReturnType<typeof vi.fn>;
  };
  let postServiceMock: {
    getPostById: ReturnType<typeof vi.fn>;
  };
  let notificationMock: {
    show: ReturnType<typeof vi.fn>;
  };

  const mockTeam: Team = {
    id: 1,
    name: 'Test Team',
    description: 'Test description',
    created_at: '2026-01-01',
    updated_at: '2026-01-01',
  };

  const mockUser: User = {
    id: 1,
    email: 'test@example.com',
    first_name: 'Test',
    last_name: 'User',
    team: mockTeam,
    date_joined: '2026-01-01',
    is_superuser: false,
    is_staff: false,
  };

  const mockPost: Post = {
    id: 1,
    title: 'Test Post',
    content: 'Test content',
    excerpt: 'Test excerpt',
    author: mockUser,
    read_permission: 'public',
    write_permission: 'author',
    likes_count: 0,
    comments_count: 0,
    created_at: '2026-01-01',
    updated_at: '2026-01-01',
  };

  const mockRoute: any = {
    params: { id: '1' },
  };

  beforeEach(() => {
    authServiceMock = {
      isAuthenticated: vi.fn().mockReturnValue(true),
      getCurrentUser: vi.fn().mockReturnValue(mockUser),
    };

    routerMock = {
      navigate: vi.fn().mockReturnValue(Promise.resolve(true)),
    };

    postServiceMock = {
      getPostById: vi.fn().mockReturnValue(of(mockPost)),
    };

    notificationMock = {
      show: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: Auth, useValue: authServiceMock },
        { provide: Router, useValue: routerMock },
        { provide: Posts, useValue: postServiceMock },
        { provide: Notification, useValue: notificationMock },
      ],
    });
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });

  describe('authentication checks', () => {
    it('should redirect to login when user is not authenticated', () => {
      authServiceMock.isAuthenticated.mockReturnValue(false);

      const result = executeGuard(mockRoute, {} as any);

      expect(result).toBe(false);
      expect(routerMock.navigate).toHaveBeenCalledWith(['/auth/login']);
    });

    it('should redirect to /posts when post ID is missing', () => {
      authServiceMock.isAuthenticated.mockReturnValue(true);
      authServiceMock.getCurrentUser.mockReturnValue(mockUser);

      const routeWithoutId: any = { params: {} };

      const result = executeGuard(routeWithoutId, {} as any);

      expect(result).toBe(false);
      expect(routerMock.navigate).toHaveBeenCalledWith(['/posts']);
    });

    it('should redirect to /posts when post ID is invalid (NaN)', () => {
      authServiceMock.isAuthenticated.mockReturnValue(true);
      authServiceMock.getCurrentUser.mockReturnValue(mockUser);

      const routeWithInvalidId: any = { params: { id: 'abc' } };

      const result = executeGuard(routeWithInvalidId, {} as any);

      expect(result).toBe(false);
    });
  });

  describe('permission checks - author', () => {
    it('should allow access when current user is the post author', () => {
      authServiceMock.isAuthenticated.mockReturnValue(true);
      authServiceMock.getCurrentUser.mockReturnValue(mockUser);
      postServiceMock.getPostById.mockReturnValue(of(mockPost));

      const result = executeGuard(mockRoute, {} as any) as any;

      result.subscribe((allowed: boolean) => {
        expect(allowed).toBe(true);
      });
    });

    it('should deny access when current user is not the post author', () => {
      const otherUser: User = {
        ...mockUser,
        id: 2,
        email: 'other@example.com',
      };

      authServiceMock.isAuthenticated.mockReturnValue(true);
      authServiceMock.getCurrentUser.mockReturnValue(otherUser);
      postServiceMock.getPostById.mockReturnValue(of(mockPost));

      const result = executeGuard(mockRoute, {} as any) as any;

      result.subscribe((allowed: boolean) => {
        expect(allowed).toBe(false);
        expect(notificationMock.show).toHaveBeenCalledWith(
          'You do not have permission to edit this post.',
          'error'
        );
        expect(routerMock.navigate).toHaveBeenCalledWith(['/posts', 1]);
      });
    });
  });

  describe('permission checks - staff', () => {
    it('should allow access when current user is staff', () => {
      const staffUser: User = {
        ...mockUser,
        id: 2,
        is_staff: true,
      };

      authServiceMock.isAuthenticated.mockReturnValue(true);
      authServiceMock.getCurrentUser.mockReturnValue(staffUser);
      postServiceMock.getPostById.mockReturnValue(of(mockPost));

      const result = executeGuard(mockRoute, {} as any) as any;

      result.subscribe((allowed: boolean) => {
        expect(allowed).toBe(true);
      });
    });

    it('should allow access when current user is superuser', () => {
      const superUser: User = {
        ...mockUser,
        id: 2,
        is_superuser: true,
        is_staff: true,
      };

      authServiceMock.isAuthenticated.mockReturnValue(true);
      authServiceMock.getCurrentUser.mockReturnValue(superUser);
      postServiceMock.getPostById.mockReturnValue(of(mockPost));

      const result = executeGuard(mockRoute, {} as any) as any;

      result.subscribe((allowed: boolean) => {
        expect(allowed).toBe(true);
      });
    });
  });

  describe('permission checks - team', () => {
    it('should allow access when write_permission is team and user is in same team', () => {
      const teamPost: Post = {
        ...mockPost,
        write_permission: 'team',
      };

      const sameTeamUser: User = {
        ...mockUser,
        id: 2,
        team: mockTeam,
      };

      authServiceMock.isAuthenticated.mockReturnValue(true);
      authServiceMock.getCurrentUser.mockReturnValue(sameTeamUser);
      postServiceMock.getPostById.mockReturnValue(of(teamPost));

      const result = executeGuard(mockRoute, {} as any) as any;

      result.subscribe((allowed: boolean) => {
        expect(allowed).toBe(true);
      });
    });

    it('should deny access when write_permission is team but user is in different team', () => {
      const teamPost: Post = {
        ...mockPost,
        write_permission: 'team',
      };

      const differentTeam: Team = {
        ...mockTeam,
        id: 2,
        name: 'Different Team',
      };

      const differentTeamUser: User = {
        ...mockUser,
        id: 2,
        team: differentTeam,
      };

      authServiceMock.isAuthenticated.mockReturnValue(true);
      authServiceMock.getCurrentUser.mockReturnValue(differentTeamUser);
      postServiceMock.getPostById.mockReturnValue(of(teamPost));

      const result = executeGuard(mockRoute, {} as any) as any;

      result.subscribe((allowed: boolean) => {
        expect(allowed).toBe(false);
        expect(notificationMock.show).toHaveBeenCalledWith(
          'You do not have permission to edit this post.',
          'error'
        );
        expect(routerMock.navigate).toHaveBeenCalledWith(['/posts', 1]);
      });
    });

    it('should deny access when write_permission is team but user has no team', () => {
      const teamPost: Post = {
        ...mockPost,
        write_permission: 'team',
      };

      const userWithoutTeam: User = {
        ...mockUser,
        id: 2,
        team: null as any,
      };

      authServiceMock.isAuthenticated.mockReturnValue(true);
      authServiceMock.getCurrentUser.mockReturnValue(userWithoutTeam);
      postServiceMock.getPostById.mockReturnValue(of(teamPost));

      const result = executeGuard(mockRoute, {} as any) as any;

      result.subscribe((allowed: boolean) => {
        expect(allowed).toBe(false);
      });
    });
  });

  describe('error handling', () => {
    it('should redirect to post detail when post fetch fails', () => {
      authServiceMock.isAuthenticated.mockReturnValue(true);
      authServiceMock.getCurrentUser.mockReturnValue(mockUser);
      postServiceMock.getPostById.mockReturnValue(throwError(() => new Error('Not found')));

      const result = executeGuard(mockRoute, {} as any) as any;

      result.subscribe((allowed: boolean) => {
        expect(allowed).toBe(false);
        expect(routerMock.navigate).toHaveBeenCalledWith(['/posts', 1]);
      });
    });

    it('should deny access and redirect when currentUser is null (makes API call)', () => {
      authServiceMock.isAuthenticated.mockReturnValue(true);
      authServiceMock.getCurrentUser.mockReturnValue(null);
      postServiceMock.getPostById.mockReturnValue(of(mockPost));

      const result = executeGuard(mockRoute, {} as any) as any;

      result.subscribe((allowed: boolean) => {
        // When currentUser is null, permission checks fail and redirect to post detail
        expect(allowed).toBe(false);
        expect(notificationMock.show).toHaveBeenCalledWith(
          'You do not have permission to edit this post.',
          'error'
        );
        expect(routerMock.navigate).toHaveBeenCalledWith(['/posts', 1]);
      });
    });

    it('should handle when post author has no team', () => {
      const postWithTeamAuthor: Post = {
        ...mockPost,
        write_permission: 'team',
        author: {
          ...mockUser,
          team: null as any,
        },
      };

      const userWithTeam: User = {
        ...mockUser,
        id: 2, // Different from post author
        team: mockTeam,
      };

      authServiceMock.isAuthenticated.mockReturnValue(true);
      authServiceMock.getCurrentUser.mockReturnValue(userWithTeam);
      postServiceMock.getPostById.mockReturnValue(of(postWithTeamAuthor));

      const result = executeGuard(mockRoute, {} as any) as any;

      result.subscribe((allowed: boolean) => {
        // User has team but author doesn't, so should deny
        expect(allowed).toBe(false);
      });
    });
  });

  describe('navigation to correct post', () => {
    it('should navigate to correct post ID on permission denied', () => {
      const otherUser: User = {
        ...mockUser,
        id: 999,
      };

      authServiceMock.isAuthenticated.mockReturnValue(true);
      authServiceMock.getCurrentUser.mockReturnValue(otherUser);
      postServiceMock.getPostById.mockReturnValue(of(mockPost));

      const routeWithDifferentId: any = { params: { id: '42' } };

      const result = executeGuard(routeWithDifferentId, {} as any) as any;

      result.subscribe(() => {
        expect(routerMock.navigate).toHaveBeenCalledWith(['/posts', 42]);
      });
    });

    it('should fetch post with correct ID from route params', () => {
      authServiceMock.isAuthenticated.mockReturnValue(true);
      authServiceMock.getCurrentUser.mockReturnValue(mockUser);
      postServiceMock.getPostById.mockReturnValue(of(mockPost));

      const routeWithId: any = { params: { id: '123' } };

      executeGuard(routeWithId, {} as any);

      expect(postServiceMock.getPostById).toHaveBeenCalledWith(123);
    });
  });
});
