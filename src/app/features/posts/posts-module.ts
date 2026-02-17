import { NgModule, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { PostsRoutingModule } from './posts-routing-module';
import { PostCard } from './components/post-card/post-card';
import { PostList } from './pages/post-list/post-list';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { SharedModule } from '../../shared/shared-module';
import { LikesModule } from '../likes/likes-module';
import { CommentsModule } from '../comments/comments-module';
import { PostDetail } from './pages/post-detail/post-detail';

@NgModule({
  declarations: [PostCard, PostList, PostDetail],
  imports: [
    CommonModule,
    PostsRoutingModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatFormFieldModule,
    MatSnackBarModule,
    SharedModule,
    LikesModule,
    CommentsModule
  ],
})
export class PostsModule {}
