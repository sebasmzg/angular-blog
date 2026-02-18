import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-like-button',
  standalone: false,
  templateUrl: './like-button.html',
  styleUrl: './like-button.scss',
})
export class LikeButton {
  @Input() postId!: number;
  @Input() likesCount: number = 0;
  @Input() isLiked: boolean = false;
  @Input() isAuthenticated: boolean = false;

  @Output() likeToggled: EventEmitter<number> = new EventEmitter<number>();
  @Output() likesCountClick: EventEmitter<number> = new EventEmitter<number>();

  /**
   * Handles like button click
   * Emits event to parent (SMART component) to handle the logic
   */
  onLikeClick(): void {
    if(!this.isAuthenticated) {
      // Parent should handle authentication check and show snackbar
      // This is a DUMB component, just emit the event
      this.likeToggled.emit(this.postId);
      return;
    }
    this.likeToggled.emit(this.postId);
  }

  /**
   * Handles click on likes count
   * Opens modal with list of users who liked
   */
  onLikesCountClick(): void {
    this.likesCountClick.emit(this.postId);
  }

}
