import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card } from "@/components/ui/Card";
import { CategoryForm } from "@/features/categories/components/CategoryForm";
import { getCategoryForEdit } from "@/lib/data";

// Dirender saat request: bergantung pada params dan store yang bisa berubah.
export const instant = false;

export default async function EditCategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const category = await getCategoryForEdit(id);
  // Kategori sistem tak dapat diubah (DATABASE_DESIGN §4.3).
  if (!category || category.isSystem) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title="Ubah Kategori" description="Perbarui nama, jenis, warna, atau ikon." />
      <Card>
        <CategoryForm category={category} />
      </Card>
    </div>
  );
}
