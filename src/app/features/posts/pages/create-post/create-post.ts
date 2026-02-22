import { Component, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Posts } from '../../services/posts';
import { Auth } from '../../../../core/services';
import { CreatePostDTO, User } from '../../../../core/models';
import { BehaviorSubject, Observable } from 'rxjs';
import { PostForm } from '../../components/post-form/post-form';

@Component({
  selector: 'app-create-post',
  standalone: false,
  templateUrl: './create-post.html',
  styleUrl: './create-post.scss',
})
export class CreatePost {
  isSubmitting$ = new BehaviorSubject<boolean>(false);
  currentUser$: Observable<User | null>;

  @ViewChild(PostForm) postForm!: PostForm;

  constructor(
    private postsService: Posts,
    private router: Router,
    private snackBar: MatSnackBar,
    private authService: Auth
  ) {
    this.currentUser$ = this.authService.currentUser$;
  }

  onSubmit(post: CreatePostDTO): void {

    this.isSubmitting$.next(true);

    this.postsService.createPost(post).subscribe({
      next: (createdPost) => {
        this.isSubmitting$.next(false);
        this.snackBar.open('Post created successfully!', 'Close', {
          duration: 3000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
        });
        this.router.navigate(['/posts']);
      },
      error: (error) => {
        this.isSubmitting$.next(false);
        console.error('Error creating post:', error);
        // this.snackBar.open(
        //   error.error?.message || 'Failed to create post. Please try again.',
        //   'Close',
        //   {
        //     duration: 5000,
        //     horizontalPosition: 'center',
        //     verticalPosition: 'top',
        //   }
        // );
      },
    });
  }

  goBack(): void {
    this.router.navigate(['/posts']);
  }

  onReset(): void {
    this.postForm.resetForm();
  }
}
