import defaultData from "../data/data";

export const usePortfolio = () => {
  return {
    data: defaultData,
    isLoading: false,
    error: null,
  };
};
