import { Injectable } from '@angular/core';
import { Api } from '../../../core/services';
import { Comment, CommentListResponse, CreateCommentDTO, UpdateCommentDTO } from '../../../core/models';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CommentsService {
  constructor(private apiService: Api) {}

  /**
   * Get list of comments for a post
   * @param postId - The post ID
   * @param page - Page number (default: 1)
   * @param pageSize - Number of items per page (default: 5)
   * @returns Observable with paginated comments
   */
  getComments(postId: number, page: number = 1, pageSize: number = 5): Observable<CommentListResponse> {
    return this.apiService.get(`/posts/${postId}/comments/`, {
      page: page.toString(),
      page_size: pageSize.toString(),
    });
  }

  createComment(data: CreateCommentDTO): Observable<Comment> {
    return this.apiService.post(`/posts/${data.post}/comments/`, {
      content: data.content,
    });
  }

  updateComment(
    postId: number,
    commentId: number,
    data: UpdateCommentDTO
  ): Observable<Comment> {
    return this.apiService.patch<Comment>(
      `posts/${postId}/comments/${commentId}/`,
      data
    );
  }

  /**
   * Delete a comment
   * @param commentId - The comment ID
   * @param postId - The post ID
   * @returns Observable<void>
   */
  deleteComment(postId: number, commentId: number): Observable<void> {
    return this.apiService.delete<void>(`/posts/${postId}/comments/${commentId}/`);
  }
}
