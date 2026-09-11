import { useQuery } from "@tanstack/react-query";
import defaultData from "../data/data";
import { fetchPortfolioContent, mergePortfolioContent } from "../lib/content";

export const CONTENT_QUERY_KEY = ["portfolio-content"];

export const usePortfolio = () => {
  const { data: override, isLoading, error } = useQuery({
    queryKey: CONTENT_QUERY_KEY,
    queryFn: fetchPortfolioContent,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
    retry: 1,
    refetchOnWindowFocus: false,
  });

  // CMS JSON in public/content/portfolio.json overrides bundled default.
  // If fetch fails / is empty, fall back to bundled data so UI never blanks.
  const data = mergePortfolioContent(defaultData, override ?? undefined);

  return {
    data,
    isLoading,
    error: error ?? null,
  };
};
