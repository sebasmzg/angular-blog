import { Injectable } from '@angular/core';
import { Api } from '../../../core/services';
import { Observable } from 'rxjs';
import { CreatePostDTO, Post, UpdatePostDTO } from '../../../core/models';
import { HttpParams } from '@angular/common/http';


@Injectable({
  providedIn: 'root',
})
export class Posts {
  private readonly endpoint = '/posts/';

  constructor(
    private apiService: Api
  ){ }


  getPosts(page: number = 1, page_size= 10, search?: string): Observable<Post[]>{
    let params = new HttpParams()
      .set('page', page.toString())
      .set('page_size', page_size.toString());

    if(search && search.trim()){
      params = params.set('search', search.trim());
    }

    return this.apiService.get<Post>(this.endpoint, params)
  }

  getPostById(id: number): Observable<Post>{
    return this.apiService.getById<Post>(this.endpoint, id)
  }

  createPost(post: CreatePostDTO): Observable<Post>{
    return this.apiService.post<Post>(this.endpoint, post)
  }

  updatePost(id: number, post: UpdatePostDTO):Observable<Post>{
    return this.apiService.put<Post>(`${this.endpoint}${id}/`, post);
  }

  deletePost(id: number): Observable<void> {
    return this.apiService.delete<void>(`${this.endpoint}${id}/`);
  }

  searchPosts(query: string): Observable<Post[]> {
    return this.getPosts(1, 10, query);
  }
}
