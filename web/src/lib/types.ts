// Shapes of the API responses the web app uses (see ../../examples for real ones).
export type Kind = 'cast' | 'crew';

/** Production formats, as the API accepts them. */
export const FORMATS = ['feature', 'short', 'series', 'commercial', 'music-video', 'theatre'] as const;

export interface Card {
  id: number;
  handle: string;
  name: string;
  kind: Kind;
  headline: string;
  location: string;
}

export interface Reel {
  id?: number;
  title: string;
  url: string;
}

export interface Credit {
  id: number;
  title: string;
  role: string;
  year: number;
  productionId: number | null;
}

export interface Profile extends Card {
  bio: string;
  joinedAt: string;
  roles: string[];
  reels: Reel[];
  credits: Credit[];
  followers: number;
  following: number;
  isFollowing: boolean;
  email?: string;
}

export interface Post {
  id: number;
  body: string;
  createdAt: string;
  author: Card;
}

export interface ProductionCard {
  id: number;
  title: string;
  logline: string;
  format: string;
  status: string;
  location: string;
  createdAt: string;
  owner: Card;
}

export interface Production extends ProductionCard {
  crew: { memberId: number; role: string; person: Card }[];
  castingCalls: { id: number; roleName: string; closesOn: string; status: string }[];
}

export interface CastingCall {
  id: number;
  roleName: string;
  description: string;
  closesOn: string;
  open: boolean;
  createdAt: string;
  production: { id: number; title: string; format: string; status: string; location: string };
  isOwner: boolean;
  applicationCount: number;
  myApplication: { id: number; status: string } | null;
  saved: boolean;
}

export interface Application {
  id: number;
  note: string;
  reelUrl: string;
  status: 'submitted' | 'shortlisted' | 'declined';
  createdAt: string;
  applicant: Card;
}

export interface Conversation {
  with: Card;
  lastMessage: { body: string; createdAt: string; fromMe: boolean };
  unread: number;
}

export interface Message {
  id: number;
  body: string;
  createdAt: string;
  fromMe: boolean;
  readAt: string | null;
}
