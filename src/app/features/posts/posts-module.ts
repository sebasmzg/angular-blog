import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { PostsRoutingModule } from './posts-routing-module';
import { PostCard } from './components/post-card/post-card';


@NgModule({
  declarations: [
    PostCard
  ],
  imports: [
    CommonModule,
    PostsRoutingModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
  ]
})
export class PostsModule { }
