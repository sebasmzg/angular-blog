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
import { CreatePost } from './pages/create-post/create-post';
import { EditPost } from './pages/edit-post/edit-post';
import { FabButton } from '../../shared/components/fab-button/fab-button';

@NgModule({
  declarations: [PostCard, PostList, PostDetail, CreatePost, EditPost],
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
    CommentsModule,
  ],
})
export class PostsModule {}
