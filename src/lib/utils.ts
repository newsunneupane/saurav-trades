import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export interface CategoryNode {
  _id: string;
  name: string;
  slug: string;
  parentId?: string | null;
  depth: number;
  children: CategoryNode[];
}

export function levelLabel(depth: number): string {
  if (depth <= 0) return "top";
  return `sub${depth}`;
}

export interface CategoryFlat {
  _id: string;
  name: string;
  slug: string;
  parentId?: string | null;
  sortOrder: number;
  active: boolean;
}

export function buildCategoryTree<
  T extends { _id: string; name: string; slug?: string; parentId?: string | null }>(
  categories: T[]
): CategoryNode[] {
  const byId = new Map<string, T & { depth?: number }>();
  categories.forEach((c) => byId.set(c._id, c));

  const children = new Map<string, T[]>();
  const roots: T[] = [];
  for (const c of categories) {
    if (c.parentId && byId.has(c.parentId)) {
      const list = children.get(c.parentId) ?? [];
      list.push(c);
      children.set(c.parentId, list);
    } else {
      roots.push(c);
    }
  }

  const order = new Map<string, number>();
  const visited = new Set<string>();
  const visit = (id: string, depth: number) => {
    if (visited.has(id)) return;
    visited.add(id);
    order.set(id, depth);
    for (const child of children.get(id) ?? []) visit(child._id, depth + 1);
  };
  for (const r of roots) visit(r._id, 0);
  for (const c of categories) visit(c._id, 0);

  const sorted = [...categories].sort((a, b) => {
    const da = order.get(a._id) ?? 0;
    const db = order.get(b._id) ?? 0;
    if (da !== db) return da - db;
    return 0;
  });

  const build = (parentId: string | null, depth: number): CategoryNode[] =>
    sorted
      .filter((c) => (c.parentId ?? null) === parentId)
      .map((c) => ({
        _id: c._id,
        name: c.name,
        slug: c.slug ?? "",
        parentId: c.parentId,
        depth,
        children: build(c._id, depth + 1),
      }));

  return build(null, 0);
}

export function getDescendantIds<T extends { _id: string; parentId?: string | null }>(
  categories: T[],
  id: string
): string[] {
  const byId = new Map<string, T>();
  categories.forEach((c) => byId.set(c._id, c));
  if (!byId.has(id)) return [id];

  const children = new Map<string, string[]>();
  for (const c of categories) {
    if (c.parentId && byId.has(c.parentId)) {
      const list = children.get(c.parentId) ?? [];
      list.push(c._id);
      children.set(c.parentId, list);
    }
  }

  const result: string[] = [];
  const queue = [id];
  while (queue.length) {
    const current = queue.shift()!;
    result.push(current);
    queue.push(...(children.get(current) ?? []));
  }
  return result;
}

export function formatCurrency(n: number): string {
  return `Rs ${(n || 0).toLocaleString("en-IN")}`;
}