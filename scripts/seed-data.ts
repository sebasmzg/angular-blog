/**
 * Seed Data Script
 * 
 * This script populates the database with test users, likes, and comments
 * to test pagination and real-world scenarios.
 * 
 * What it does:
 * 1. Creates 25 users (user1@blog.com ... user25@blog.com)
 * 2. First 15 users like 2 specific posts (for testing likes pagination)
 * 3. All 25 users comment on 1 specific post (for testing comments pagination)
 * 
 * Usage:
 *   npm run seed
 * 
 * Requirements:
 * - Backend API running on http://localhost:8000
 * - At least 2 posts must exist in the database
 */

interface User {
  id: number;
  email: string;
  token: string;
}

interface Post {
  id: number;
  title: string;
}

// Configuration
const API_BASE_URL = 'http://localhost:8000/api';
const TOTAL_USERS = 25;
const USERS_TO_LIKE = 15; // First 15 users will like posts
const POST_ID_FOR_LIKES_1 = 2; // First post to receive likes
const POST_ID_FOR_LIKES_2 = 3; // Second post to receive likes
const POST_ID_FOR_COMMENTS = 2; // Post to receive all comments

// Helper function to make HTTP requests
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`API request failed: ${response.status} - ${error}`);
  }

  return response.json();
}

// Step 1: Create users
async function createUsers(): Promise<User[]> {
  console.log('📝 Creating 25 users...');
  const users: User[] = [];

  for (let i = 1; i <= TOTAL_USERS; i++) {
    const email = `user${i}@blog.com`;
    const password = `User${i}pass123`;

    try {
      // Try to register user (skip if already exists)
      try {
        await apiRequest('/register/', {
          method: 'POST',
          body: JSON.stringify({
            email,
            password,
            first_name: `User`,
            last_name: `${i}`,
          }),
        });
        console.log(`  ➕ Registered user ${i}/25: ${email}`);
      } catch (registerError: any) {
        if (registerError.message.includes('already exists')) {
          console.log(`  ⏭️  User already exists ${i}/25: ${email}`);
        } else {
          throw registerError;
        }
      }

      // Login to get token
      const loginResponse = await apiRequest<{ token: string; user: { id: number; email: string } }>(
        '/login/',
        {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        }
      );

      users.push({
        id: loginResponse.user.id,
        email: loginResponse.user.email,
        token: loginResponse.token,
      });

      console.log(`  ✅ Logged in user ${i}/25: ${email}`);
    } catch (error) {
      console.error(`  ❌ Failed to process user ${email}:`, error);
    }
  }

  console.log(`\n✅ Successfully created ${users.length}/${TOTAL_USERS} users\n`);
  return users;
}

// Step 2: Get existing posts
async function getPosts(token: string): Promise<Post[]> {
  console.log('📚 Fetching existing posts...');
  
  try {
    const response = await apiRequest<{ results: Post[] }>('/posts/', {
      headers: {
        Authorization: `Token ${token}`,
      },
    });

    console.log(`✅ Found ${response.results.length} posts\n`);
    return response.results;
  } catch (error) {
    console.error('❌ Failed to fetch posts:', error);
    return [];
  }
}

// Step 3: Create likes
async function createLikes(users: User[], posts: Post[]): Promise<void> {
  console.log(`❤️  Creating likes (first ${USERS_TO_LIKE} users)...`);

  const post1 = posts.find(p => p.id === POST_ID_FOR_LIKES_1);
  const post2 = posts.find(p => p.id === POST_ID_FOR_LIKES_2);

  if (!post1 || !post2) {
    console.error(`❌ Posts ${POST_ID_FOR_LIKES_1} or ${POST_ID_FOR_LIKES_2} not found. Available posts:`, posts.map(p => p.id));
    return;
  }

  console.log(`  Liking Post #${post1.id}: "${post1.title}"`);
  console.log(`  Liking Post #${post2.id}: "${post2.title}"\n`);

  let successCount = 0;
  let errorCount = 0;

  for (let i = 0; i < USERS_TO_LIKE; i++) {
    const user = users[i];

    // Like post 1
    try {
      await apiRequest(`/posts/${post1.id}/like/`, {
        method: 'POST',
        headers: {
          Authorization: `Token ${user.token}`,
        },
      });
      successCount++;
      console.log(`  ✅ ${user.email} liked Post #${post1.id}`);
    } catch (error) {
      errorCount++;
      console.error(`  ❌ ${user.email} failed to like Post #${post1.id}`);
    }

    // Like post 2
    try {
      await apiRequest(`/posts/${post2.id}/like/`, {
        method: 'POST',
        headers: {
          Authorization: `Token ${user.token}`,
        },
      });
      successCount++;
      console.log(`  ✅ ${user.email} liked Post #${post2.id}`);
    } catch (error) {
      errorCount++;
      console.error(`  ❌ ${user.email} failed to like Post #${post2.id}`);
    }
  }

  console.log(`\n✅ Created ${successCount} likes (${errorCount} errors)\n`);
}

