import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import {
  BehaviorSubject,
  debounceTime,
  distinctUntilChanged,
  Observable,
  Subject,
  takeUntil,
  tap,
} from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';

import { Router } from '@angular/router';
import { Post, PostListResponse, User } from '../../../../core/models';
import { Posts } from '../../services/posts';
import { Auth } from '../../../../core/services';
import { LikeService } from '../../../likes/services/likes';
import { MatDialog } from '@angular/material/dialog';
import { LikesList } from '../../../likes/components/likes-list/likes-list';
import { Notification } from '../../../../core/services/notification';

@Component({
  selector: 'app-post-list',
  standalone: false,
  templateUrl: './post-list.html',
  styleUrl: './post-list.scss',
})
export class PostList implements OnInit, OnDestroy {
  posts$ = new BehaviorSubject<Post[]>([]);
  loading$ = new BehaviorSubject<boolean>(false);
  currentPage$ = new BehaviorSubject<number>(1);
  totalPosts$ = new BehaviorSubject<number>(0);
  pageSize = 10;
  error$ = new BehaviorSubject<string | null>(null);

  currentUser$: Observable<User | null>;

  searchControl = new FormControl('');
  private destroy$ = new Subject<void>();

  constructor(
    private postsService: Posts,
    private authService: Auth,
    private router: Router,
    private likesService: LikeService,

    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    private notification: Notification,
  ) {
    this.currentUser$ = this.authService.currentUser$;
  }

  ngOnInit(): void {
    this.setupSearch();
    this.loadPosts();
    this.setupAuthListener();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  

  private setupAuthListener(): void {
    this.authService.currentUser$
      .pipe(
        distinctUntilChanged((prev, curr) => {
          return (prev == null && curr == null) || (prev !== null && curr !== null);
        }),
        takeUntil(this.destroy$),
      )
      .subscribe(() => {
        this.currentPage$.next(1);
        this.loadPosts(this.searchControl.value || undefined);
      });
  }

  private setupSearch(): void {
    this.searchControl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe((query) => {
        this.currentPage$.next(1);
        this.loadPosts(query || undefined);
      });
  }

  loadPosts(search?: string): void {
    this.loading$.next(true);
    this.error$.next(null);
    setTimeout(() => {
      this.postsService
        .getPosts(this.currentPage$.value, this.pageSize, search)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (response: PostListResponse) => {
            this.posts$.next(response.results);
            this.totalPosts$.next(response.count);
            this.loading$.next(false);
          },
          error: (err) => {
            this.error$.next('Error loading posts. Please try again.');
            this.loading$.next(false);
            console.error('Error loading posts:', err);
          },
        });
    }, 250);
  }

  onPageChange(page: number): void {
    this.currentPage$.next(page);
    this.loadPosts(this.searchControl.value || undefined);
  }

  onLikeToggled(postId: number): void {
    if (!this.authService.isAuthenticated()) {
      this.snackBar.open('You must be logged in to like posts.', 'Close', {
        duration: 3000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
      });
      return;
    }
    this.likesService
      .toggleLike(postId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          const currentPosts = this.posts$.value;
          const updatedPosts = currentPosts.map((post) => {
            if (post.id === postId) {
              return {
                ...post,
                is_liked: response.liked,
                likes_count: response.liked ? post.likes_count + 1 : post.likes_count - 1,
              };
            }
            return post;
          });
          this.posts$.next(updatedPosts);

          this.snackBar.open(response.liked ? 'Post liked!' : 'Post unliked!', 'Close', {
            duration: 2000,
          });
        },
        error: (err) => {
          console.error('Error toggling like:', err);
          this.snackBar.open('Error toggling like. Please try again.', 'Close', {
            duration: 3000,
          });
        },
      });
  }

  onLikesCountClick(postId: number): void {
    this.dialog.open(LikesList, {
      width: '500px',
      data: { postId },
    });
  }

  onComment(postId: number): void {
    this.router.navigate(['/posts', postId]);
  }

  onCreatePost(): void {
    this.router.navigate(['/posts/create']);
  }

  onEdit(postId: number): void {
    this.router.navigate(['/posts', postId, 'edit']);
  }

  onDelete(postId: number): void {
    this.notification
      .confirm('Are you sure you want to delete this post?', 'This action cannot be undone.')
      .subscribe((confirmed) => {
        if (confirmed) {
          this.postsService
            .deletePost(postId)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
              next: () => {
                this.loadPosts(this.searchControl.value || undefined);
              },
              error: (err) => {
                this.error$.next('Error deleting post. Please try again.');
                console.error('Error deleting post:', err);
              },
            });
        }
      });
  }

  canEditPost(post: Post): boolean {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return false;

    if (post.author.id === currentUser.id || currentUser.is_staff) return true;

    if (post.write_permission === 'team' && post.author.team?.id === currentUser.team?.id)
      return true;

    return false;
  }

  canDeletePost(post: Post): boolean {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return false;

    if (post.author.id === currentUser.id || currentUser.is_staff) return true;

    if (post.write_permission === 'team' && post.author.team?.id === currentUser.team?.id)
      return true;

    return false;
  }

  get isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }

  get totalPages(): number {
    return Math.ceil(this.totalPosts$.getValue() / this.pageSize);
  }

  get pages(): number[] {
    const pages: number[] = [];
    for (let i = 1; i <= this.totalPages; i++) {
      pages.push(i);
    }
    return pages;
  }

  get currentPage(): number {
    return this.currentPage$.getValue();
  }

  get totalPosts(): number {
    return this.totalPosts$.getValue();
  }
}
