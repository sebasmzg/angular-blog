import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Post } from '../../../../core/models';
import { Router } from '@angular/router';

@Component({
  selector: 'app-post-card',
  standalone: false,
  templateUrl: './post-card.html',
  styleUrl: './post-card.scss',
})
export class PostCard {
  @Input() post!: Post;
  @Input() canEdit = false;
  @Input() canDelete = false;
  @Input() isAuthenticated = false;

  @Output() likeToggled: EventEmitter<number> = new EventEmitter<number>();
  @Output() likesCountClick: EventEmitter<number> = new EventEmitter<number>();
  @Output() comment: EventEmitter<number> = new EventEmitter<number>();
  @Output() edit: EventEmitter<number> = new EventEmitter<number>();
  @Output() delete: EventEmitter<number> = new EventEmitter<number>();

  constructor(
    private router: Router
  ){}

  onLikeToggled(postId:number):void {
    this.likeToggled.emit(postId);
  }
  onLikesCountClick(postId:number):void {
    this.likesCountClick.emit(postId);
  }

  onComment():void {
    this.comment.emit(this.post.id);
  }

  onShowMore():void {
    this.router.navigate(['/posts', this.post.id]);
  }

  onEdit():void {
    this.edit.emit(this.post.id);
  }
  onDelete():void {
    this.delete.emit(this.post.id);
  }

  get isPublic(): boolean {
    return this.post.read_permission === 'public';
  }
  get isTeam(): boolean {
    return this.post.read_permission === 'team';
  }
  get isAuthor(): boolean {
    return this.post.read_permission === 'author';
  }

  // get permissionColor(): string {
  //   switch (this.post.read_permission) {
  //     case 'public':
  //       return 'primary';
  //     case 'team':
  //       return 'accent';
  //     case 'author':
  //       return 'warn';
  //     default:
  //       return 'primary';
  //   }
  // }
}
