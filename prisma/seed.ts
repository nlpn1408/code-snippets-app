import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

import { estimateComplexity } from "../src/lib/complexity";
import { slugify } from "../src/lib/slug";

const prisma = new PrismaClient();

const tagSeed = [
  {
    slug: "language-typescript",
    label: "TypeScript",
    description: "Type-safe JavaScript with tooling support.",
    type: "language",
  },
  {
    slug: "language-python",
    label: "Python",
    description: "Expressive scripting language great for automation.",
    type: "language",
  },
  {
    slug: "language-go",
    label: "Go",
    description: "Compiled language for scalable services.",
    type: "language",
  },
  {
    slug: "topic-algorithms",
    label: "Algorithms",
    description: "Algorithm design patterns and paradigms.",
    type: "topic",
  },
  {
    slug: "topic-data-structures",
    label: "Data Structures",
    description: "Common structures to organize data.",
    type: "topic",
  },
  {
    slug: "topic-dynamic-programming",
    label: "Dynamic Programming",
    description: "Optimize by breaking problems into subproblems.",
    type: "topic",
  },
  {
    slug: "topic-search",
    label: "Search",
    description: "Linear and binary search strategies.",
    type: "topic",
  },
  {
    slug: "topic-sorting",
    label: "Sorting",
    description: "Sorting algorithms and utilities.",
    type: "topic",
  },
];

const userSeed = [
  {
    name: "Avery Johnson",
    username: "averycodes",
    email: "avery@example.com",
    password: "password123",
    bio: "Staff engineer sharing practical algorithm snippets.",
    avatarUrl: "https://i.pravatar.cc/120?u=avery",
    location: "San Francisco, USA",
    website: "https://avery.codes",
    twitter: "avery_codes",
    github: "averycodes",
  },
  {
    name: "Casey Liu",
    username: "caseyl",
    email: "casey@example.com",
    password: "securepass",
    bio: "Full-stack dev focused on developer experience.",
    avatarUrl: "https://i.pravatar.cc/120?u=casey",
    location: "Toronto, Canada",
    website: "https://casey.dev",
    twitter: "caseyl_codes",
    github: "caseyl",
  },
];

const snippetSeed = [
  {
    slug: "binary-search-typescript",
    title: "Binary Search",
    description: "Binary search implementation over sorted arrays.",
    language: "TypeScript",
    topics: ["search", "divide and conquer"],
    code: `export function binarySearch(arr: number[], target: number) {
  let left = 0;
  let right = arr.length - 1;

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    if (arr[mid] === target) {
      return mid;
    }
    if (arr[mid] < target) {
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }

  return -1;
}`,
    authorUsername: "averycodes",
    tagSlugs: ["language-typescript", "topic-algorithms", "topic-search"],
    createdAtDaysAgo: 90,
    updatedAtDaysAgo: 30,
  },
  {
    slug: "top-k-frequent-elements",
    title: "Top K Frequent Elements",
    description: "Heap-based solution to retrieve the k most frequent integers.",
    language: "Python",
    topics: ["heap", "frequency counting"],
    code: `import heapq
from collections import Counter


def top_k_frequent(nums: list[int], k: int) -> list[int]:
    counts = Counter(nums)
    heap = [(-freq, value) for value, freq in counts.items()]
    heapq.heapify(heap)
    return [heapq.heappop(heap)[1] for _ in range(min(k, len(heap)))]
`,
    authorUsername: "caseyl",
    tagSlugs: ["language-python", "topic-algorithms", "topic-data-structures"],
    createdAtDaysAgo: 120,
    updatedAtDaysAgo: 20,
  },
  {
    slug: "kadanes-algorithm",
    title: "Kadane's Algorithm",
    description: "Maximum subarray sum using Kadane's approach.",
    language: "TypeScript",
    topics: ["dynamic programming"],
    code: `export function maxSubArray(nums: number[]): number {
  let current = nums[0];
  let best = nums[0];

  for (let i = 1; i < nums.length; i += 1) {
    current = Math.max(nums[i], current + nums[i]);
    best = Math.max(best, current);
  }

  return best;
}`,
    authorUsername: "caseyl",
    tagSlugs: ["language-typescript", "topic-algorithms", "topic-dynamic-programming"],
    createdAtDaysAgo: 60,
    updatedAtDaysAgo: 12,
  },
];

function daysAgo(days: number) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

async function main() {
  for (const tag of tagSeed) {
    await prisma.tag.upsert({
      where: { slug: tag.slug },
      update: {
        label: tag.label,
        description: tag.description,
        type: tag.type as any,
      },
      create: {
        slug: tag.slug,
        label: tag.label,
        description: tag.description,
        type: tag.type as any,
      },
    });
  }

  for (const user of userSeed) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {
        name: user.name,
        username: user.username,
        bio: user.bio,
        avatarUrl: user.avatarUrl,
        location: user.location,
        website: user.website,
        twitter: user.twitter,
        github: user.github,
      },
      create: {
        name: user.name,
        username: user.username,
        email: user.email,
        passwordHash: await bcrypt.hash(user.password, 10),
        bio: user.bio,
        avatarUrl: user.avatarUrl,
        location: user.location,
        website: user.website,
        twitter: user.twitter,
        github: user.github,
      },
    });
  }

  for (const snippet of snippetSeed) {
    const author = await prisma.user.findUnique({ where: { username: snippet.authorUsername } });
    if (!author) continue;

    const languageSlug = `language-${slugify(snippet.language)}`;
    if (!snippet.tagSlugs.includes(languageSlug)) {
      snippet.tagSlugs.push(languageSlug);
    }

    await prisma.snippet.upsert({
      where: { slug: snippet.slug },
      update: {
        title: snippet.title,
        description: snippet.description,
        language: snippet.language,
        topics: snippet.topics,
        code: snippet.code,
        complexity: estimateComplexity(snippet.code),
        isPublic: true,
        updatedAt: daysAgo(snippet.updatedAtDaysAgo),
        lastAnalyzedAt: daysAgo(snippet.updatedAtDaysAgo),
        tags: {
          set: snippet.tagSlugs.map((slug) => ({ slug })),
        },
      },
      create: {
        slug: snippet.slug,
        title: snippet.title,
        description: snippet.description,
        language: snippet.language,
        topics: snippet.topics,
        code: snippet.code,
        complexity: estimateComplexity(snippet.code),
        isPublic: true,
        authorId: author.id,
        createdAt: daysAgo(snippet.createdAtDaysAgo),
        updatedAt: daysAgo(snippet.updatedAtDaysAgo),
        lastAnalyzedAt: daysAgo(snippet.updatedAtDaysAgo),
        tags: {
          connect: snippet.tagSlugs.map((slug) => ({ slug })),
        },
      },
    });
  }

  console.log("Database seeded successfully.");
}

main()
  .catch((error) => {
    console.error("Failed to seed database", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
