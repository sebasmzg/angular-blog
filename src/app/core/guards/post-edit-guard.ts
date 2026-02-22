import { CanActivateFn, Router } from '@angular/router';
import { Auth } from '../services';
import { inject } from '@angular/core/primitives/di';
import { Posts } from '../../features/posts/services/posts';
import { map } from 'rxjs/internal/operators/map';
import { catchError, of } from 'rxjs';

export const postEditGuard: CanActivateFn = (route, state) => {
  const authService = inject(Auth);
  const router = inject(Router);
  const postService = inject(Posts);

  if(!authService.isAuthenticated()){
    router.navigate(['/auth/login'])
    return false;
  }

  const postId = +route.params['id'];
  const currentUser = authService.getCurrentUser();

  if(!postId){
    router.navigate(['/posts']);
    return false;
  }

  return postService.getPostById(postId).pipe(
    map((post)=> {
      if(post.author.id === currentUser?.id){
        return true;
      }

      if(currentUser?.is_staff){
        return true;
      }

      if(post.write_permission === 'team' && post.author.team?.id === currentUser?.team?.id){
        return true;
      }

      router.navigate(['/posts', postId]);
      return false;
    }),
    catchError(()=> {
      router.navigate(['/posts', postId]);
      return of(false);
    })
  )
};
