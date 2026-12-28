export const getPagination = (page: number, total: number, pageSize: number) => {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(Math.max(1, page), pageCount);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, total);

  return { currentPage, pageCount, startIndex, endIndex };
};

export const changePageAndScrollToTop = (page: number, onPageChange: (page: number) => void) => {
  onPageChange(page);
  window.scrollTo(0, 0);
};
