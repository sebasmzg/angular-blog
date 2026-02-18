import { Post, PostListResponse } from '../../core/models';
import { mockUsers } from './user.fixtures';

export const mockPosts: Post[] = [
  {
    id: 1,
    title: 'Test Post 1',
    content: 'Content 1',
    excerpt: 'Excerpt 1',
    read_permission: 'public',
    write_permission: 'author',
    author: mockUsers[0],
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    likes_count: 5,
    comments_count: 2,
  },
  {
    id: 2,
    title: 'Test Post 2',
    content: 'Content 2',
    excerpt: 'Excerpt 2',
    read_permission: 'team',
    write_permission: 'author',
    author: mockUsers[1],
    created_at: '2024-01-02T00:00:00Z',
    updated_at: '2024-01-02T00:00:00Z',
    likes_count: 3,
    comments_count: 0,
  },
  {
    id: 3,
    title: 'Test Post 3',
    content: 'Content 3',
    excerpt: 'Excerpt 3',
    read_permission: 'author',
    write_permission: 'author',
    author: mockUsers[2],
    created_at: '2024-01-03T00:00:00Z',
    updated_at: '2024-01-03T00:00:00Z',
    likes_count: 10,
    comments_count: 5,
  },
];

/**
 * Factory para crear posts custom
 * @example
 * const teamPost = createMockPost({ read_permission: 'team' });
 */
export function createMockPost(overrides: Partial<Post> = {}): Post {
  return {
    id: 1,
    title: 'Test Post',
    content: 'Test Content',
    excerpt: 'Test Excerpt',
    read_permission: 'public',
    write_permission: 'author',
    author: mockUsers[0],
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    likes_count: 0,
    comments_count: 0,
    ...overrides,
  };
}

/**
 * Factory para crear PostListResponse
 * @example
 * const response = createMockPostListResponse(mockPosts, 50);
 */
export function createMockPostListResponse(
  posts: Post[] = mockPosts,
  count?: number
): PostListResponse {
  return {
    results: posts,
    count: count ?? posts.length,
    next: null,
    previous: null,
  };
}

// Posts por permisos (casos comunes de testing)
export const mockPublicPost = createMockPost({ 
  id: 10,
  read_permission: 'public',
  title: 'Public Post'
});

export const mockTeamPost = createMockPost({ 
  id: 11,
  read_permission: 'team',
  title: 'Team Post'
});

export const mockAuthorPost = createMockPost({ 
  id: 12,
  read_permission: 'author',
  title: 'Author Only Post'
});
