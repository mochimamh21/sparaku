import { PageHeader } from "@/components/shared/PageHeader";
import { Card } from "@/components/ui/Card";
import { WalletForm } from "@/features/wallets/components/WalletForm";

export default function NewWalletPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title="Tambah Wallet" description="Buat akun/dompet baru dengan saldo awalnya." />
      <Card>
        <WalletForm />
      </Card>
    </div>
  );
}
