import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LikeButton } from './components/like-button/like-button';
import { LikesList } from './components/likes-list/likes-list';
import { SharedModule } from '../../shared/shared-module';



@NgModule({
  declarations: [
    LikeButton,
    LikesList
  ],
  imports: [
    CommonModule,
    SharedModule
  ],
  exports: [
    LikeButton,
    LikesList
  ]
})
export class LikesModule { }
