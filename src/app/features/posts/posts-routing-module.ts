import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PostList } from './pages/post-list/post-list';
import { PostDetail } from './pages/post-detail/post-detail';
import { CreatePost } from './pages/create-post/create-post';
import { EditPost } from './pages/edit-post/edit-post';

const routes: Routes = [
  { path: '', component: PostList },
  { path: ':id', component: PostDetail },
  { path: 'create', component: CreatePost },
  { path: ':id/edit', component: EditPost }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PostsRoutingModule {}
