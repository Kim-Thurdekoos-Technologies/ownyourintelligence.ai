import authorsData from '../data/authors.json';

export interface AuthorProfile {
  slug: string;
  name: string;
  role: string;
  bio: string;
  github?: string;
  website?: string;
}

export const AUTHORS: readonly AuthorProfile[] = authorsData;

const authorMap = new Map<string, AuthorProfile>(AUTHORS.map((author) => [author.slug, author]));

export function getAuthor(slug: string): AuthorProfile {
  const author = authorMap.get(slug);
  if (!author) {
    throw new Error(
      `Unknown author slug "${slug}". Add this author to src/data/authors.json before referencing them.`,
    );
  }
  return author;
}

export function listAuthorSlugs(): string[] {
  return AUTHORS.map((author) => author.slug);
}
