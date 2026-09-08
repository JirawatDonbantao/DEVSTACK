import type { Technology } from "@/types/domain";

type TechnologyRelationSource = Pick<Technology, "slug" | "worksWith" | "alternatives">;

export type TechnologyRelationSeed = {
  sourceSlug: string;
  targetSlug: string;
  kind: "works_with" | "alternative";
};

export function buildTechnologyRelations(
  technologies: TechnologyRelationSource[],
): TechnologyRelationSeed[] {
  const relations: TechnologyRelationSeed[] = [];
  const seen = new Set<string>();

  function addRelation(relation: TechnologyRelationSeed) {
    const key = `${relation.sourceSlug}:\0${relation.targetSlug}:\0${relation.kind}`;
    if (seen.has(key)) return;

    seen.add(key);
    relations.push(relation);
  }

  for (const technology of technologies) {
    for (const targetSlug of technology.worksWith) {
      addRelation({
        sourceSlug: technology.slug,
        targetSlug,
        kind: "works_with",
      });
    }

    for (const targetSlug of technology.alternatives) {
      addRelation({
        sourceSlug: technology.slug,
        targetSlug,
        kind: "alternative",
      });
    }
  }

  return relations;
}
