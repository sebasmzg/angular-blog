import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CommentForm } from './components/comment-form/comment-form';
import { SharedModule } from '../../shared/shared-module';



@NgModule({
  declarations: [
    CommentForm
  ],
  imports: [
    CommonModule,
    SharedModule
  ],
  exports: [
    CommentForm
  ]
})
export class CommentsModule { }
