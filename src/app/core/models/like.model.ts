import { User } from "./user.model";

export interface Like {
  id: number;
  user: User;
  post: number;
  created_at: string;
}

export interface LikeResponse {
  detail: string;
  liked: boolean;
  likes_count: number;
}
