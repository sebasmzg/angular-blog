import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  // { path: '', component: PostListPageComponent },
  // { path: 'create', component: PostCreatePageComponent },
  // { path: ':id', component: PostDetailPageComponent },
  // { path: ':id/edit', component: PostEditPageComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PostsRoutingModule {}
