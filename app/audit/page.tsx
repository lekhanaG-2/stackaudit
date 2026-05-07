import AuditWorkspace from "@/components/audit/AuditWorkspace";

export default function AuditPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto max-w-7xl px-6 py-10 sm:px-8">
        <div className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-slate-950/95 via-slate-900/90 to-slate-950/95 p-6 shadow-2xl shadow-black/40">
          <AuditWorkspace />
        </div>
      </div>
    </main>
  );
}
