import bcrypt from "bcryptjs";
import { customAlphabet } from "nanoid";
import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { estimateComplexity } from "@/lib/complexity";
import { slugify } from "@/lib/slug";
import type {
  CreateSnippetInput,
  CreateUserInput,
  PublicUserProfile,
  Snippet,
  SnippetFilters,
  SnippetWithAuthor,
  Tag,
  TagWithUsage,
  UpdateSnippetInput,
  UserProfile,
} from "./types";

const generateSessionToken = customAlphabet("abcdefghijklmnopqrstuvwxyz0123456789", 36);
const fallbackSlugId = customAlphabet("abcdefghijklmnopqrstuvwxyz0123456789", 6);

function filterPresent<T>(values: Array<T | null | undefined>): T[] {
  return values.filter((value): value is T => value !== null && value !== undefined);
}

function toISO(date: Date) {
  return date.toISOString();
}

function mapTag(tag: { id: string; slug: string; label: string; description: string | null; type: string; createdAt: Date }): Tag {
  return {
    id: tag.id,
    slug: tag.slug,
    label: tag.label,
    description: tag.description ?? undefined,
    type: tag.type as Tag["type"],
    createdAt: toISO(tag.createdAt),
  };
}

function mapPublicUser(user: {
  id: string;
  name: string;
  username: string;
  email: string;
  bio: string;
  avatarUrl: string;
  location: string | null;
  website: string | null;
  twitter: string | null;
  github: string | null;
  createdAt: Date;
  updatedAt: Date;
}): PublicUserProfile {
  return {
    id: user.id,
    name: user.name,
    username: user.username,
    email: user.email,
    bio: user.bio,
    avatarUrl: user.avatarUrl,
    location: user.location ?? undefined,
    website: user.website ?? undefined,
    twitter: user.twitter ?? undefined,
    github: user.github ?? undefined,
    createdAt: toISO(user.createdAt),
    updatedAt: toISO(user.updatedAt),
  };
}

function mapUser(user: {
  id: string;
  name: string;
  username: string;
  email: string;
  passwordHash: string;
  bio: string;
  avatarUrl: string;
  location: string | null;
  website: string | null;
  twitter: string | null;
  github: string | null;
  createdAt: Date;
  updatedAt: Date;
}): UserProfile {
  return {
    ...mapPublicUser(user),
    passwordHash: user.passwordHash,
  };
}

function mapSnippet(record: Prisma.SnippetGetPayload<{
  include: { author: true; tags: true };
}>): SnippetWithAuthor {
  return {
    id: record.id,
    slug: record.slug,
    title: record.title,
    description: record.description,
    language: record.language,
    topics: record.topics,
    code: record.code,
    authorId: record.authorId,
    tagIds: record.tags.map((tag) => tag.id),
    complexity: record.complexity as Snippet["complexity"],
    createdAt: toISO(record.createdAt),
    updatedAt: toISO(record.updatedAt),
    lastAnalyzedAt: toISO(record.lastAnalyzedAt),
    isPublic: record.isPublic,
    author: mapPublicUser(record.author),
    tags: record.tags.map(mapTag),
  };
}

type PrismaTransaction = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];

async function ensureLanguageTag(language: string, tx: PrismaTransaction = prisma) {
  const label = language.trim();
  if (!label) return undefined;

  const slug = `language-${slugify(label)}`;
  const existing = await tx.tag.findUnique({ where: { slug } });
  if (existing) {
    return existing.id;
  }

  const created = await tx.tag.create({
    data: {
      slug,
      label,
      type: "language",
      description: `Snippets written in ${label}.`,
    },
  });

  return created.id;
}

async function resolveTagIds(values: string[], tx: PrismaTransaction = prisma): Promise<string[]> {
  const unique = Array.from(new Set(values.filter(Boolean)));
  if (unique.length === 0) {
    return [];
  }

  const found = await tx.tag.findMany({
    where: {
      OR: [{ id: { in: unique } }, { slug: { in: unique } }],
    },
    select: { id: true },
  });

  return found.map((tag) => tag.id);
}

async function uniqueSlugFromTitle(title: string, tx: PrismaTransaction = prisma, currentId?: string) {
  const base = slugify(title) || `snippet-${fallbackSlugId()}`;
  let candidate = base;
  let counter = 1;

  // eslint-disable-next-line no-constant-condition
  while (true) {
    const found = await tx.snippet.findUnique({ where: { slug: candidate }, select: { id: true } });
    if (!found || found.id === currentId) {
      break;
    }
    candidate = `${base}-${counter}`;
    counter += 1;
  }

  return candidate;
}

