import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PostList } from './pages/post-list/post-list';
import { PostDetail } from './pages/post-detail/post-detail';

const routes: Routes = [
  { path: '', component: PostList },
  { path: ':id', component: PostDetail },
  // { path: 'create', component: PostCreatePageComponent },
  // { path: ':id/edit', component: PostEditPageComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PostsRoutingModule {}
