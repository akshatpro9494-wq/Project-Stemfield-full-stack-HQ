import type {
  InnovationProject,
  InsightItem,
  InstitutionProfile,
  JobVacancy,
  SearchResultItem,
  SolutionProfile,
} from '../types/domain.js';

export function normalizeSearchQuery(rawQuery: string): string {
  return rawQuery
    .toLowerCase()
    .replace(/[^\w\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface SearchCorpus {
  institutions: InstitutionProfile[];
  solutions: SolutionProfile[];
  projects: InnovationProject[];
  insights: InsightItem[];
  jobs: JobVacancy[];
}

function scoreField(text: string, tokens: string[], weight: number): number {
  const lower = text.toLowerCase();
  let score = 0;
  for (const token of tokens) {
    if (lower === token) score += weight * 2;
    else if (lower.includes(token)) score += weight;
  }
  return score;
}

function buildSnippet(text: string, maxLen = 180): string {
  const clean = text.trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

export function searchPublicContent(
  corpus: SearchCorpus,
  rawQuery: string,
  categoryFilter = 'all',
  limit = 20
): SearchResultItem[] {
  const normalized = normalizeSearchQuery(rawQuery);
  const tokens = normalized ? normalized.split(' ').filter((t) => t.length >= 2) : [];

  const candidates: SearchResultItem[] = [];

  for (const inst of corpus.institutions) {
    if (inst.status !== 'published') continue;
    const score =
      tokens.length === 0
        ? 10
        : scoreField(inst.name, tokens, 12) +
          scoreField(inst.category, tokens, 6) +
          scoreField(inst.summary, tokens, 5) +
          scoreField(inst.overview, tokens, 3) +
          scoreField(inst.focusAreas.join(' '), tokens, 4);
    if (score > 0) {
      candidates.push({
        id: inst.id,
        type: 'institution',
        title: inst.name,
        category: inst.category,
        snippet: buildSnippet(inst.summary),
        href: `/ecosystem/${inst.slug}`,
        score,
        isPreviewFixture: inst.isPreviewFixture,
      });
    }
  }

  for (const sol of corpus.solutions) {
    if (sol.status !== 'published') continue;
    const score =
      tokens.length === 0
        ? 10
        : scoreField(sol.title, tokens, 12) +
          scoreField(sol.category, tokens, 6) +
          scoreField(sol.summary, tokens, 5) +
          scoreField(sol.overview, tokens, 3) +
          scoreField(sol.educationalObjectives.join(' '), tokens, 3);
    if (score > 0) {
      candidates.push({
        id: sol.id,
        type: 'solution',
        title: sol.title,
        category: sol.category,
        snippet: buildSnippet(sol.summary),
        href: `/solutions/${sol.slug}`,
        score,
        isPreviewFixture: sol.isPreviewFixture,
      });
    }
  }

  for (const proj of corpus.projects) {
    if (proj.status !== 'published') continue;
    const score =
      tokens.length === 0
        ? 10
        : scoreField(proj.title, tokens, 12) +
          scoreField(proj.category, tokens, 6) +
          scoreField(proj.summary, tokens, 5) +
          scoreField(proj.technicalExplanation, tokens, 3);
    if (score > 0) {
      candidates.push({
        id: proj.id,
        type: 'project',
        title: proj.title,
        category: proj.category,
        snippet: buildSnippet(proj.summary),
        href: `/innovation/${proj.slug}`,
        score,
        isPreviewFixture: proj.isPreviewFixture,
      });
    }
  }

  for (const item of corpus.insights) {
    if (item.status !== 'published') continue;
    const score =
      tokens.length === 0
        ? 10
        : scoreField(item.title, tokens, 12) +
          scoreField(item.category, tokens, 6) +
          scoreField(item.summary, tokens, 5);
    if (score > 0) {
      candidates.push({
        id: item.id,
        type: item.kind === 'event' ? 'event' : 'article',
        title: item.title,
        category: item.category,
        snippet: buildSnippet(item.summary),
        href: `/insights/${item.slug}`,
        score,
        isPreviewFixture: item.isPreviewFixture,
      });
    }
  }

  for (const job of corpus.jobs) {
    if (job.vacancyStatus !== 'open' && job.vacancyStatus !== 'closed') continue;
    const score =
      tokens.length === 0
        ? 8
        : scoreField(job.title, tokens, 12) +
          scoreField(job.department, tokens, 6) +
          scoreField(job.summary, tokens, 5) +
          scoreField(job.location, tokens, 4);
    if (score > 0) {
      candidates.push({
        id: job.id,
        type: 'job',
        title: job.title,
        category: `${job.department} · ${job.location}`,
        snippet: buildSnippet(job.summary),
        href: `/careers/${job.slug}`,
        score,
        isPreviewFixture: job.isPreviewFixture,
      });
    }
  }

  // Corporate overview static entry
  const corporateKeywords =
    'stemfield eduventures private limited corporate about partnerships jabalpur governance';
  const corpScore =
    tokens.length === 0 ? 6 : scoreField(corporateKeywords, tokens, 8);
  if (corpScore > 0) {
    candidates.push({
      id: 'corporate-about',
      type: 'corporate',
      title: 'About Stemfield Eduventures Private Limited',
      category: 'Corporate Identity',
      snippet:
        'Corporate profile, governance distinctions across associated Stemfield entities, and proposed organizational vision.',
      href: '/about',
      score: corpScore,
      isPreviewFixture: false,
    });
  }

  const filtered =
    categoryFilter === 'all'
      ? candidates
      : candidates.filter((item) => item.type === categoryFilter);

  return filtered
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title))
    .slice(0, Math.max(1, Math.min(limit, 50)));
}