function buildSnippetWhere(filters: SnippetFilters): Prisma.SnippetWhereInput {
  const where: Prisma.SnippetWhereInput = {};

  if (filters.authorId) {
    where.authorId = filters.authorId;
  } else {
    where.isPublic = true;
  }

  if (filters.language) {
    where.language = { equals: filters.language, mode: "insensitive" };
  }

  if (filters.tagSlug) {
    where.tags = {
      some: {
        slug: filters.tagSlug,
      },
    };
  }

  if (filters.query) {
    const query = filters.query;
    where.OR = [
      { title: { contains: query, mode: "insensitive" } },
      { description: { contains: query, mode: "insensitive" } },
      { code: { contains: query, mode: "insensitive" } },
    ];
  }

  return where;
}

export async function listSnippets(filters: SnippetFilters = {}): Promise<SnippetWithAuthor[]> {
  const snippets = await prisma.snippet.findMany({
    where: buildSnippetWhere(filters),
    orderBy: [{ updatedAt: "desc" }],
    include: {
      author: true,
      tags: true,
    },
  });

  return snippets.map(mapSnippet);
}

export async function getSnippetBySlug(slug: string): Promise<SnippetWithAuthor | null> {
  const snippet = await prisma.snippet.findUnique({
    where: { slug },
    include: { author: true, tags: true },
  });

  return snippet ? mapSnippet(snippet) : null;
}

export async function getSnippetById(id: string): Promise<SnippetWithAuthor | null> {
  const snippet = await prisma.snippet.findUnique({
    where: { id },
    include: { author: true, tags: true },
  });

  return snippet ? mapSnippet(snippet) : null;
}

export async function createSnippet(input: CreateSnippetInput, authorId: string): Promise<SnippetWithAuthor> {
  return prisma.$transaction(async (tx) => {
    const now = new Date();
    const slug = await uniqueSlugFromTitle(input.title, tx);
    const complexity = estimateComplexity(input.code);

    const languageTagId = await ensureLanguageTag(input.language, tx);
    const tagCandidates = filterPresent<string>([...input.tagIds, languageTagId]);
    const resolvedTagIds = await resolveTagIds(tagCandidates, tx);
    const uniqueTagIds = Array.from(new Set(resolvedTagIds));

    const created = await tx.snippet.create({
      data: {
        slug,
        title: input.title,
        description: input.description,
        language: input.language,
        topics: input.topics,
        code: input.code,
        authorId,
        complexity,
        isPublic: input.isPublic ?? true,
        createdAt: now,
        updatedAt: now,
        lastAnalyzedAt: now,
        tags: {
          connect: uniqueTagIds.map((id) => ({ id })),
        },
      },
      include: { author: true, tags: true },
    });

    return mapSnippet(created);
  });
}

export async function updateSnippet(payload: UpdateSnippetInput, authorId: string): Promise<SnippetWithAuthor> {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.snippet.findUnique({
      where: { id: payload.id },
      include: { author: true, tags: true },
    });

    if (!existing) {
      throw new Error("Snippet not found");
    }

    if (existing.authorId !== authorId) {
      throw new Error("You do not have permission to update this snippet.");
    }

    let slug = existing.slug;
    if (payload.title && payload.title !== existing.title) {
      slug = await uniqueSlugFromTitle(payload.title, tx, existing.id);
    }

    const updatedCode = payload.code ?? existing.code;
    const needsReanalysis = payload.code && payload.code !== existing.code;
    const complexityValue: Prisma.InputJsonValue = needsReanalysis
      ? estimateComplexity(updatedCode)
      : (existing.complexity as Prisma.InputJsonValue);
    const languageForTag = payload.language ?? existing.language;
    const languageTagId = await ensureLanguageTag(languageForTag, tx);

    let tagsToConnect = existing.tags.map((tag) => tag.id);
    if (payload.tagIds) {
      const resolved = await resolveTagIds(filterPresent<string>([...payload.tagIds, languageTagId]), tx);
      tagsToConnect = Array.from(new Set(resolved));
    } else if (languageTagId) {
      tagsToConnect = Array.from(new Set([...tagsToConnect, languageTagId]));
    }

    const updated = await tx.snippet.update({
      where: { id: existing.id },
      data: {
        slug,
        title: payload.title ?? existing.title,
        description: payload.description ?? existing.description,
        language: languageForTag,
        topics: payload.topics ?? existing.topics,
        code: updatedCode,
        isPublic: payload.isPublic ?? existing.isPublic,
        complexity: complexityValue,
        lastAnalyzedAt: needsReanalysis ? new Date() : existing.lastAnalyzedAt,
        tags: {
          set: tagsToConnect.map((id) => ({ id })),
        },
      },
      include: { author: true, tags: true },
    });

    return mapSnippet(updated);
  });
}

