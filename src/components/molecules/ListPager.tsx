import type { PaginationMeta } from "@/api/shared/contracts";
import { Pagination } from "@/design-system";

const PAGE_SIZES = [5, 10, 20, 50];

interface ListPagerProps {
  pagination: PaginationMeta;
  loading?: boolean;
  onLimitChange: (limit: number) => void;
  onPrev: () => void;
  onNext: () => void;
}

export default function ListPager({
  pagination,
  loading = false,
  onLimitChange,
  onPrev,
  onNext,
}: ListPagerProps) {
  return (
    <Pagination
      page={pagination.currentPage}
      totalPages={pagination.totalPages}
      total={pagination.total}
      pageSize={pagination.limit}
      pageSizes={PAGE_SIZES}
      hasNextPage={pagination.hasNextPage}
      disabled={loading}
      onPageSizeChange={onLimitChange}
      onPrevious={onPrev}
      onNext={onNext}
    />
  );
}
