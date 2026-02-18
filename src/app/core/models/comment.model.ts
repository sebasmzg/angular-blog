import { User } from './user.model';

export interface Comment {
  id: number;
  user: User;
  post_id: number;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface CreateCommentDTO {
  post: number;
  content: string;
};

export interface CommentListResponse {
  comments_count: number;
  count:          number;
  total_pages:    number;
  current_page:   number;
  next:           string | null;
  previous:       string | null;
  results:        Comment[];
}

export interface UpdateCommentDTO {
  content: string;
}
