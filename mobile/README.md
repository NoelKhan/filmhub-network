# FilmHub Network - Mobile Application

## Overview

Cross-platform mobile application built with React Native and Expo, providing a native experience for iOS and Android users.

## Tech Stack

- **Framework:** React Native with Expo SDK 50
- **Language:** TypeScript
- **Navigation:** React Navigation 6
- **Styling:** NativeWind (Tailwind for React Native)
- **State Management:** React Query + Zustand
- **Forms:** React Hook Form + Zod
- **Camera:** Expo Camera
- **Media:** Expo Image Picker, AV
- **Notifications:** Expo Notifications
- **Payments:** Stripe React Native
- **HTTP Client:** Axios
- **Real-time:** Socket.io Client

## Project Structure

```
mobile/
├── src/
│   ├── navigation/
│   │   ├── RootNavigator.tsx     # Main navigation
│   │   ├── AuthNavigator.tsx     # Auth flow
│   │   ├── TabNavigator.tsx      # Bottom tabs
│   │   └── types.ts
│   ├── screens/
│   │   ├── auth/
│   │   │   ├── LoginScreen.tsx
│   │   │   ├── RegisterScreen.tsx
│   │   │   └── ForgotPasswordScreen.tsx
│   │   ├── feed/
│   │   │   ├── FeedScreen.tsx
│   │   │   ├── CreatePostScreen.tsx
│   │   │   └── PostDetailScreen.tsx
│   │   ├── profile/
│   │   │   ├── ProfileScreen.tsx
│   │   │   ├── EditProfileScreen.tsx
│   │   │   └── PortfolioScreen.tsx
│   │   ├── marketplace/
│   │   │   ├── MarketplaceScreen.tsx
│   │   │   ├── ListingDetailScreen.tsx
│   │   │   └── BookingScreen.tsx
│   │   ├── messages/
│   │   │   ├── ConversationsScreen.tsx
│   │   │   └── ChatScreen.tsx
│   │   ├── projects/
│   │   │   ├── ProjectsScreen.tsx
│   │   │   ├── CastingCallsScreen.tsx
│   │   │   └── ProjectDetailScreen.tsx
│   │   └── notifications/
│   │       └── NotificationsScreen.tsx
│   ├── components/
│   │   ├── common/
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Avatar.tsx
│   │   │   └── Spinner.tsx
│   │   ├── feed/
│   │   │   ├── PostCard.tsx
│   │   │   ├── CommentItem.tsx
│   │   │   └── MediaGallery.tsx
│   │   ├── profile/
│   │   │   ├── ProfileHeader.tsx
│   │   │   ├── PortfolioItem.tsx
│   │   │   └── SkillBadge.tsx
│   │   └── messaging/
│   │       ├── MessageBubble.tsx
│   │       └── ChatInput.tsx
│   ├── services/
│   │   ├── api/
│   │   │   ├── client.ts
│   │   │   ├── auth.ts
│   │   │   ├── posts.ts
│   │   │   ├── users.ts
│   │   │   └── marketplace.ts
│   │   ├── storage/
│   │   │   └── secureStorage.ts
│   │   ├── notifications/
│   │   │   └── pushNotifications.ts
│   │   └── websocket/
│   │       └── socketClient.ts
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── usePosts.ts
│   │   ├── useChat.ts
│   │   └── useCamera.ts
│   ├── store/
│   │   ├── authStore.ts
│   │   ├── feedStore.ts
│   │   └── chatStore.ts
│   ├── utils/
│   │   ├── format.ts
│   │   ├── validators.ts
│   │   └── constants.ts
│   ├── types/
│   │   ├── user.ts
│   │   ├── post.ts
│   │   └── navigation.ts
│   └── context/
│       └── AuthContext.tsx
├── assets/
│   ├── images/
│   ├── icons/
│   └── fonts/
├── App.tsx
├── app.json
├── babel.config.js
├── tsconfig.json
└── package.json
```

## Key Features

### 1. Authentication

- Email/password login
- Social login (Google)
- Biometric authentication
- Secure token storage
- Auto-refresh tokens

### 2. Feed

- Infinite scroll
- Pull to refresh
- Create posts with media
- Like and comment
- Share functionality

### 3. Camera Integration

- Take photos
- Record videos
- Access gallery
- Image cropping
- Video trimming

### 4. Messaging

- Real-time chat
- Push notifications
- Image/video sharing
- Read receipts
- Typing indicators

### 5. Notifications

- Push notifications
- In-app notifications
- Badge counts
- Notification settings

### 6. Offline Support

- Cache API responses
- Queue failed requests
- Sync when online
- Offline indicators

