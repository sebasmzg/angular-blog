import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PostList } from './pages/post-list/post-list';

const routes: Routes = [
  { path: '', component: PostList },
  // { path: 'create', component: PostCreatePageComponent },
  // { path: ':id', component: PostDetailPageComponent },
  // { path: ':id/edit', component: PostEditPageComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PostsRoutingModule {}
