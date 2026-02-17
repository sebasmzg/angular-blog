import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Inject,
  inject,
  Input,
  OnInit,
  Output,
} from '@angular/core';
import { LikeService } from '../../services/likes';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Like } from '../../../../core/models';

interface LikesListDialogData {
  postId: number;
}

@Component({
  selector: 'app-likes-list',
  standalone: false,
  templateUrl: './likes-list.html',
  styleUrl: './likes-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LikesList implements OnInit {
  likes: Like[] = [];
  isLoading: boolean = true;
  currentPage: number = 1;
  totalPages: number = 1;
  totalLikes: number = 0;
  pageSize: number = 20;
  hasNext: boolean = false;
  hasPrevious: boolean = false;

  constructor(
    private likeService: LikeService,
    public dialogRef: MatDialogRef<LikesList>,
    @Inject(MAT_DIALOG_DATA) public data: LikesListDialogData,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.loadLikes();
  }

  loadLikes(): void {
    this.isLoading = true;
    this.likeService.getLikes(this.data.postId, this.currentPage, this.pageSize).subscribe({
      next: (response) => {
        console.log(response);

        this.likes = response.results;
        this.totalLikes = response.total_count;
        this.hasNext = response.next !== null;
        this.hasPrevious = response.previous !== null;
        this.totalPages = response.total_pages;
        this.currentPage = response.current_page;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.isLoading = false;
        this.cdr.markForCheck();
        console.error('Error loading likes:', error);
      },
    });
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadLikes();
  }

  onClose(): void {
    this.dialogRef.close();
  }
}
