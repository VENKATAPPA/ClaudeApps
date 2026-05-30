// User & Authentication
export interface User {
  id: string;
  email: string;
  username: string;
  fullName: string;
  role: UserRole;
  avatar?: string;
  subscriptionPlan: SubscriptionPlan;
  createdAt: Date;
  updatedAt: Date;
}

export enum UserRole {
  ADMIN = 'ADMIN',
  PRODUCER = 'PRODUCER',
  MARKETER = 'MARKETER',
  INFLUENCER = 'INFLUENCER',
  VIEWER = 'VIEWER',
}

export enum SubscriptionPlan {
  FREE = 'FREE',
  STARTER = 'STARTER',
  PROFESSIONAL = 'PROFESSIONAL',
  ENTERPRISE = 'ENTERPRISE',
}

// Movies & Projects
export interface Movie {
  id: string;
  title: string;
  description: string;
  releaseDate: Date;
  genre: string[];
  posterUrl: string;
  bannerUrl: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Project {
  id: string;
  movieId: string;
  name: string;
  description: string;
  status: ProjectStatus;
  assets: VideoAsset[];
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export enum ProjectStatus {
  DRAFT = 'DRAFT',
  IN_PROGRESS = 'IN_PROGRESS',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED',
}

// Video Assets
export interface VideoAsset {
  id: string;
  projectId: string;
  fileName: string;
  fileSize: number;
  duration: number;
  mimeType: string;
  storageUrl: string;
  thumbnailUrl?: string;
  status: AssetStatus;
  processingProgress?: number;
  metadata?: VideoMetadata;
  createdAt: Date;
  updatedAt: Date;
}

export interface VideoMetadata {
  resolution: string;
  fps: number;
  codec: string;
  bitrate: string;
  scenes?: SceneDetection[];
}

export interface SceneDetection {
  id: string;
  type: SceneType;
  startTime: number;
  endTime: number;
  confidence: number;
  description: string;
  emotionalScore?: number;
  viralScore?: number;
}

export enum SceneType {
  ACTION = 'ACTION',
  DIALOGUE = 'DIALOGUE',
  EMOTIONAL = 'EMOTIONAL',
  COMEDY = 'COMEDY',
  HERO_ENTRY = 'HERO_ENTRY',
  CLIMAX = 'CLIMAX',
  VIRAL_MOMENT = 'VIRAL_MOMENT',
}

export enum AssetStatus {
  UPLOADING = 'UPLOADING',
  PROCESSING = 'PROCESSING',
  READY = 'READY',
  FAILED = 'FAILED',
}

// AI Generated Content
export interface GeneratedCaption {
  id: string;
  projectId: string;
  type: CaptionType;
  language: Language;
  content: string;
  viralScore: number;
  engagementPrediction: number;
  createdAt: Date;
}

export enum CaptionType {
  VIRAL = 'VIRAL',
  HERO = 'HERO',
  EMOTIONAL = 'EMOTIONAL',
  MEME = 'MEME',
  HYPE = 'HYPE',
  COUNTDOWN = 'COUNTDOWN',
}

export enum Language {
  ENGLISH = 'en',
  HINDI = 'hi',
  KANNADA = 'kn',
  TAMIL = 'ta',
  TELUGU = 'te',
  MALAYALAM = 'ml',
}

export interface GeneratedHashtag {
  id: string;
  projectId: string;
  tags: string[];
  category: HashtagCategory;
  trending: boolean;
  searchVolume?: number;
  createdAt: Date;
}

export enum HashtagCategory {
  TRENDING = 'TRENDING',
  MOVIE = 'MOVIE',
  REGION = 'REGION',
  FAN = 'FAN',
  ENGAGEMENT = 'ENGAGEMENT',
}

export interface GeneratedPoster {
  id: string;
  projectId: string;
  type: PosterType;
  imageUrl: string;
  thumbnailUrl: string;
  resolution: string;
  fileSize: number;
  aiScore: number;
  createdAt: Date;
}

export enum PosterType {
  CINEMATIC = 'CINEMATIC',
  THREE_D = '3D',
  MOTION = 'MOTION',
  FESTIVAL = 'FESTIVAL',
  RELEASE = 'RELEASE',
  THUMBNAIL = 'THUMBNAIL',
  OTT_BANNER = 'OTT_BANNER',
}

// Social Media
export interface SocialPost {
  id: string;
  projectId: string;
  platform: SocialPlatform;
  content: string;
  mediaUrls: string[];
  status: PostStatus;
  scheduledTime?: Date;
  publishedTime?: Date;
  engagement?: EngagementMetrics;
  createdAt: Date;
  updatedAt: Date;
}

export enum SocialPlatform {
  INSTAGRAM = 'INSTAGRAM',
  FACEBOOK = 'FACEBOOK',
  YOUTUBE = 'YOUTUBE',
  TWITTER = 'TWITTER',
  SHARECHAT = 'SHARECHAT',
  MOJ = 'MOJ',
  JOSH = 'JOSH',
}

export enum PostStatus {
  DRAFT = 'DRAFT',
  SCHEDULED = 'SCHEDULED',
  PUBLISHED = 'PUBLISHED',
  FAILED = 'FAILED',
  ARCHIVED = 'ARCHIVED',
}

export interface EngagementMetrics {
  views: number;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  engagementRate: number;
  viralScore: number;
}

// AI Jobs & Processing
export interface AIJob {
  id: string;
  type: AIJobType;
  projectId: string;
  status: JobStatus;
  progress: number;
  inputParameters: Record<string, any>;
  outputData?: Record<string, any>;
  errorMessage?: string;
  estimatedTime?: number;
  actualTime?: number;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
}

export enum AIJobType {
  VIDEO_GENERATION = 'VIDEO_GENERATION',
  SCENE_DETECTION = 'SCENE_DETECTION',
  CAPTION_GENERATION = 'CAPTION_GENERATION',
  HASHTAG_GENERATION = 'HASHTAG_GENERATION',
  POSTER_GENERATION = 'POSTER_GENERATION',
  VOICE_SYNTHESIS = 'VOICE_SYNTHESIS',
  SUBTITLE_GENERATION = 'SUBTITLE_GENERATION',
  MEME_GENERATION = 'MEME_GENERATION',
}

export enum JobStatus {
  QUEUED = 'QUEUED',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
}

// Analytics
export interface Analytics {
  id: string;
  projectId: string;
  totalViews: number;
  totalEngagement: number;
  viralScore: number;
  platformMetrics: PlatformMetric[];
  trendingData: TrendData[];
  createdAt: Date;
  updatedAt: Date;
}

export interface PlatformMetric {
  platform: SocialPlatform;
  views: number;
  engagement: number;
  followers: number;
  growth: number;
}

export interface TrendData {
  timestamp: Date;
  views: number;
  engagement: number;
  sentiment: 'positive' | 'neutral' | 'negative';
}

// Notifications
export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, any>;
  read: boolean;
  createdAt: Date;
}

export enum NotificationType {
  JOB_COMPLETED = 'JOB_COMPLETED',
  JOB_FAILED = 'JOB_FAILED',
  POST_PUBLISHED = 'POST_PUBLISHED',
  NEW_TREND = 'NEW_TREND',
  ENGAGEMENT_MILESTONE = 'ENGAGEMENT_MILESTONE',
  SYSTEM_ALERT = 'SYSTEM_ALERT',
}

// API Responses
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}
