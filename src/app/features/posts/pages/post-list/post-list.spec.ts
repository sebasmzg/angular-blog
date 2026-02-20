import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PostList } from './post-list';
import { PostCard } from '../../components/post-card/post-card';
import { Pagination } from '../../../../shared/components/pagination/pagination/pagination';
import { of, throwError, BehaviorSubject } from 'rxjs';
import { Router } from '@angular/router';
import { Auth } from '../../../../core/services';
import { Posts } from '../../services/posts';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { vi } from 'vitest';
import {
  mockUsers,
  mockPosts,
  createMockPostListResponse,
  createMockUser,
} from '../../../../testing/fixtures';
import { MatMenuModule } from '@angular/material/menu';

describe('PostList', () => {
  let component: PostList;
  let fixture: ComponentFixture<PostList>;
  let postsService: any;
  let authService: any;
  let router: any;
  let currentUserSubject: BehaviorSubject<any>;

  const mockPostListResponse = createMockPostListResponse(mockPosts);

  beforeEach(async () => {
    currentUserSubject = new BehaviorSubject<any>(null);

    postsService = {
      getPosts: vi.fn(),
      deletePost: vi.fn(),
    };
    authService = {
      currentUser$: currentUserSubject.asObservable(),
      isAuthenticated: vi.fn(),
      getCurrentUser: vi.fn(),
      getToken: vi.fn(),
    };
    router = {
      navigate: vi.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [PostList, PostCard, Pagination],
      imports: [
        NoopAnimationsModule,
        ReactiveFormsModule,
        MatInputModule,
        MatFormFieldModule,
        MatIconModule,
        MatProgressSpinnerModule,
        MatButtonModule,
        MatSnackBarModule,
        MatCardModule,
        MatButtonModule,
        MatMenuModule
      ],
      providers: [
        { provide: Posts, useValue: postsService },
        { provide: Auth, useValue: authService },
        { provide: Router, useValue: router },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(PostList);
    component = fixture.componentInstance;
  });

  describe('Initialization', () => {
    it('should create', () => {
      postsService.getPosts.mockReturnValue(of(mockPostListResponse));
      fixture.detectChanges();
      expect(component).toBeTruthy();
    });

    it('should load posts on init', async () => {
      postsService.getPosts.mockReturnValue(of(mockPostListResponse));
      fixture.detectChanges();

      await new Promise<void>((resolve) => {
        setTimeout(() => {
          expect(postsService.getPosts).toHaveBeenCalledWith(1, 10, undefined);
          expect(component.posts$.getValue()).toEqual(mockPosts);
          resolve();
        }, 0);
      });
    });

    it('should set loading to false after posts load', async () => {
      postsService.getPosts.mockReturnValue(of(mockPostListResponse));
      fixture.detectChanges();

      await new Promise<void>((resolve) => {
        setTimeout(() => {
          expect(component.loading$.getValue()).toBe(false);
          resolve();
        }, 0);
      });
    });
  });

  describe('Search with Debounce', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('should debounce search input by 300ms', async () => {
      postsService.getPosts.mockReturnValue(of(mockPostListResponse));
      fixture.detectChanges();

      const initialCalls = postsService.getPosts.mock.calls.length;

      component.searchControl.setValue('angular');

      // Should not have been called yet (debounced)
      expect(postsService.getPosts).toHaveBeenCalledTimes(initialCalls);

      await vi.advanceTimersByTimeAsync(300);

      // Should have been called once more after debounce
      expect(postsService.getPosts).toHaveBeenCalledTimes(initialCalls + 1);
      expect(postsService.getPosts).toHaveBeenLastCalledWith(1, 10, 'angular');
    });

    it('should reset to page 1 on new search', async () => {
      postsService.getPosts.mockReturnValue(of(mockPostListResponse));
      fixture.detectChanges();

      component.currentPage$.next(3);
      component.searchControl.setValue('react');
      await vi.advanceTimersByTimeAsync(300);

      expect(component.currentPage$.getValue()).toBe(1);
    });

    it('should not search on empty string', async () => {
      postsService.getPosts.mockReturnValue(of(mockPostListResponse));
      fixture.detectChanges();

      component.searchControl.setValue('');
      await vi.advanceTimersByTimeAsync(300);

      expect(postsService.getPosts).toHaveBeenLastCalledWith(1, 10, undefined);
    });
  });

  describe('Pagination', () => {
    beforeEach(() => {
      postsService.getPosts.mockReturnValue(of(mockPostListResponse));
      fixture.detectChanges();
    });

    it('should change page', () => {
      component.onPageChange(2);
      expect(component.currentPage$.getValue()).toBe(2);
      expect(postsService.getPosts).toHaveBeenLastCalledWith(2, 10, undefined);
    });

    it('should calculate total pages', () => {
      component.totalPosts$.next(25);
      component.pageSize = 10;
      expect(component.totalPages).toBe(3);
    });

    it('should generate page numbers array', () => {
      component.totalPosts$.next(25);
      component.pageSize = 10;
      expect(component.pages).toEqual([1, 2, 3]);
    });
  });

  describe('Permissions', () => {
    beforeEach(() => {
      postsService.getPosts.mockReturnValue(of(mockPostListResponse));
      fixture.detectChanges();
    });

    it('should allow edit if user is author', () => {
      authService.getCurrentUser.mockReturnValue(mockUsers[0]);
      const post = mockPosts[0];
      expect(component.canEditPost(post)).toBe(true);
    });

    it('should allow edit if user is staff', () => {
      const staffUser = createMockUser({ is_staff: true });
      authService.getCurrentUser.mockReturnValue(staffUser);
      const post = mockPosts[1];
      expect(component.canEditPost(post)).toBe(true);
    });

    it('should not allow edit if different user and not staff', () => {
      authService.getCurrentUser.mockReturnValue(mockUsers[0]);
      const post = mockPosts[1];
      expect(component.canEditPost(post)).toBe(false);
    });

    it('should not allow edit if not authenticated', () => {
      authService.getCurrentUser.mockReturnValue(null);
      expect(component.canEditPost(mockPosts[0])).toBe(false);
    });

    it('should allow delete if user is author', () => {
      authService.getCurrentUser.mockReturnValue(mockUsers[0]);
      const post = mockPosts[0];
      expect(component.canDeletePost(post)).toBe(true);
    });

    it('should allow delete if user is staff', () => {
      const staffUser = createMockUser({ is_staff: true });
      authService.getCurrentUser.mockReturnValue(staffUser);
      const post = mockPosts[1];
      expect(component.canDeletePost(post)).toBe(true);
    });
  });

  describe('Actions', () => {
    beforeEach(() => {
      postsService.getPosts.mockReturnValue(of(mockPostListResponse));
      fixture.detectChanges();
    });

    it('should show snackbar on like if not authenticated', () => {
      authService.isAuthenticated.mockReturnValue(false);

      const snackBarSpy = vi.spyOn(component['snackBar'], 'open').mockReturnValue({
        onAction: () => of(undefined),
      } as any);

      component.onLikeToggled(1);

      expect(snackBarSpy).toHaveBeenCalledWith(
        'You must be logged in to like posts.',
        'Close',
        expect.objectContaining({ duration: 3000 }),
      );
    });

    it('should navigate to post detail on comment', () => {
      component.onComment(1);
      expect(router.navigate).toHaveBeenCalledWith(['/posts', 1]);
    });

    it('should navigate to edit on edit click', () => {
      component.onEdit(1);
      expect(router.navigate).toHaveBeenCalledWith(['/posts', 1, 'edit']);
    });

    it('should delete post and reload list', () => {
      postsService.deletePost.mockReturnValue(of(undefined));
      window.confirm = vi.fn(() => true);

      component.onDelete(1);

      expect(postsService.deletePost).toHaveBeenCalledWith(1);
      expect(postsService.getPosts).toHaveBeenCalled();
    });

    it('should not delete if user cancels', () => {
      window.confirm = vi.fn(() => false);

      component.onDelete(1);

      expect(postsService.deletePost).not.toHaveBeenCalled();
    });
  });

  describe('Error Handling', () => {
    it('should show error message on load failure', async () => {
      postsService.getPosts.mockReturnValue(throwError(() => new Error('Network error')));
      fixture.detectChanges();

      await new Promise<void>((resolve) => {
        setTimeout(() => {
          expect(component.error$.getValue()).toBe('Error loading posts. Please try again.');
          expect(component.loading$.getValue()).toBe(false);
          resolve();
        }, 0);
      });
    });
  });
});
