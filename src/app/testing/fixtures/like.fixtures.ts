import { Like, LikedPost, LikeListResponse } from "../../core/models";
import { createMockUser } from "./user.fixtures";

export function createMockLike(overrides?: Partial<Like>): Like {
  return {
    id: 1,
    post: creatMockLikedPost(),
    user: createMockUser(),
    created_at: new Date().toISOString(),
    ...overrides,
  }
}

export function creatMockLikedPost(overrides?: LikedPost): LikedPost {
  return {
    id: 1,
    title: "Mock Post Title",
    ...overrides,
  }
}

export function createMockLikes(count: number = 5): Like[] {
  return Array.from({ length: count }, (_, index) =>
    createMockLike({
      id: index + 1,
      user: createMockUser({
        id: index + 3,
        email: `liker${index + 1}@example.com`
      }),
      created_at: new Date(Date.now() - (count - index) * 1800000).toISOString(), // 30 min apart
    })
  );
}

export function createMockLikeListResponse(
  overrides?: Partial<LikeListResponse>
): LikeListResponse {
  const results = createMockLikes(5);
  return {
    total_count: results.length,
    current_page: 1,
    total_pages: 1,
    next: null,
    previous: null,
    results,
    ...overrides,
  };
}

