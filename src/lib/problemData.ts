import { useQuery } from '@tanstack/react-query';
import { call, type Schemas } from './api';
import { useSession } from './session';

export type ProblemCategory = Schemas['ProblemCategoryResponse'];
export type Problem = Schemas['ProblemResponse'];
export type ProblemSummary = Schemas['ProblemSummaryResponse'];

export const problemKeys = {
  categories: ['problem-categories'] as const,
  /** Prefix of every list and single problem. */
  all: ['problems'] as const,
  list: (cycleId?: string) => ['problems', 'list', cycleId ?? 'all'] as const,
  one: (id: string) => ['problems', 'one', id] as const,
};

/** Icons by category code (Material Community Icons names). New categories get the fallback. */
const CATEGORY_ICONS: Record<string, string> = {
  DISEASE: 'virus',
  PEST: 'bug',
  NUTRIENT_DEFICIENCY: 'leaf',
  IRRIGATION: 'water',
  SOIL: 'shovel',
  WEATHER: 'weather-partly-rainy',
  GROWTH: 'sprout',
  FLOWERING: 'flower',
  FRUIT_DEVELOPMENT: 'food-apple',
  WEED: 'grass',
  HARVEST: 'basket',
  POST_HARVEST: 'warehouse',
  MACHINERY: 'tractor',
};
export const categoryIcon = (code: string) => CATEGORY_ICONS[code] ?? 'dots-horizontal';

function useLoggedIn() {
  return !!useSession((s) => s.accessToken);
}

export function useProblemCategories() {
  return useQuery({
    queryKey: problemKeys.categories,
    queryFn: () => call((c) => c.GET('/api/v1/problem-categories')),
    enabled: useLoggedIn(),
    staleTime: 24 * 60 * 60 * 1000, // master data changes rarely
  });
}

/** The farmer's reported problems, newest first; of one crop if a cycle is given. */
export function useProblems(cycleId?: string) {
  return useQuery({
    queryKey: problemKeys.list(cycleId),
    queryFn: () => call((c) => c.GET('/api/v1/problems', { params: { query: { cycleId } } })),
    enabled: useLoggedIn(),
  });
}

export function useProblem(problemId: string) {
  return useQuery({
    queryKey: problemKeys.one(problemId),
    queryFn: () => call((c) => c.GET('/api/v1/problems/{problemId}', { params: { path: { problemId } } })),
    enabled: useLoggedIn() && !!problemId,
  });
}
