import type { LearningPath, StackTemplate, Technology } from "@/types/domain";

type CatalogInput = {
  technologies: Technology[];
  stackTemplates: StackTemplate[];
  comparisonPresets: { slug: string; items: string[] }[];
  learningPaths: LearningPath[];
};

export function validateCatalog(input: CatalogInput) {
  const issues: string[] = [];
  const slugs = new Set<string>();

  for (const technology of input.technologies) {
    if (slugs.has(technology.slug)) issues.push(`Duplicate technology slug: ${technology.slug}`);
    slugs.add(technology.slug);
  }

  for (const technology of input.technologies) {
    for (const score of Object.values(technology.scores)) {
      if (!Number.isInteger(score) || score < 1 || score > 5) issues.push(`Invalid score for ${technology.slug}`);
    }
    for (const url of [technology.website, technology.documentation, technology.github].filter(Boolean)) {
      try { new URL(url as string); } catch { issues.push(`Invalid URL for ${technology.slug}: ${url}`); }
    }
    for (const relatedSlug of technology.worksWith) {
      if (!slugs.has(relatedSlug)) issues.push(`Unknown works-with technology: ${technology.slug} -> ${relatedSlug}`);
    }
    for (const relatedSlug of technology.alternatives) {
      if (!slugs.has(relatedSlug)) issues.push(`Unknown alternative technology: ${technology.slug} -> ${relatedSlug}`);
    }
  }
  for (const stack of input.stackTemplates) {
    for (const item of stack.technologies) if (!slugs.has(item.technologySlug)) issues.push(`Unknown stack technology: ${item.technologySlug}`);
  }
  for (const preset of input.comparisonPresets) {
    for (const slug of preset.items) if (!slugs.has(slug)) issues.push(`Unknown comparison technology: ${slug}`);
  }
  for (const path of input.learningPaths) {
    for (const step of path.steps) if (step.technologySlug && !slugs.has(step.technologySlug)) issues.push(`Unknown learning technology: ${step.technologySlug}`);
  }
  return [...new Set(issues)];
}
