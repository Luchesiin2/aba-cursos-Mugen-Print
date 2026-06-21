export interface Lesson {
  id: string;
  title: string;
  description?: string;
  videoUrl?: string;
  duration?: string;
  isReleased?: boolean;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  coverUrl: string;
  level: 'Iniciante' | 'Intermediário' | 'Avançado';
  createdAt: string;
  lessons: Lesson[];
  isReleased?: boolean;
  launchDate?: string;
}

export type PlatformType = 'youtube' | 'vimeo' | 'tiktok' | 'instagram' | 'other';

export interface SocialVideo {
  id: string;
  title: string;
  description?: string;
  videoUrl: string;
  platform: PlatformType;
  createdAt: string;
  thumbnailUrl?: string;
  isReleased?: boolean;
  category?: string;
  views?: number;
}

export interface ForumAnswer {
  id: string;
  authorName: string;
  authorRole: 'student' | 'teacher';
  content: string;
  createdAt: string;
  imageUrl?: string;
  isAccepted?: boolean;
}

export interface ForumQuestion {
  id: string;
  title: string;
  content: string;
  category?: string;
  createdAt: string;
  authorName: string;
  authorRole: 'student' | 'teacher';
  imageUrl?: string;
  answers: ForumAnswer[];
  isResolved?: boolean;
}

export interface AppToast {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
}
