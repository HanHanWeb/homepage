import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

import { BLOG_DIR } from "@/lib/blog-dir";
import { postCover, type Post } from "@/lib/blog";

/** 文章存储（仅服务端）：blog/<slug>/index.md，资源同目录由 /blog/<slug>/<file> 提供。 */

type PostMeta = Pick<
  Post,
  "title" | "description" | "category" | "tags" | "createdAt"
>;

function parseFrontMatter(raw: string): { meta: PostMeta; body: string } {
  const meta: PostMeta = {
    title: "",
    description: "",
    category: "随笔",
    tags: [],
    createdAt: "",
  };
  let body = raw;
  const matched = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (matched) {
    body = raw.slice(matched[0].length);
    for (const line of matched[1].split(/\r?\n/)) {
      const kv = line.match(/^([A-Za-z_]+)\s*:\s*(.*)$/);
      if (!kv) continue;
      const key = kv[1].toLowerCase();
      const value = kv[2].trim();
      if (key === "title") meta.title = value;
      else if (key === "description") meta.description = value;
      else if (key === "category") meta.category = value;
      else if (key === "date" || key === "createdat") meta.createdAt = value;
      else if (key === "tags") {
        meta.tags = value
          .replace(/^\[/, "")
          .replace(/\]$/, "")
          .split(/[,，]/)
          .map((t) => t.trim().replace(/^["']|["']$/g, ""))
          .filter(Boolean);
      }
    }
  }
  return { meta, body };
}

function countWords(body: string): number {
  const text = body
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/[#>*`~|_\-[\]()]/g, " ");
  const cjk = text.match(/[\u3400-\u9fff]/g)?.length ?? 0;
  const latinWords = text
    .replace(/[\u3400-\u9fff]/g, " ")
    .split(/\s+/)
    .filter((w) => /[A-Za-z0-9]/.test(w)).length;
  return cjk + latinWords;
}

async function readPost(slug: string): Promise<Post | null> {
  if (!slug || slug.includes("/") || slug.includes("\\") || slug.includes(".."))
    return null;
  let raw: string;
  try {
    raw = await readFile(path.join(BLOG_DIR, slug, "index.md"), "utf8");
  } catch {
    return null;
  }
  // 统一为 LF：CRLF 的 \r\n\r\n 不含连续两个 \n，会让正文按空行分块的解析失效
  raw = raw.replace(/\r\n/g, "\n");
  const { meta, body } = parseFrontMatter(raw);
  if (!meta.title) return null;
  return {
    id: 0,
    slug,
    title: meta.title,
    description: meta.description,
    category: meta.category,
    tags: meta.tags,
    wordCount: countWords(body),
    createdAt: meta.createdAt,
    content: body,
  };
}

let cache: { posts: Post[]; at: number } | null = null;
const CACHE_MS = 60_000;

export async function listPosts(): Promise<Post[]> {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.posts;
  const entries = await readdir(BLOG_DIR, { withFileTypes: true }).catch(
    () => [],
  );
  const posts: Post[] = [];
  for (const [i, entry] of entries.entries()) {
    if (!entry.isDirectory() || entry.name.startsWith(".")) continue;
    const post = await readPost(entry.name);
    if (post) posts.push({ ...post, id: i });
  }
  posts.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  cache = { posts, at: Date.now() };
  return posts;
}

export async function getPost(slug: string): Promise<Post | null> {
  if (cache && Date.now() - cache.at < CACHE_MS) {
    const cached = cache.posts.find((p) => p.slug === slug);
    if (cached) return cached;
  }
  return readPost(slug);
}

export function postExcerpt(post: Post, max = 100): string {
  if (post.description) return post.description;
  const text = (post.content ?? "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/[#>*`~|_\-[\]()]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

export function postOgImage(post: Post): string | undefined {
  return postCover(post);
}
