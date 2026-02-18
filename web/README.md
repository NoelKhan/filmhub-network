# FilmHub Network - Web Application

## Overview

The web application is built with Next.js 14, TypeScript, and TailwindCSS, providing a modern, responsive, and fast user experience.

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** TailwindCSS + Shadcn/ui
- **State Management:** React Query (server state) + Zustand (client state)
- **Forms:** React Hook Form + Zod validation
- **Authentication:** NextAuth.js
- **Real-time:** Socket.io Client
- **HTTP Client:** Axios
- **Icons:** Lucide React
- **Deployment:** Vercel / Docker

## Project Structure

```
web/
├── app/                        # Next.js App Router
│   ├── (auth)/                # Auth routes (login, register)
│   │   ├── login/
│   │   ├── register/
│   │   └── layout.tsx
│   ├── (main)/                # Authenticated routes
│   │   ├── feed/              # News feed
│   │   ├── profile/[id]/      # User profiles
│   │   ├── connections/       # Network page
│   │   ├── messages/          # Messaging
│   │   ├── projects/          # Projects & casting
│   │   ├── marketplace/       # Marketplace
│   │   │   ├── services/
│   │   │   ├── equipment/
│   │   │   └── locations/
│   │   ├── notifications/
│   │   └── layout.tsx
│   ├── api/                   # API routes
│   │   ├── auth/
│   │   └── upload/
│   ├── globals.css
│   ├── layout.tsx
│   ├── page.tsx               # Landing page
│   └── providers.tsx
├── components/
│   ├── ui/                    # Shadcn UI components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── dialog.tsx
│   │   └── ...
│   ├── layout/
│   │   ├── Navbar.tsx
│   │   ├── Sidebar.tsx
│   │   └── Footer.tsx
│   ├── feed/
│   │   ├── PostCard.tsx
│   │   ├── CreatePost.tsx
│   │   └── CommentSection.tsx
│   ├── profile/
│   │   ├── ProfileHeader.tsx
│   │   ├── PortfolioGrid.tsx
│   │   └── SkillsList.tsx
│   ├── messaging/
│   │   ├── ChatWindow.tsx
│   │   ├── ConversationList.tsx
│   │   └── MessageInput.tsx
│   └── marketplace/
│       ├── ListingCard.tsx
│       ├── BookingForm.tsx
│       └── ReviewCard.tsx
├── lib/
│   ├── api/                   # API client & hooks
│   │   ├── client.ts
│   │   ├── auth.ts
│   │   ├── posts.ts
│   │   ├── users.ts
│   │   └── ...
│   ├── hooks/                 # Custom hooks
│   │   ├── use-toast.ts
│   │   ├── use-user.ts
│   │   └── use-websocket.ts
│   ├── utils/                 # Utility functions
│   │   ├── cn.ts
│   │   ├── format.ts
│   │   └── validators.ts
│   └── validations/           # Zod schemas
│       ├── auth.ts
│       ├── post.ts
│       └── profile.ts
├── store/
│   ├── authStore.ts           # Auth state
│   ├── feedStore.ts           # Feed state
│   ├── chatStore.ts           # Chat state
│   └── uiStore.ts             # UI state
├── types/
│   ├── user.ts
│   ├── post.ts
│   ├── project.ts
│   └── marketplace.ts
├── public/
│   ├── images/
│   └── icons/
├── .env.example
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

## Key Features

### 1. Landing Page

- Hero section with CTA
- Feature highlights
- Testimonials (planned)
- Responsive design

### 2. Authentication

- Email/password registration
- Social login (Google, LinkedIn)
- Email verification
- Password reset
- Protected routes

### 3. User Feed

- Infinite scroll
- Create posts (text, images, videos)
- Like and comment
- Share posts
- Filter by connections

### 4. User Profiles

- Customizable profile
- Portfolio showcase
- Skills & endorsements
- Filmography
- Reviews & ratings
- Verification badge

### 5. Networking

- Send connection requests
- Accept/reject requests
- Follower/following lists
- Suggested connections
- Search users

### 6. Marketplace

- Browse listings
- Search & filter
- Listing details
- Booking system
- Reviews & ratings
- Payment integration

### 7. Projects

- Create projects
- Post casting calls
- Apply for roles
- Manage team
- Track progress

### 8. Messaging

- Real-time chat
- Group conversations
- File sharing
- Read receipts
- Typing indicators

### 9. Notifications

- Real-time updates
- Push notifications
- Email notifications
- Notification preferences

## Development

### Install Dependencies

```bash
npm install
```

### Environment Variables

Create `.env.local`:

```env
# API
NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1
NEXT_PUBLIC_WS_URL=ws://localhost:3001

# NextAuth
NEXTAUTH_URL=http://localhost:3001
NEXTAUTH_SECRET=your-secret

# OAuth
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxx

# Features
NEXT_PUBLIC_FEATURE_VIDEO_CALLS=true
```

### Run Development Server

```bash
npm run dev
```

Open http://localhost:3001

### Build for Production

```bash
npm run build
npm start
```

## Component Examples

### Post Card Component

```typescript
// components/feed/PostCard.tsx
import { Post } from '@/types/post';
import { formatDistanceToNow } from 'date-fns';

