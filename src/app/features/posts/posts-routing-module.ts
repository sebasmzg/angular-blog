import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PostList } from './pages/post-list/post-list';
import { PostDetail } from './pages/post-detail/post-detail';
import { CreatePost } from './pages/create-post/create-post';
import { EditPost } from './pages/edit-post/edit-post';
import { authGuard, postEditGuard } from '../../core/guards';


const routes: Routes = [
  { path: '', component: PostList },
  { path: 'create', component: CreatePost,
    canActivate: [
    authGuard]
},
  { path: ':id/edit', component: EditPost,
    canActivate: [
    postEditGuard
  ] },
  { path: ':id', component: PostDetail },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PostsRoutingModule {}