// Step 4: Create comments
async function createComments(users: User[], posts: Post[]): Promise<void> {
  console.log('💬 Creating comments (all 25 users)...');

  const post = posts.find(p => p.id === POST_ID_FOR_COMMENTS);

  if (!post) {
    console.error(`❌ Post ${POST_ID_FOR_COMMENTS} not found. Available posts:`, posts.map(p => p.id));
    return;
  }

  console.log(`  Commenting on Post #${post.id}: "${post.title}"\n`);

  let successCount = 0;
  let errorCount = 0;

  for (let i = 0; i < users.length; i++) {
    const user = users[i];
    const commentContent = `This is a test comment from ${user.email}. Testing pagination with real data! 🚀`;

    try {
      await apiRequest(`/posts/${post.id}/comments/`, {
        method: 'POST',
        headers: {
          Authorization: `Token ${user.token}`,
        },
        body: JSON.stringify({ content: commentContent }),
      });
      successCount++;
      console.log(`  ✅ ${user.email} commented on Post #${post.id}`);
    } catch (error) {
      errorCount++;
      console.error(`  ❌ ${user.email} failed to comment on Post #${post.id}`);
    }
  }

  console.log(`\n✅ Created ${successCount} comments (${errorCount} errors)\n`);
}

// Main execution
async function main() {
  console.log('🚀 Starting data seeding...\n');
  console.log('Configuration:');
  console.log(`  - API Base URL: ${API_BASE_URL}`);
  console.log(`  - Total Users: ${TOTAL_USERS}`);
  console.log(`  - Users to Like: ${USERS_TO_LIKE}`);
  console.log(`  - Post IDs for Likes: ${POST_ID_FOR_LIKES_1}, ${POST_ID_FOR_LIKES_2}`);
  console.log(`  - Post ID for Comments: ${POST_ID_FOR_COMMENTS}\n`);
  console.log('─'.repeat(60));
  console.log('');

  try {
    // Step 1: Create users
    const users = await createUsers();
    
    if (users.length === 0) {
      console.error('❌ No users created. Exiting...');
      process.exit(1);
    }

    // Step 2: Get posts
    const posts = await getPosts(users[0].token);
    
    if (posts.length < 2) {
      console.error('❌ Not enough posts found. Need at least 2 posts. Exiting...');
      process.exit(1);
    }

    // Step 3: Create likes
    await createLikes(users, posts);

    // Step 4: Create comments
    await createComments(users, posts);

    console.log('─'.repeat(60));
    console.log('🎉 Data seeding completed successfully!');
    console.log('');
    console.log('Summary:');
    console.log(`  - Created ${users.length} users`);
    console.log(`  - Post #${POST_ID_FOR_LIKES_1} has ~${USERS_TO_LIKE} likes`);
    console.log(`  - Post #${POST_ID_FOR_LIKES_2} has ~${USERS_TO_LIKE} likes`);
    console.log(`  - Post #${POST_ID_FOR_COMMENTS} has ~${TOTAL_USERS} comments`);
    console.log('');
    console.log('You can now test:');
    console.log(`  - Likes pagination on posts ${POST_ID_FOR_LIKES_1} and ${POST_ID_FOR_LIKES_2}`);
    console.log(`  - Comments pagination (5 per page) on post ${POST_ID_FOR_COMMENTS}`);
    console.log('');

  } catch (error) {
    console.error('❌ Fatal error during seeding:', error);
    process.exit(1);
  }
}

// Run the script
main();
