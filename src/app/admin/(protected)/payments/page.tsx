import { PaymentsTable } from "@/components/admin/PaymentsTable";

export default function AdminPaymentsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Payments &amp; Screenshot Verification</h1>
        <p className="text-sm text-slate-400">
          Inspect uploaded payment proofs, zoom/download screenshots, and approve or reject payments.
        </p>
      </div>
      <PaymentsTable />
    </div>
  );
}
