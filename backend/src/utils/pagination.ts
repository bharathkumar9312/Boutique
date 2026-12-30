import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from '@boutique/shared';

export function parsePagination(pageInput?: unknown, limitInput?: unknown) {
  const page = Math.max(1, Number(pageInput) || 1);
  const rawLimit = Number(limitInput) || DEFAULT_PAGE_SIZE;
  const limit = Math.min(MAX_PAGE_SIZE, Math.max(1, rawLimit));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

export function buildPaginationMeta(page: number, limit: number, total: number) {
  return {
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}
