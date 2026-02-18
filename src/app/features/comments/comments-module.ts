import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CommentForm } from './components/comment-form/comment-form';
import { SharedModule } from '../../shared/shared-module';
import { CommentList } from './components/comment-list/comment-list';



@NgModule({
  declarations: [
    CommentForm,
    CommentList
  ],
  imports: [
    CommonModule,
    SharedModule
  ],
  exports: [
    CommentForm,
    CommentList
  ]
})
export class CommentsModule { }
