# Blog

A modern blogging platform built with Angular 21 with NgModule-based architecture that allows users to create, read, like, and comment on blog posts. The application features a clean interface with user authentication, post management, and interactive features like likes and comments.

## Features

- **User Authentication**: Register and login with email and password
- **Create Posts**: Rich text editor for creating blog posts with title and content
- **Edit Posts**: Update existing posts (author only)
- **Browse Posts**: View all posts in a paginated list with search functionality
- **Like Posts**: Interact with posts by giving likes (with user list)
- **Comment System**: Add comments to posts with pagination support
- **User Profiles**: View user information and their posts/likes
- **Responsive Design**: Works on desktop and mobile devices

## Tech Stack

- **Frontend**: Angular 21 with NgModule-based architecture
- **Testing**: Vitest with Jasmine spies
- **UI Components**: Angular Material 21
- **Rich Text Editor**: ngx-quill (Quill v2)
- **State Management**: RxJS BehaviorSubjects
- **HTTP Client**: Angular HttpClient with interceptors
- **Backend**: Django REST API (separate repository)
- **Containerization**: Docker & Docker Compose

## Quick Start

### Prerequisites

- Docker and Docker Compose
- Node.js 18+ (for local development with ng.sh)
- Backend API running at `http://localhost:8000`

### Running the Application

```bash
# Start the frontend container (if not running)
docker-compose up -d frontend

# Access the application
# Open http://localhost:4200
```

The application will redirect to `/posts` by default.

### Docker Environment

This project runs entirely inside Docker containers. All Angular CLI commands should be executed using the provided `ng.sh` script, which runs `ng` inside the Docker container.

```bash
# Quick Reference
./ng.sh serve          # Start dev server (http://localhost:4200)
./ng.sh build          # Build for production
./ng.sh test           # Run unit tests
./ng.sh test --watch   # Run tests in watch mode
./ng.sh test --coverage# Run tests with coverage
./ng.sh generate      # Generate components, services, etc.
./ng.sh lint          # Run linter
```

## Project Structure

```
src/
├── app/
│   ├── core/                          # Core functionality
│   │   ├── config/                    # Configuration (quill, etc.)
│   │   ├── guards/                    # Route guards
│   │   │   ├── auth-guard.ts         # Protects authenticated routes
│   │   │   └── post-edit-guard.ts    # Protects post edit routes
│   │   ├── interceptors/              # HTTP interceptors
│   │   │   ├── auth-interceptor.ts   # Adds JWT token to requests
│   │   │   └── error-interceptor.ts  # Handles API errors
│   │   ├── models/                    # TypeScript interfaces
│   │   │   ├── user.model.ts
│   │   │   ├── post.model.ts
│   │   │   ├── comment.model.ts
│   │   │   ├── like.model.ts
│   │   │   └── team.model.ts
│   │   ├── pages/                     # Core pages
│   │   │   └── not-found/            # 404 page
│   │   └── services/                  # Singleton services
│   │       ├── api.ts                 # Base HTTP service
│   │       ├── auth.ts                # Authentication service
│   │       ├── notification.ts        # Toast/confirm dialogs
│   │       └── storage.ts             # Local storage service
│   │
│   ├── features/                      # Feature modules (lazy-loaded)
│   │   ├── auth/                      # Authentication module
│   │   │   ├── login/                 # Login page
│   │   │   └── register/              # Registration page
│   │   │
│   │   ├── posts/                      # Posts module
│   │   │   ├── components/
│   │   │   │   └── post-card/         # Post preview card
│   │   │   ├── pages/
│   │   │   │   ├── post-list/         # All posts (paginated)
│   │   │   │   ├── post-detail/       # Single post view
│   │   │   │   ├── create-post/       # Create new post
│   │   │   │   └── edit-post/         # Edit existing post
│   │   │   ├── services/
│   │   │   │   └── posts.ts           # Posts API service
│   │   │   └── post-form/             # Reusable post form
│   │   │
│   │   ├── likes/                      # Likes module
│   │   │   ├── components/
│   │   │   │   ├── like-button/       # Like/unlike button
│   │   │   │   └── likes-list/        # List of users who liked
│   │   │   └── services/
│   │   │       └── likes.ts           # Likes API service
│   │   │
│   │   └── comments/                  # Comments module
│   │       ├── components/
│   │       │   ├── comment-list/      # Comments list
│   │       │   └── comment-form/      # Add comment form
│   │       └── services/
│   │           └── comments.ts        # Comments API service
│   │
│   │
│   ├── shared/                        # Shared module
│   │   ├── components/
│   │   │   ├── confirm-dialog/        # Confirmation modal
│   │   │   ├── dynamic-form/          # Generic form builder
│   │   │   ├── fab-button/            # Floating action button
│   │   │   ├── navbar/                # Top navigation bar
│   │   │   └── pagination/            # Pagination controls
│   │   ├── models/                    # Shared models
│   │   ├── validators/                # Custom form validators
│   │   └── utils/                     # Utility functions
│   │
│   ├── testing/                        # Testing utilities
│   │   └── fixtures/                  # Mock data factories
│   │       ├── post.fixtures.ts
│   │       ├── user.fixtures.ts
│   │       ├── comment.fixtures.ts
│   │       ├── like.fixtures.ts
│   │       └── team.fixtures.ts
│   │
│   ├── app-module.ts                  # Root module
│   ├── app-routing-module.ts          # Root routing
│   └── app.ts                         # Root component
│
├── assets/                             # Static assets (images, etc.)
├── environments/                       # Environment configs
│   ├── environment.ts                 # Production config
│   └── environment.development.ts     # Development config
└── main.ts                            # Application entry point
```

