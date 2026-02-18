import { User } from "./user.model";

export interface Like {
  id: number;
  user: User;
  post: LikedPost;
  created_at: string;
}

export interface LikeListResponse {
  current_page: number;
  total_pages:  number;
  total_count:  number;
  next: string | null;
  previous: string | null;
  results: Like[];
}

export interface LikedPost {
  id:    number;
  title: string;
}

