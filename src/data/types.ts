export type ComplexityConfidence = "low" | "medium" | "high";

export type ComplexityEstimate = {
  notation: string;
  confidence: ComplexityConfidence;
  explanation: string;
  signals: string[];
};

export type TagType = "language" | "topic";

export interface Tag {
  id: string;
  slug: string;
  label: string;
  description?: string;
  type: TagType;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  username: string;
  email: string;
  passwordHash: string;
  bio: string;
  avatarUrl: string;
  location?: string;
  website?: string;
  twitter?: string;
  github?: string;
  createdAt: string;
  updatedAt: string;
}

export type PublicUserProfile = Omit<UserProfile, "passwordHash">;

export interface Snippet {
  id: string;
  slug: string;
  title: string;
  description: string;
  language: string;
  topics: string[];
  code: string;
  authorId: string;
  tagIds: string[];
  complexity: ComplexityEstimate;
  createdAt: string;
  updatedAt: string;
  lastAnalyzedAt: string;
  isPublic: boolean;
}

export interface Session {
  id: string;
  userId: string;
  expiresAt: string;
  createdAt: string;
}

export type SnippetWithAuthor = Snippet & {
  author: PublicUserProfile;
  tags: Tag[];
};

export type CreateSnippetInput = {
  title: string;
  description: string;
  language: string;
  topics: string[];
  code: string;
  tagIds: string[];
  isPublic?: boolean;
};

export type UpdateSnippetInput = Partial<CreateSnippetInput> & {
  id: string;
};

export type CreateUserInput = {
  email: string;
  password: string;
  name: string;
  username: string;
};

export type SnippetFilters = {
  query?: string;
  tagSlug?: string;
  language?: string;
  authorId?: string;
};

export type TagWithUsage = Tag & { usage: number };
