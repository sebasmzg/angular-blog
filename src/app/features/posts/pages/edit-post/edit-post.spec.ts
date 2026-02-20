import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EditPost } from './edit-post';
import { Posts } from '../../services/posts';
import { Auth } from '../../../../core/services/auth';
import { Router, ActivatedRoute } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of, throwError } from 'rxjs';
import { CreatePostDTO } from '../../../../core/models';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import {
  mockUsers,
  mockPosts,
  mockStaffUser,
  createMockPost,
  createMockUser
} from '../../../../testing/fixtures';

// Mock del PostForm
@Component({
  selector: 'app-post-form',
  template: '<div class="mock-post-form"></div>',
  standalone: false,
})
class MockPostForm {
  @Input() initialData: any = null;
  @Input() isAuthenticated: boolean = false;
  @Input() isSubmitting: boolean = false;
  @Output() formSubmit = new EventEmitter<CreatePostDTO>();
}

describe('EditPost', () => {
  let component: EditPost;
  let fixture: ComponentFixture<EditPost>;
  let postsService: Posts;
  let router: Router;
  let snackBar: MatSnackBar;
  let authService: Auth;

  const mockPostDTO: CreatePostDTO = {
    title: 'Updated Title',
    content: 'Updated Content',
    read_permission: 'authenticated',
    write_permission: 'team',
  };

  const createRouteMock = (id: string = '1') => ({
    params: of({ id }),
  });

  const configureTestBed = (routeMock: any = createRouteMock()) => {
    TestBed.configureTestingModule({
      declarations: [EditPost, MockPostForm],
      imports: [
        HttpClientTestingModule,
        MatSnackBarModule,
        NoopAnimationsModule,
        MatProgressSpinnerModule,
        MatIconModule,
        MatButtonModule,
      ],
      providers: [
        Posts,
        Auth,
        { provide: ActivatedRoute, useValue: routeMock },
      ],
    }).compileComponents();
  };

  describe('con postId válido', () => {
    beforeEach(() => {
      configureTestBed();

      fixture = TestBed.createComponent(EditPost);
      component = fixture.componentInstance;
      postsService = TestBed.inject(Posts);
      router = TestBed.inject(Router);
      snackBar = TestBed.inject(MatSnackBar);
      authService = TestBed.inject(Auth);
      fixture.detectChanges();
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    describe('Inicialización', () => {
      it('should have default values for BehaviorSubjects', () => {
        let post: any = 'not-null';
        let isLoading = false;
        let isSubmitting = false;
        let error: any = 'not-null';

        component.post$.subscribe((v) => (post = v));
        component.isLoading$.subscribe((v) => (isLoading = v));
        component.isSubmitting$.subscribe((v) => (isSubmitting = v));
        component.error$.subscribe((v) => (error = v));

        expect(post).toBeNull();
        expect(isLoading).toBe(true);
        expect(isSubmitting).toBe(false);
        expect(error).toBeNull();
      });

      it('should have initialFormData as null', () => {
        expect(component.initialFormData).toBeNull();
      });
    });

    describe('loadPost', () => {
      it('should set post$ with loaded post', () => {
        const post = mockPosts[0];
        vi.spyOn(postsService, 'getPostById').mockReturnValue(of(post));
        vi.spyOn(authService, 'getCurrentUser').mockReturnValue(mockUsers[0]);

        component.loadPost(1);

        let loadedPost: any;
        component.post$.subscribe((v) => (loadedPost = v));
        expect(loadedPost).toEqual(post);
      });

      it('should set initialFormData from loaded post', () => {
        const post = mockPosts[0];
        vi.spyOn(postsService, 'getPostById').mockReturnValue(of(post));
        vi.spyOn(authService, 'getCurrentUser').mockReturnValue(mockUsers[0]);

        component.loadPost(1);

        expect(component.initialFormData).toEqual({
          title: post.title,
          content: post.content,
          read_permission: post.read_permission,
          write_permission: post.write_permission,
        });
      });

      it('should set error$ when user cannot edit post', () => {
        const post = createMockPost({ author: createMockUser({ id: 999 }) });
        vi.spyOn(postsService, 'getPostById').mockReturnValue(of(post));
        vi.spyOn(authService, 'getCurrentUser').mockReturnValue(mockUsers[1]);

        component.loadPost(1);

        let error: string | null = null;
        component.error$.subscribe((v) => (error = v));
        expect(error).toBe('You do not have permission to edit this post.');
      });

      it('should set error$ on load failure', () => {
        vi.spyOn(postsService, 'getPostById').mockReturnValue(throwError(() => new Error('Not found')));

        component.loadPost(999);

        let error: string | null = null;
        component.error$.subscribe((v) => (error = v));
        expect(error).toBe('Failed to load post. Please try again later.');
      });
    });

    describe('canEditPost', () => {
      it('should return false if user is null', () => {
        const result = component.canEditPost(mockPosts[0], null);
        expect(result).toBe(false);
      });

      it('should return true if user is the author', () => {
        const post = mockPosts[0];
        const user = mockUsers[0];
        const result = component.canEditPost(post, user);
        expect(result).toBe(true);
      });

      it('should return true if user is staff', () => {
        const post = createMockPost({ author: createMockUser({ id: 999 }) });
        const result = component.canEditPost(post, mockStaffUser);
        expect(result).toBe(true);
      });

      it('should return true if write_permission is team and user is in same team', () => {
        const teamAuthor = createMockUser({ id: 10, team: mockUsers[0].team });
        const teamPost = createMockPost({
          write_permission: 'team',
          author: teamAuthor
        });
        const result = component.canEditPost(teamPost, mockUsers[0]);
        expect(result).toBe(true);
      });

      it('should return false if write_permission is team but user is in different team', () => {
        const teamPost = createMockPost({
          write_permission: 'team',
          author: createMockUser({ id: 10, team: mockUsers[0].team })
        });
        const result = component.canEditPost(teamPost, mockUsers[1]);
        expect(result).toBe(false);
      });

      it('should return false if user is not author, not staff, and not in same team', () => {
        const post = createMockPost({ author: createMockUser({ id: 999 }) });
        const result = component.canEditPost(post, mockUsers[1]);
        expect(result).toBe(false);
      });
    });

    describe('onSubmit', () => {
      beforeEach(() => {
        component['postId'] = 1;
      });

      it('should not submit if postId is 0', () => {
        component['postId'] = 0;
        const updateSpy = vi.spyOn(postsService, 'updatePost');

        component.onSubmit(mockPostDTO);

        expect(updateSpy).not.toHaveBeenCalled();
      });

      it('should call postsService.updatePost with correct data', () => {
        const updatedPost = createMockPost(mockPostDTO);
        vi.spyOn(postsService, 'updatePost').mockReturnValue(of(updatedPost));

        component.onSubmit(mockPostDTO);

        expect(postsService.updatePost).toHaveBeenCalledWith(1, mockPostDTO);
      });

      it('should navigate to post detail on success', () => {
        const updatedPost = createMockPost();
        vi.spyOn(postsService, 'updatePost').mockReturnValue(of(updatedPost));
        const routerSpy = vi.spyOn(router, 'navigate');

        component.onSubmit(mockPostDTO);

        expect(routerSpy).toHaveBeenCalledWith(['/posts', 1]);
      });

      it('should show success snackbar on successful update', () => {
        const updatedPost = createMockPost();
        vi.spyOn(postsService, 'updatePost').mockReturnValue(of(updatedPost));
        const snackBarSpy = vi.spyOn(snackBar, 'open');

        component.onSubmit(mockPostDTO);

        expect(snackBarSpy).toHaveBeenCalledWith('Post updated successfully!', 'Close', {
          duration: 3000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
        });
      });

      it('should set error$ on update failure', () => {
        vi.spyOn(postsService, 'updatePost').mockReturnValue(
          throwError(() => ({ error: { message: 'Update failed' } }))
        );

        component.onSubmit(mockPostDTO);

        let error: string | null = null;
        component.error$.subscribe((v) => (error = v));
        expect(error).toBe('Failed to update post. Please try again later.');
      });

      it('should show error snackbar with error message on failure', () => {
        vi.spyOn(postsService, 'updatePost').mockReturnValue(
          throwError(() => ({ error: { message: 'Custom error message' } }))
        );
        const snackBarSpy = vi.spyOn(snackBar, 'open');

        component.onSubmit(mockPostDTO);

        expect(snackBarSpy).toHaveBeenCalledWith('Custom error message', 'Close', expect.any(Object));
      });

      it('should show default error message when no error message provided', () => {
        vi.spyOn(postsService, 'updatePost').mockReturnValue(throwError(() => ({})));
        const snackBarSpy = vi.spyOn(snackBar, 'open');

        component.onSubmit(mockPostDTO);

        expect(snackBarSpy).toHaveBeenCalledWith(
          'Failed to update post. Please try again later.',
          'Close',
          expect.any(Object)
        );
      });
    });

    describe('goBack', () => {
      it('should navigate to post detail if post is loaded', () => {
        component.post$.next(mockPosts[0]);
        const routerSpy = vi.spyOn(router, 'navigate');

        component.goBack();

        expect(routerSpy).toHaveBeenCalledWith(['/posts', mockPosts[0].id]);
      });

      it('should navigate to posts list if no post loaded', () => {
        component.post$.next(null);
        const routerSpy = vi.spyOn(router, 'navigate');

        component.goBack();

        expect(routerSpy).toHaveBeenCalledWith(['/posts']);
      });
    });

    describe('ngOnDestroy', () => {
      it('should complete destroy$ subject', () => {
        const destroySpy = vi.spyOn(component['destroy$'], 'next');
        const completeSpy = vi.spyOn(component['destroy$'], 'complete');

        component.ngOnDestroy();

        expect(destroySpy).toHaveBeenCalled();
        expect(completeSpy).toHaveBeenCalled();
      });
    });

    describe('Integration tests', () => {
      it('should load post and populate form when user is author', () => {
        const post = mockPosts[0];
        vi.spyOn(postsService, 'getPostById').mockReturnValue(of(post));
        vi.spyOn(authService, 'getCurrentUser').mockReturnValue(mockUsers[0]);

        component.ngOnInit();
        fixture.detectChanges();

        expect(component.initialFormData).not.toBeNull();
        expect(component.initialFormData?.title).toBe(post.title);

        let isLoading: boolean = true;
        component.isLoading$.subscribe((v) => (isLoading = v));
        expect(isLoading).toBe(false);

        let error: any = 'not-null';
        component.error$.subscribe((v) => (error = v));
        expect(error).toBeNull();
      });

      it('should show error when non-author tries to edit', () => {
        const post = createMockPost({ author: createMockUser({ id: 999 }) });
        vi.spyOn(postsService, 'getPostById').mockReturnValue(of(post));
        vi.spyOn(authService, 'getCurrentUser').mockReturnValue(mockUsers[1]);

        component.ngOnInit();
        fixture.detectChanges();

        let error: string | null = null;
        component.error$.subscribe((v) => (error = v));
        expect(error).toBe('You do not have permission to edit this post.');
        expect(component.initialFormData).toBeNull();
      });

      it('should allow staff to edit any post', () => {
        const post = createMockPost({ author: createMockUser({ id: 999 }) });
        vi.spyOn(postsService, 'getPostById').mockReturnValue(of(post));
        vi.spyOn(authService, 'getCurrentUser').mockReturnValue(mockStaffUser);

        component.ngOnInit();
        fixture.detectChanges();

        expect(component.initialFormData).not.toBeNull();
        let error: string | null = null;
        component.error$.subscribe((v) => (error = v));
        expect(error).toBeNull();
      });
    });
  });

  describe('sin postId en la ruta', () => {
    beforeEach(() => {
      configureTestBed({ params: of({}) });

      fixture = TestBed.createComponent(EditPost);
      component = fixture.componentInstance;
      postsService = TestBed.inject(Posts);
      fixture.detectChanges();
    });

    it('should not load post if no id in route', () => {
      const getPostSpy = vi.spyOn(postsService, 'getPostById');

      component.ngOnInit();

      expect(getPostSpy).not.toHaveBeenCalled();
    });
  });
});