### 7. Profile

- View/edit profile
- Upload photos/videos
- Portfolio management
- Skills & endorsements

### 8. Marketplace

- Browse listings
- Search & filter
- Book services
- Payment via Stripe

## Development Setup

### Prerequisites

1. **Node.js 18+**
2. **npm or yarn**
3. **Expo CLI**

   ```bash
   npm install -g expo-cli
   ```

4. **Expo Go App**

   - iOS: Download from App Store
   - Android: Download from Play Store

### Installation

```bash
cd mobile
npm install
```

### Environment Variables

Create `.env`:

```env
EXPO_PUBLIC_API_URL=http://localhost:3000/api/v1
EXPO_PUBLIC_WS_URL=ws://localhost:3001
EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
```

### Run on iOS Simulator

```bash
npm run ios
```

### Run on Android Emulator

```bash
npm run android
```

### Run with Expo Go

```bash
npx expo start
```

Scan the QR code with:

- **iOS**: Camera app
- **Android**: Expo Go app

## Navigation Structure

```
Root Navigator (Stack)
├── Auth Navigator (Stack)
│   ├── Login
│   ├── Register
│   └── ForgotPassword
└── Main Navigator (Tab)
    ├── Feed Tab (Stack)
    │   ├── Feed
    │   ├── CreatePost
    │   └── PostDetail
    ├── Explore Tab (Stack)
    │   ├── Explore
    │   └── UserProfile
    ├── Marketplace Tab (Stack)
    │   ├── Marketplace
    │   ├── ListingDetail
    │   └── Booking
    ├── Messages Tab (Stack)
    │   ├── Conversations
    │   └── Chat
    └── Profile Tab (Stack)
        ├── Profile
        ├── EditProfile
        └── Settings
```

## Component Examples

### Post Card

```typescript
// components/feed/PostCard.tsx
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { formatDistanceToNow } from 'date-fns';

interface PostCardProps {
  post: Post;
  onLike: () => void;
  onComment: () => void;
}

export function PostCard({ post, onLike, onComment }: PostCardProps) {
  return (
    <View className="bg-white rounded-lg p-4 mb-4 shadow-sm">
      <View className="flex-row items-center mb-3">
        <Image
          source={{ uri: post.author.avatar }}
          className="w-10 h-10 rounded-full"
        />
        <View className="ml-3 flex-1">
          <Text className="font-semibold">{post.author.name}</Text>
          <Text className="text-gray-500 text-sm">
            {formatDistanceToNow(post.createdAt)} ago
          </Text>
        </View>
      </View>

      <Text className="mb-3">{post.content}</Text>

      {post.images && (
        <Image
          source={{ uri: post.images[0] }}
          className="w-full h-64 rounded-lg mb-3"
        />
      )}

      <View className="flex-row gap-4">
        <TouchableOpacity
          onPress={onLike}
          className="flex-row items-center gap-2"
        >
          <Heart fill={post.isLiked ? 'red' : 'none'} />
          <Text>{post.likesCount}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onComment}
          className="flex-row items-center gap-2"
        >
          <MessageCircle />
          <Text>{post.commentsCount}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
```

### Camera Screen

```typescript
// screens/CreatePostScreen.tsx
import { Camera, CameraType } from 'expo-camera';
import { useState } from 'react';
import { Button, View } from 'react-native';

export function CreatePostScreen() {
  const [permission, requestPermission] = Camera.useCameraPermissions();
  const [type, setType] = useState(CameraType.back);
  const cameraRef = useRef<Camera>(null);

  const takePicture = async () => {
    if (cameraRef.current) {
      const photo = await cameraRef.current.takePictureAsync();
      // Upload photo
    }
  };

  if (!permission?.granted) {
    return (
      <View>
        <Button title="Grant Permission" onPress={requestPermission} />
      </View>
    );
  }

  return (
    <Camera ref={cameraRef} style={{ flex: 1 }} type={type}>
      <View className="flex-1 justify-end p-6">
        <Button title="Take Photo" onPress={takePicture} />
      </View>
    </Camera>
  );
}
```

## State Management

### React Query

```typescript
// hooks/usePosts.ts
import { useQuery, useMutation } from '@tanstack/react-query';
import { getPosts, createPost } from '@/services/api/posts';

export function usePosts() {
  return useQuery({
    queryKey: ['posts'],
    queryFn: getPosts,
  });
}

export function useCreatePost() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: createPost,
    onSuccess: () => {
      queryClient.invalidateQueries(['posts']);
    },
  });
}
```

### Zustand