## Application Routes

| Path              | Component             | Description         | Access        |
| ----------------- | --------------------- | ------------------- | ------------- |
| `/`               | Redirects to `/posts` |                     | Public        |
| `/auth/login`     | Login                 | User login form     | Public        |
| `/auth/register`  | Register              | User registration   | Public        |
| `/posts`          | PostList              | Paginated post list | Public        |
| `/posts/create`   | CreatePost            | Create new post     | Auth          |
| `/posts/:id`      | PostDetail            | View single post    | Public        |
| `/posts/:id/edit` | EditPost              | Edit post           | Auth (author) |
| `**`              | NotFound              | 404 page            | Public        |

## API Configuration

The application communicates with a Django REST API. The API URL is configured via environment files:

```typescript
// src/environments/environment.ts
export const environment = {
  production: false,
  apiUrl: '/api', // Proxied to localhost:8000
};
```

### API Proxy

During development, requests to `/api` are proxied to `http://localhost:8000` via `proxy.config.json`.

## Testing

This project uses [Vitest](https://vitest.dev/) as the test runner, which provides a faster and more modern testing experience.

### Running Tests

```bash
# Run all tests once
./ng.sh test

# Run tests in watch mode (recommended for development)
./ng.sh test --watch

# Run tests with coverage report
./ng.sh test --coverage

# Run a specific test file
./ng.sh test --include="**/post-card.spec.ts"
```

### Test Configuration

- **Test Setup**: `src/test.ts` configures the Angular testing environment
- **Spec Patterns**: Each component/service has a corresponding `.spec.ts` file

### Testing Patterns

This project follows several key testing patterns:

- **Component Testing**: Each component has a `.spec.ts` file in the same directory
- **Service Testing**: Services use `HttpTestingModule` for HTTP mocking
- **Fixtures**: Reusable mock data factories in `src/app/testing/fixtures/`

### Handling External Components

When testing components that use Angular Material or third-party libraries (like ngx-quill), use `CUSTOM_ELEMENTS_SCHEMA`:

```typescript
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

@Component({
  // ... component configuration
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
class MyComponentTests {}
```

### Notification Service Mocking

Components use `NotificationService` for user feedback. Mock it in tests:

```typescript
const notificationService = jasmine.createSpyObj('NotificationService', ['show', 'confirm']);
notificationService.show.and.returnValue(of(undefined));
notificationService.confirm.and.returnValue(of(true));
```

### Async Testing

Use `waitForAsync` from `@angular/core/testing` for async operations:

```typescript
it('should load posts', waitForAsync(() => {
  component.loadPosts();
  // assertions...
}));
```

## Fixtures

Testing fixtures provide reusable mock data factories for consistent tests.

### Available Fixtures

| Fixture                         | Description                     |
| ------------------------------- | ------------------------------- |
| `createMockPost(overrides?)`    | Creates a mock blog post        |
| `createMockUser(overrides?)`    | Creates a mock user             |
| `createMockComment(overrides?)` | Creates a mock comment          |
| `createMockLike(overrides?)`    | Creates a mock like             |
| `createMockLikes(overrides?)`   | Creates a mock likes response   |
| `mockUsers`                     | Pre-defined array of mock users |

### Using Fixtures

```typescript
import { createMockPost, mockUsers } from '@src/app/testing/fixtures';

describe('MyComponent', () => {
  it('should display post title', () => {
    const post = createMockPost({ title: 'Test Post' });
    // Use the mock
  });

  it('should work with multiple users', () => {
    const users = mockUsers;
    // Use pre-defined users
  });
});
```

## Seed Data Script

Populate the database with test data for testing pagination and interactions.

### Quick Start

```bash
npm run seed
```

### Prerequisites

- Backend API running at `http://localhost:8000`
- At least 2 existing posts in the database
- Docker containers running

### What It Does

1. Creates 25 test users (`user1@blog.com` - `user25@blog.com`)
2. Generates likes on posts (for testing pagination)
3. Creates comments on posts (for testing comment pagination)

## Guards & Interceptors

### Auth Guard (`auth-guard.ts`)

Protects routes that require authentication. Redirects to `/auth/login` if not authenticated.

### Post Edit Guard (`post-edit-guard.ts`)

Ensures only user with permissions can edit their posts.

### Auth Interceptor (`auth-interceptor.ts`)

Automatically adds token from localStorage to all API requests.

### Error Interceptor (`error-interceptor.ts`)

Handles API errors globally, showing notification toasts for user feedback.

## Scripts

| Script                | Description                      |
| --------------------- | -------------------------------- |
| `./ng.sh serve`       | Start development server         |
| `./ng.sh build`       | Build for production             |
| `./ng.sh test`        | Run unit tests                   |
| `./ng.sh lint`        | Run ESLint                       |
| `npm run seed`        | Populate database with test data |
| `npm run start:proxy` | Start with proxy configuration   |

## Environment Variables

No environment variables are required for the frontend. The API is accessed via proxy or direct URL depending on the environment configuration.

## Additional Resources

- [Angular CLI](https://angular.dev/tools/cli)
- [Angular Material](https://material.angular.io/)
- [Vitest Documentation](https://vitest.dev/)
- [ngx-quill Documentation](https://github.com/ngx-quill/ngx-quill)

## License

This project is for educational purposes.
