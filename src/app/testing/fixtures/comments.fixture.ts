import { Comment, CommentListResponse, CreateCommentDTO, UpdateCommentDTO } from "../../core/models"
import { createMockUser } from "./user.fixtures"

const mockUser = createMockUser();

export function createMockComment(overrides?: Partial<Comment>): Comment {
  return {
    id: 1,
    post_id: 1,
    user: mockUser,
    content: 'This is a mock comment.',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...overrides,
  }
}

export function createMockComments(count: number = 3): Comment[] {
  return Array.from({ length: count }, (_, index) =>
    createMockComment({
      id: index + 1,
      content: `Test comment number ${index + 1}`,
      created_at: new Date(Date.now() - (count - index) * 3600000).toISOString(), // 1 hour apart
      updated_at: new Date(Date.now() - (count - index) * 3600000).toISOString(),
    })
  );
}

export function createMockCreateCommentDTO(
  overrides?: Partial<CreateCommentDTO>
): CreateCommentDTO {
  return {
    post: 1,
    content: 'This is a new comment',
    ...overrides,
  };
}

export function createMockUpdateCommentDTO(
  overrides?: Partial<UpdateCommentDTO>
): UpdateCommentDTO {
  return {
    content: 'This is an updated comment',
    ...overrides,
  };
}

export function createMockCommentListResponse(
  overrides?: Partial<CommentListResponse>
): CommentListResponse {
  const results = createMockComments(3);
  return {
    comments_count: results.length,
    count: results.length,
    total_pages: 1,
    current_page: 1,
    next: null,
    previous: null,
    results,
    ...overrides,
  };
}