```typescript
// store/authStore.ts
import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';

interface AuthState {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  
  login: async (email, password) => {
    const { user, token } = await loginApi(email, password);
    await SecureStore.setItemAsync('token', token);
    set({ user, token });
  },
  
  logout: async () => {
    await SecureStore.deleteItemAsync('token');
    set({ user: null, token: null });
  },
}));
```

## Push Notifications

```typescript
// services/notifications/pushNotifications.ts
import * as Notifications from 'expo-notifications';

export async function registerForPushNotifications() {
  const { status } = await Notifications.requestPermissionsAsync();
  
  if (status !== 'granted') {
    return null;
  }

  const token = await Notifications.getExpoPushTokenAsync();
  
  // Send token to backend
  await registerDeviceToken(token.data);
  
  return token.data;
}

// Handle received notifications
Notifications.addNotificationReceivedListener((notification) => {
  console.log('Notification received:', notification);
});

// Handle notification tap
Notifications.addNotificationResponseReceivedListener((response) => {
  const { data } = response.notification.request.content;
  // Navigate to relevant screen
});
```

## Styling with NativeWind

```tsx
import { View, Text } from 'react-native';

export function MyComponent() {
  return (
    <View className="flex-1 bg-white p-4">
      <Text className="text-2xl font-bold text-gray-800">
        Hello World
      </Text>
      <View className="mt-4 p-6 bg-blue-500 rounded-lg">
        <Text className="text-white text-center">
          Tailwind in React Native!
        </Text>
      </View>
    </View>
  );
}
```

## Testing

### Unit Tests

```bash
npm test
```

### E2E Tests (Detox)

```bash
# iOS
npm run test:e2e:ios

# Android
npm run test:e2e:android
```

## Building for Production

### EAS Build

1. **Install EAS CLI**

   ```bash
   npm install -g eas-cli
   ```

2. **Configure**

   ```bash
   eas build:configure
   ```

3. **Build iOS**

   ```bash
   eas build --platform ios
   ```

4. **Build Android**

   ```bash
   eas build --platform android
   ```

### Local Builds

#### iOS

```bash
# Requires macOS and Xcode
npx expo run:ios --configuration Release
```

#### Android

```bash
# Build APK
npx expo build:android -t apk

# Build AAB (for Play Store)
npx expo build:android -t app-bundle
```

## Deployment

### iOS App Store

1. Create app in App Store Connect
2. Build with EAS: `eas build --platform ios`
3. Submit: `eas submit --platform ios`

### Google Play Store

1. Create app in Play Console
2. Build with EAS: `eas build --platform android`
3. Submit: `eas submit --platform android`

## Performance Optimization

### Image Optimization

```tsx
import { Image } from 'expo-image';

<Image
  source={uri}
  contentFit="cover"
  transition={200}
  cachePolicy="memory-disk"
/>
```

### List Optimization

```tsx
import { FlashList } from '@shopify/flash-list';

<FlashList
  data={posts}
  renderItem={({ item }) => <PostCard post={item} />}
  estimatedItemSize={200}
/>
```

### Memory Management

```typescript
// Clean up on unmount
useEffect(() => {
  return () => {
    // Cancel subscriptions
    // Clear timers
    // Unsubscribe from events
  };
}, []);
```

## Debugging

### React Native Debugger

```bash
npm run start
# Press 'j' to open debugger
```

### Flipper

Install Flipper desktop app and use built-in debugging tools.

### Logs

```bash
# View logs
npx react-native log-ios
npx react-native log-android
```

## Troubleshooting

### Metro Bundler Issues

```bash
# Clear cache
npx expo start -c

# Reset
rm -rf node_modules
npm install
```

### iOS Build Errors

```bash
# Clean iOS build
cd ios
pod deintegrate
pod install
```

### Android Build Errors

```bash
# Clean Android build
cd android
./gradlew clean
```

## Best Practices

1. **Use TypeScript** - Type safety
2. **Optimize Images** - Use WebP, compress
3. **Lazy Load** - Load screens on demand
4. **Cache API** - Reduce network calls
5. **Error Boundaries** - Graceful failures
6. **Analytics** - Track user behavior
7. **Performance** - Use FlashList for long lists
8. **Accessibility** - Screen reader support
9. **Security** - Secure storage for tokens
10. **Testing** - Write tests

## Resources

- [Expo Docs](https://docs.expo.dev)
- [React Native Docs](https://reactnative.dev)
- [React Navigation](https://reactnavigation.org)
- [NativeWind](https://www.nativewind.dev)
- [EAS Build](https://docs.expo.dev/build/introduction/)

---

For more information, see the main [README.md](../README.md)
