const VALID_AVATAR_IDS = new Set([
  "user-freelancer-1",
  "user-fl-2",
  "user-fl-3",
  "user-fl-4",
  "user-fl-5",
  "user-fl-6",
  "user-fl-7",
  "user-fl-8",
  "user-fl-9",
  "user-fl-10",
  "user-fl-11",
  "user-fl-12",
  "user-fl-13",
  "user-fl-14",
  "user-fl-15",
]);

const VALID_COVER_SLUGS = new Set([
  "dev-and-it",
  "content-and-translation",
  "design-and-creativity",
  "marketing-and-sales",
  "business",
  "engineering-and-architecture",
  "audio-and-music",
  "ai-services",
]);

const CAT_ID_TO_SLUG: Record<string, string> = {
  "cat-dev": "dev-and-it",
  "cat-content": "content-and-translation",
  "cat-design": "design-and-creativity",
  "cat-marketing": "marketing-and-sales",
  "cat-business": "business",
  "cat-engineering": "engineering-and-architecture",
  "cat-audio": "audio-and-music",
  "cat-ai": "ai-services",
};

export function getAvatarUrl(userId: string, storedAvatar?: string | null): string {
  // Phase 5 — a user-uploaded avatar (internal /api/uploads/[id] URL,
  // stored in users.avatar) wins over the seeded default avatar.
  if (storedAvatar?.startsWith("/api/uploads/")) {
    return storedAvatar;
  }
  if (VALID_AVATAR_IDS.has(userId)) {
    return `/avatars/${userId}.jpg`;
  }
  return "/avatars/user-fl-2.jpg";
}

export function getCategoryCoverUrl(slugOrId?: string | null): string {
  if (!slugOrId) return "/covers/dev-and-it.jpg";
  if (VALID_COVER_SLUGS.has(slugOrId)) return `/covers/${slugOrId}.jpg`;
  const mapped = CAT_ID_TO_SLUG[slugOrId];
  if (mapped) return `/covers/${mapped}.jpg`;
  return "/covers/dev-and-it.jpg";
}
