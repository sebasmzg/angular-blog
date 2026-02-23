import { Component, Input } from '@angular/core';
import { Comment } from '../../../../core/models';

@Component({
  selector: 'app-comment-list',
  standalone: false,
  templateUrl: './comment-list.html',
  styleUrl: './comment-list.scss',
})
export class CommentList {
  @Input() comments: Comment[] = [];
  @Input() isLoading: boolean = false;

  trackByCommentId(index: number, comment: Comment): number {
  return comment.id;
}
}
