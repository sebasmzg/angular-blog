import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { BehaviorSubject, Observable, Subject, takeUntil } from 'rxjs';
import { CreatePostDTO, Post, User } from '../../../../core/models';
import { ActivatedRoute, Router } from '@angular/router';
import { Posts } from '../../services/posts';
import { Auth } from '../../../../core/services';
import { MatSnackBar } from '@angular/material/snack-bar';
import { PostForm } from '../../components/post-form/post-form';

@Component({
  selector: 'app-edit-post',
  standalone: false,
  templateUrl: './edit-post.html',
  styleUrl: './edit-post.scss',
})
export class EditPost implements OnInit, OnDestroy {
  post$ = new BehaviorSubject<Post | null>(null);
  isLoading$ = new BehaviorSubject<boolean>(true);
  isSubmitting$ = new BehaviorSubject<boolean>(false);
  error$ = new BehaviorSubject<string | null>(null);
  currentUser$: Observable<User | null>;

  @ViewChild(PostForm) postForm!: PostForm;

  private destroy$ = new Subject<void>();
  private postId: number = 0;

  initialFormData: CreatePostDTO | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private postService: Posts,
    private authService: Auth,
    private snackBar: MatSnackBar,
  ) {
    this.currentUser$ = this.authService.currentUser$;
  }

  ngOnInit(): void {
    this.route.params.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      const id = +params['id'];
      if (id) {
        this.postId = id;
        this.loadPost(id);
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadPost(id: number): void {
    this.isLoading$.next(true);
    this.error$.next(null);

    this.postService
      .getPostById(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (post) => {
          const currentUSer = this.authService.getCurrentUser();

          if (!this.canEditPost(post, currentUSer)) {
            this.error$.next('You do not have permission to edit this post.');
            this.isLoading$.next(false);
            return;
          }

          this.post$.next(post);

          this.initialFormData = {
            title: post.title,
            content: post.content,
            read_permission: post.read_permission,
            write_permission: post.write_permission,
          };

          this.isLoading$.next(false);
        },
        error: (err) => {
          this.error$.next('Failed to load post. Please try again later.');
          this.isLoading$.next(false);
        },
      });
  }

  canEditPost(post: Post, user: User | null): boolean {
    if (!user) return false;

    if (post.author.id === user.id) return true;

    if (user.is_staff) return true;

    if (post.write_permission === 'team' && post.author.team?.id === user.team?.id) return true;

    return false;
  }

  onSubmit(post: CreatePostDTO): void {
    if (!this.postId) return;

    this.isSubmitting$.next(true);
    this.error$.next(null);

    this.postService
      .updatePost(this.postId, post)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (updatedPost) => {
          this.isSubmitting$.next(false);
          this.snackBar.open('Post updated successfully!', 'Close', {
            duration: 3000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
          });
          this.router.navigate(['/posts', this.postId]);
        },
        error: (err) => {
          this.isSubmitting$.next(false);
          this.error$.next('Failed to update post. Please try again later.');
          this.snackBar.open(
            err?.error?.message || 'Failed to update post. Please try again later.',
            'Close',
            { duration: 3000, horizontalPosition: 'center', verticalPosition: 'top' },
          );
        },
      });
  }

  onReset(): void {
    this.postForm.resetForm();
    const post = this.post$.value;
    if (post) {
      this.router.navigate(['/posts', post.id]);
    } else {
      this.router.navigate(['/posts']);
    }
  }

  goBack(): void {
    const post = this.post$.value;
    if (post) {
      this.router.navigate(['/posts', post.id]);
    } else {
      this.router.navigate(['/posts']);
    }
  }
}
