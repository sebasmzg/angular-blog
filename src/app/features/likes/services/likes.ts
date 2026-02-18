import { Injectable } from '@angular/core';
import { Api } from '../../../core/services';
import { Observable } from 'rxjs';
import { LikeListResponse } from '../../../core/models';

@Injectable({
  providedIn: 'root',
})
export class LikeService {
  constructor(private apiService: Api) {}

  /**
   * Toggle like on a post
   * @param postId - The post ID
   * @returns Observable with like status
   */
  toggleLike(postId: number): Observable<{ liked: boolean }> {
    return this.apiService.post<{ liked: boolean }>(`/posts/${postId}/like/`, {});
  }

  /**
   * Get list of likes for a post
   * @param postId - The post ID
   * @param page - Page number (default: 1)
   * @param pageSize - Number of items per page (default: 15)
   * @returns Observable with paginated likes
   */
  getLikes(postId: number, page: number = 1, pageSize: number = 15): Observable<LikeListResponse> {
    return this.apiService.get<LikeListResponse>(`/posts/${postId}/likes/`, {
      page: page.toString(),
      page_size: pageSize.toString(),
    });
  }
}