export async function deleteSnippet(snippetId: string, authorId: string): Promise<boolean> {
  const snippet = await prisma.snippet.findUnique({ where: { id: snippetId }, select: { authorId: true } });
  if (!snippet) {
    return false;
  }

  if (snippet.authorId !== authorId) {
    throw new Error("You do not have permission to delete this snippet.");
  }

  await prisma.snippet.delete({ where: { id: snippetId } });
  return true;
}

export async function listTagsWithUsage(): Promise<TagWithUsage[]> {
  const records = await prisma.tag.findMany({
    include: {
      _count: { select: { snippets: true } },
    },
    orderBy: { createdAt: "asc" },
  });

  return records.map((tag) => ({
    ...mapTag(tag),
    usage: tag._count.snippets,
  }));
}

export async function getTagBySlug(slug: string) {
  const tag = await prisma.tag.findUnique({
    where: { slug },
    include: {
      snippets: {
        where: { isPublic: true },
        orderBy: { updatedAt: "desc" },
        include: { author: true, tags: true },
      },
    },
  });

  if (!tag) {
    return null;
  }

  return {
    ...mapTag(tag),
    snippets: tag.snippets.map(mapSnippet),
  };
}

export async function listLanguages() {
  const records = await prisma.snippet.findMany({
    where: { isPublic: true },
    distinct: ["language"],
    select: { language: true },
  });

  return records.map((item) => item.language).sort((a, b) => a.localeCompare(b));
}

export async function listFeaturedSnippets(limit = 3) {
  const records = await prisma.snippet.findMany({
    where: { isPublic: true },
    orderBy: { updatedAt: "desc" },
    take: limit,
    include: { author: true, tags: true },
  });

  return records.map(mapSnippet);
}

export async function getUserByUsername(username: string) {
  const user = await prisma.user.findUnique({ where: { username } });
  if (!user) {
    return null;
  }

  const authored = await listSnippets({ authorId: user.id });

  return {
    profile: mapPublicUser(user),
    snippets: authored,
  };
}

export async function getUserById(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  return user ? mapPublicUser(user) : null;
}

export async function getUserByEmail(email: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  return user ? mapUser(user) : null;
}

export async function createUser(input: CreateUserInput) {
  try {
    const hashed = await bcrypt.hash(input.password, 10);
    const user = await prisma.user.create({
      data: {
        email: input.email,
        username: input.username,
        name: input.name,
        passwordHash: hashed,
        avatarUrl: `https://i.pravatar.cc/120?u=${input.username}`,
      },
    });

    return mapPublicUser(user);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      const target = (error.meta?.target as string[]) ?? [];
      if (target.includes("email")) {
        throw new Error("Email already in use");
      }
      if (target.includes("username")) {
        throw new Error("Username already in use");
      }
    }
    throw error;
  }
}

export async function authenticateUser(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return null;
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) {
    return null;
  }

  return mapPublicUser(user);
}

export async function createSession(userId: string) {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const session = await prisma.session.create({
    data: {
      id: generateSessionToken(),
      userId,
      createdAt: now,
      expiresAt,
    },
  });

  return {
    id: session.id,
    userId: session.userId,
    createdAt: toISO(session.createdAt),
    expiresAt: toISO(session.expiresAt),
  };
}

export async function getSession(sessionId: string) {
  const session = await prisma.session.findUnique({ where: { id: sessionId } });
  if (!session) {
    return null;
  }

  if (session.expiresAt.getTime() < Date.now()) {
    await deleteSession(sessionId);
    return null;
  }

  return {
    id: session.id,
    userId: session.userId,
    createdAt: toISO(session.createdAt),
    expiresAt: toISO(session.expiresAt),
  };
}

export async function deleteSession(sessionId: string) {
  await prisma.session.delete({ where: { id: sessionId } }).catch(() => undefined);
}

export async function getUserFromSession(sessionId: string) {
  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    include: { user: true },
  });

  if (!session) {
    return null;
  }

  if (session.expiresAt.getTime() < Date.now()) {
    await deleteSession(sessionId);
    return null;
  }

  return mapPublicUser(session.user);
}

export async function getTrendingTags(limit = 6) {
  const records = await prisma.tag.findMany({
    include: {
      _count: { select: { snippets: true } },
    },
    orderBy: {
      snippets: {
        _count: "desc",
      },
    },
    take: limit,
  });

  return records
    .filter((tag) => tag._count.snippets > 0)
    .map((tag) => ({
      ...mapTag(tag),
      usage: tag._count.snippets,
    }));
}

export async function getRecentSnippets(limit = 5) {
  const records = await prisma.snippet.findMany({
    where: { isPublic: true },
    orderBy: { createdAt: "desc" },
    take: limit,
    include: { author: true, tags: true },
  });

  return records.map(mapSnippet);
}