interface PostCardProps {
  post: Post;
}

export function PostCard({ post }: PostCardProps) {
  return (
    <div className="rounded-lg border bg-card p-6">
      <div className="flex items-start gap-4">
        <Avatar src={post.author.avatar} />
        <div className="flex-1">
          <h3 className="font-semibold">{post.author.name}</h3>
          <p className="text-sm text-muted-foreground">
            {formatDistanceToNow(post.createdAt)} ago
          </p>
        </div>
      </div>
      
      <div className="mt-4">
        <p>{post.content}</p>
        {post.media && <MediaGallery media={post.media} />}
      </div>
      
      <div className="mt-4 flex gap-4">
        <Button variant="ghost" size="sm">
          <Heart /> Like {post.likesCount}
        </Button>
        <Button variant="ghost" size="sm">
          <MessageCircle /> Comment {post.commentsCount}
        </Button>
        <Button variant="ghost" size="sm">
          <Share2 /> Share
        </Button>
      </div>
    </div>
  );
}
```

### API Hooks

```typescript
// lib/hooks/use-posts.ts
import { useQuery, useMutation } from '@tanstack/react-query';
import { getPosts, createPost, likePost } from '@/lib/api/posts';

export function usePosts() {
  return useQuery({
    queryKey: ['posts'],
    queryFn: getPosts,
  });
}

export function useCreatePost() {
  return useMutation({
    mutationFn: createPost,
    onSuccess: () => {
      queryClient.invalidateQueries(['posts']);
    },
  });
}

export function useLikePost() {
  return useMutation({
    mutationFn: likePost,
    onSuccess: () => {
      queryClient.invalidateQueries(['posts']);
    },
  });
}
```

## Styling Guide

### Tailwind Classes

Using utility-first approach with Tailwind:

```tsx
<div className="flex items-center justify-between p-4 rounded-lg border bg-card">
  <h2 className="text-2xl font-bold">Title</h2>
  <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
    Click Me
  </Button>
</div>
```

### Shadcn Components

Pre-built, accessible components:

```tsx
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';

<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
  </CardHeader>
  <CardContent>
    Content here
  </CardContent>
</Card>
```

## State Management

### React Query (Server State)

```typescript
const { data, isLoading, error } = useQuery({
  queryKey: ['posts'],
  queryFn: fetchPosts,
});
```

### Zustand (Client State)

```typescript
// store/authStore.ts
import { create } from 'zustand';

interface AuthState {
  user: User | null;
  setUser: (user: User) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
  logout: () => set({ user: null }),
}));
```

## Performance Optimization

### Image Optimization

```tsx
import Image from 'next/image';

<Image
  src="/profile.jpg"
  alt="Profile"
  width={200}
  height={200}
  priority
/>
```

### Code Splitting

```tsx
import dynamic from 'next/dynamic';

const HeavyComponent = dynamic(() => import('./HeavyComponent'), {
  loading: () => <Spinner />,
  ssr: false,
});
```

### Caching

```typescript
export const revalidate = 60; // Revalidate every 60 seconds

export async function generateStaticParams() {
  const posts = await fetchPosts();
  return posts.map((post) => ({ id: post.id }));
}
```

## Testing

### Unit Tests

```bash
npm test
```

### E2E Tests

```bash
npm run test:e2e
```

## Deployment

### Vercel (Recommended)

```bash
vercel
```

### Docker

```bash
docker build -t filmhub-web .
docker run -p 3000:3000 filmhub-web
```

### Environment Variables for Production

Set these in your deployment platform:

- `NEXT_PUBLIC_API_URL`
- `NEXTAUTH_SECRET`
- OAuth credentials
- Stripe keys
- Feature flags

## Best Practices

1. **Use TypeScript** - Type everything
2. **Server Components** - Default to server components
3. **Client Components** - Only when needed (interactivity)
4. **Error Boundaries** - Wrap components
5. **Loading States** - Show feedback
6. **Optimistic Updates** - Better UX
7. **Accessibility** - ARIA labels, keyboard navigation
8. **SEO** - Meta tags, structured data
9. **Performance** - Lazy load, code split
10. **Security** - Sanitize input, validate

## Troubleshooting

### Build Errors

```bash
# Clear cache
rm -rf .next

# Reinstall
rm -rf node_modules
npm install
```

### Type Errors

```bash
# Regenerate types
npm run type-check
```

### Environment Variables Not Loading

```bash
# Check file name
ls -la | grep .env

# Should be .env.local for development
```

## Resources

- [Next.js Docs](https://nextjs.org/docs)
- [TailwindCSS Docs](https://tailwindcss.com/docs)
- [Shadcn/ui](https://ui.shadcn.com)
- [React Query](https://tanstack.com/query)
- [Zustand](https://zustand-demo.pmnd.rs)

---

For more information, see the main [README.md](../README.md)
