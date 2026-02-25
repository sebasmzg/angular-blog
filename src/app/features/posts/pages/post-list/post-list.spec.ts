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
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { vi } from 'vitest';
import {
  mockUsers,
  mockPosts,
  createMockPostListResponse,
  createMockUser,
} from '../../../../testing/fixtures';
import { Notification } from '../../../../core/services/notification';

describe('PostList', () => {
  let component: PostList;
  let fixture: ComponentFixture<PostList>;
  let postsService: any;
  let authService: any;
  let router: any;
  let notification: any;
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
    notification = {
      confirm: vi.fn().mockReturnValue(of(true)),
      show: vi.fn(),
    };
    const snackBar = {
      open: vi.fn().mockReturnValue({ onAction: () => of({}) }),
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
        MatMenuModule,
        MatTooltipModule,
      ],
      providers: [
        { provide: Posts, useValue: postsService },
        { provide: Auth, useValue: authService },
        { provide: Router, useValue: router },
        { provide: Notification, useValue: notification },
        { provide: MatSnackBar, useValue: snackBar },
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

    it('should have default values', () => {
      expect(component.pageSize).toBe(10);
    });

    it('should have searchControl initialized', () => {
      expect(component.searchControl).toBeTruthy();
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

  describe('Permissions - canEditPost', () => {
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
  });

  describe('Permissions - canDeletePost', () => {
    beforeEach(() => {
      postsService.getPosts.mockReturnValue(of(mockPostListResponse));
      fixture.detectChanges();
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

    it('should navigate to post detail on comment', () => {
      component.onComment(1);
      expect(router.navigate).toHaveBeenCalledWith(['/posts', 1]);
    });

    it('should navigate to edit on edit click', () => {
      component.onEdit(1);
      expect(router.navigate).toHaveBeenCalledWith(['/posts', 1, 'edit']);
    });

    it('should call notification.confirm on delete', () => {
      component.onDelete(1);
      expect(notification.confirm).toHaveBeenCalledWith(
        'Are you sure you want to delete this post?',
        'This action cannot be undone.'
      );
    });
  });

  describe('Actions - Like', () => {
    beforeEach(() => {
      postsService.getPosts.mockReturnValue(of(mockPostListResponse));
      fixture.detectChanges();
    });

    it('should show snackbar on like if not authenticated', () => {
      authService.isAuthenticated.mockReturnValue(false);
      component.onLikeToggled(1);
      expect(component['snackBar'].open).toHaveBeenCalledWith(
        'You must be logged in to like posts.',
        'Close',
        expect.objectContaining({ duration: 3000 }),
      );
    });
  });

  describe('Search', () => {
    it('should have searchControl with initial value', () => {
      postsService.getPosts.mockReturnValue(of(mockPostListResponse));
      fixture.detectChanges();
      expect(component.searchControl.value).toBe('');
    });
  });

  describe('BehaviorSubjects', () => {
    it('should initialize posts$ as empty array', () => {
      postsService.getPosts.mockReturnValue(of(mockPostListResponse));
      fixture.detectChanges();
      expect(component.posts$.getValue()).toEqual([]);
    });

    it('should initialize loading$ as false before ngOnInit', () => {
      // Create component without running ngOnInit
      const newFixture = TestBed.createComponent(PostList);
      const newComponent = newFixture.componentInstance;
      expect(newComponent.loading$.getValue()).toBe(false);
    });

    it('should initialize currentPage$ as 1', () => {
      postsService.getPosts.mockReturnValue(of(mockPostListResponse));
      fixture.detectChanges();
      expect(component.currentPage$.getValue()).toBe(1);
    });

    it('should initialize totalPosts$ as 0', () => {
      postsService.getPosts.mockReturnValue(of(mockPostListResponse));
      fixture.detectChanges();
      expect(component.totalPosts$.getValue()).toBe(0);
    });
  });
});

