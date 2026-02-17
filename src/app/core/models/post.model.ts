import { User } from './user.model';

export type PermissionLevel = 'public' | 'authenticated' | 'team' | 'author';
export type WritePermission = 'author' | 'team';

export interface Post {
  id: number;
  title: string;
  content: string;
  excerpt: string;
  author: User;
  read_permission: PermissionLevel;
  write_permission: WritePermission;
  likes_count: number;
  comments_count: number;
  created_at: string;
  updated_at: string;
  is_liked?: boolean;
}

export interface PostListResponse {
  results: Post[];
  count: number;
  next: string | null;
  previous: string | null;
}

export type CreatePostDTO = Pick<
  Post,
  'title' | 'content' | 'read_permission' | 'write_permission'
>;

export interface UpdatePostDTO extends Partial<CreatePostDTO> {}
