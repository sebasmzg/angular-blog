import { User } from "./user.model";

export interface Comment {
  id: number;
  user: User;
  post: number;
  content: string;
  created_at: string;
  updated_at: string;
}

export type CreateCommentDTO = Pick<Comment, 'content'>;
