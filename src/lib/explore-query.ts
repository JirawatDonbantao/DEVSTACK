import { getExploreRole, type ExploreRoleId } from "@/lib/explore-roles";
import { compareByDifficulty, compareByName, type PublicTechnology } from "@/lib/technologies";

// Explore keeps its whole state in the URL (?q=&role=&sort=) so reload, Back and shared links all work.
export const MAX_QUERY_LENGTH = 120;
export const sortOptions = [
  { id: "az", label: "A–Z" },
  { id: "easiest", label: "Easiest first" },
] as const;
export type SortId = (typeof sortOptions)[number]["id"];

export type ExploreQuery = {
  q: string;
  role: ExploreRoleId | null;
  sort: SortId;
  /** True when q is over the limit: we show a message instead of silently cutting the text. */
  queryTooLong: boolean;
  notices: string[];
};

type RawParams = Record<string, string | string[] | undefined>;

/** Repeated keys (?role=a&role=b) are only accepted when every value is the same. */
function single(value: string | string[] | undefined): { value: string | undefined; conflict: boolean } {
  if (Array.isArray(value)) {
    const unique = [...new Set(value)];
    return unique.length === 1 ? { value: unique[0], conflict: false } : { value: undefined, conflict: unique.length > 1 };
  }
  return { value, conflict: false };
}

export function parseExploreQuery(params: RawParams): ExploreQuery {
  let reset = false;

  const rawQ = single(params.q);
  reset ||= rawQ.conflict;
  const q = (rawQ.value ?? "").trim();

  const rawRole = single(params.role);
  const role = getExploreRole(rawRole.value)?.id ?? null;
  reset ||= rawRole.conflict || (rawRole.value !== undefined && rawRole.value !== "" && role === null);

  const rawSort = single(params.sort);
  const sort = sortOptions.find((option) => option.id === rawSort.value)?.id ?? "az";
  reset ||= rawSort.conflict || (rawSort.value !== undefined && rawSort.value !== "" && sort !== rawSort.value);

  const notices = reset ? ["Some search settings were reset. Review the current filters."] : [];
  return { q, role, sort, queryTooLong: q.length > MAX_QUERY_LENGTH, notices };
}

/** Builds a clean /technologies URL, leaving out defaults so links stay short and canonical. */
export function exploreHref(query: { q?: string; role?: string | null; sort?: SortId }) {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.role) params.set("role", query.role);
  if (query.sort && query.sort !== "az") params.set("sort", query.sort);
  const search = params.toString();
  return search ? `/technologies?${search}` : "/technologies";
}

export function searchTechnologies(list: readonly PublicTechnology[], query: Pick<ExploreQuery, "q" | "role" | "sort" | "queryTooLong">) {
  const needle = query.queryTooLong ? "" : query.q.toLowerCase();
  const matches = list.filter((technology) => {
    if (query.role && !technology.roles.some((role) => role.id === query.role)) return false;
    if (!needle) return true;
    const haystack = [technology.name, technology.summary, technology.categoryLabel, ...technology.roles.map((role) => role.label), ...technology.useCases, ...technology.languages]
      .join(" ")
      .toLowerCase();
    return haystack.includes(needle);
  });
  return [...matches].sort(query.sort === "easiest" ? compareByDifficulty : compareByName);
}
