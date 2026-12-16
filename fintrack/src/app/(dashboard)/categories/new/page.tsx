import { PageHeader } from "@/components/shared/PageHeader";
import { Card } from "@/components/ui/Card";
import { CategoryForm } from "@/features/categories/components/CategoryForm";

export default function NewCategoryPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title="Tambah Kategori" description="Buat kategori pemasukan atau pengeluaran." />
      <Card>
        <CategoryForm />
      </Card>
    </div>
  );
}
