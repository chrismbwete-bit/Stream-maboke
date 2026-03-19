export interface User {
  id: string;
  username: string;
  email: string;
  password: string;
  avatar: string;
  isCreator: boolean;
  isSubscribed: boolean;
  subscriptionPlan: 'free' | 'basic' | 'premium' | 'ultra';
  subscriptionExpiry: string | null;
  createdAt: string;
  balance: number;
  role: 'user' | 'creator' | 'admin';
  walletBalance: number;
  tokenCode: string | null;
  tokenExpiry: string | null;
  isTokenValidated: boolean;
  phoneNumber: string;
}

export interface Video {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  videoUrl: string;
  creatorId: string;
  creatorName: string;
  creatorAvatar: string;
  views: number;
  likes: number;
  dislikes: number;
  comments: Comment[];
  category: string;
  tags: string[];
  duration: string;
  uploadDate: string;
  isNew: boolean;
  earnings: number;
}

export interface Comment {
  id: string;
  userId: string;
  username: string;
  avatar: string;
  text: string;
  date: string;
  likes: number;
}

export interface PaymentRecord {
  id: string;
  creatorId: string;
  creatorName: string;
  amount: number;
  views: number;
  videoId: string;
  videoTitle: string;
  date: string;
  status: 'pending' | 'paid' | 'processing';
}

export interface Notification {
  id: string;
  type: 'new_video' | 'payment' | 'subscription' | 'milestone' | 'wallet' | 'token';
  title: string;
  message: string;
  date: string;
  read: boolean;
  videoId?: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  features: string[];
  color: string;
}

export interface CreatorToken {
  id: string;
  code: string;
  createdAt: string;
  expiresAt: string;
  isUsed: boolean;
  usedBy: string | null;
  usedByName: string | null;
  usedAt: string | null;
}

export interface WalletTransaction {
  id: string;
  userId: string;
  type: 'credit' | 'withdrawal';
  amount: number;
  date: string;
  description: string;
  status: 'completed' | 'pending' | 'failed';
  method?: string;
  phoneNumber?: string;
}
