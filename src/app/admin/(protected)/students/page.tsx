import { StudentsTable } from "@/components/admin/StudentsTable";

export default function AdminStudentsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Registered Students</h1>
        <p className="text-sm text-slate-400">
          Search, filter, inspect student links, and export records to CSV.
        </p>
      </div>
      <StudentsTable />
    </div>
  );
}
