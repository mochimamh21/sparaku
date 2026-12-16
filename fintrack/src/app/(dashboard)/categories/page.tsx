import Link from "next/link";
import { connection } from "next/server";
import { Plus } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import { PageHeader } from "@/components/shared/PageHeader";
import { CategoryList } from "@/features/categories/components/CategoryList";
import { getCategories } from "@/lib/data";

export const instant = false;

export default async function CategoriesPage() {
  await connection();
  const items = await getCategories();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kategori"
        description="Kelola kategori pemasukan & pengeluaran. Kategori sistem tidak dapat diubah."
        actions={
          <Link href="/categories/new" className={buttonClass("primary")}>
            <Plus className="size-4" /> Tambah
          </Link>
        }
      />
      <CategoryList items={items} />
    </div>
  );
}
