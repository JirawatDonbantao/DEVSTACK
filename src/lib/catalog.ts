import type { Technology } from "@/types/domain";

export type CatalogFilters = {
  query?: string;
  category?: string;
  difficulty?: string;
  useCase?: string;
  sort?: string;
};

export function filterTechnologies(catalog: Technology[], filters: CatalogFilters = {}) {
  const query = filters.query?.trim().toLowerCase() ?? "";
  const filtered = catalog.filter((technology) => {
    const haystack = [technology.name, technology.shortDescription, technology.description, technology.category, ...technology.tags, ...technology.useCases].join(" ").toLowerCase();
    return (!query || haystack.includes(query))
      && (!filters.category || technology.category === filters.category)
      && (!filters.difficulty || technology.difficulty === filters.difficulty)
      && (!filters.useCase || technology.useCases.some((useCase) => useCase.toLowerCase() === filters.useCase?.toLowerCase()));
  });

  return [...filtered].sort((left, right) => {
    if (filters.sort === "alphabetical") return left.name.localeCompare(right.name);
    if (filters.sort === "beginner") return right.scores.beginnerFriendly - left.scores.beginnerFriendly;
    if (filters.sort === "performance") return right.scores.performance - left.scores.performance;
    if (filters.sort === "speed") return right.scores.developmentSpeed - left.scores.developmentSpeed;
    return right.popularity - left.popularity || left.name.localeCompare(right.name);
  });
}
