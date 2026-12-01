import { useState } from "react";
import { Plus } from "lucide-react";
import ListPager from "@/components/molecules/ListPager";
import ListPageTemplate from "@/components/templates/list/ListPageTemplate";
import { Button, DataTable } from "@/design-system";
import {
  GeneratedCodeDialog,
  publicIntakeUiCopy,
  renderPublicIntakeActions,
  usePublicIntakeContext,
} from "@/features/public-intake";
import type { GeneratedPublicIntakeCode } from "@/api/public-intake/schema";

export default function PublicIntakeCodes() {
  const {
    items,
    loading,
    generating,
    columns,
    pagination,
    setLimit,
    nextPage,
    prevPage,
    generateCode,
  } = usePublicIntakeContext();
  const [issued, setIssued] = useState<GeneratedPublicIntakeCode | null>(null);

  async function handleGenerate() {
    const result = await generateCode();
    if (result) {
      setIssued(result);
    }
  }

  return (
    <>
      <ListPageTemplate
        title={publicIntakeUiCopy.list.title}
        description={publicIntakeUiCopy.list.description}
        actions={
          <Button
            className="w-full sm:w-auto"
            icon={<Plus aria-hidden className="size-4" />}
            loading={generating}
            onClick={() => void handleGenerate()}
          >
            {publicIntakeUiCopy.list.generateAction}
          </Button>
        }
        loading={loading}
        isEmpty={items.length === 0}
        emptyMessage={publicIntakeUiCopy.list.emptyMessage}
        pager={
          <ListPager
            pagination={pagination}
            loading={loading}
            onLimitChange={(limit) => void setLimit(limit)}
            onPrev={() => void prevPage()}
            onNext={() => void nextPage()}
          />
        }
      >
        <DataTable
          rows={items}
          columns={columns}
          getId={(item) => item.idPublicIntakeCodes}
          renderActions={renderPublicIntakeActions}
        />
      </ListPageTemplate>

      {issued ? (
        <GeneratedCodeDialog issued={issued} onClose={() => setIssued(null)} />
      ) : null}
    </>
  );
}
