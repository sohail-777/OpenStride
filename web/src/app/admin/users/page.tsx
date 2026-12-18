"use client";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { api, errorMessage } from "@/lib/api";
import type { User } from "@/lib/types";
import { Badge, Input, Select, Spinner } from "@/components/Ui";
import { Modal, PageHead, Table, Tabs } from "@/components/admin/shared";
import { date, titleCase } from "@/lib/format";
import { useUI } from "@/store/ui";

const ROLES = ["super_admin", "operations_admin", "product_manager", "content_editor", "support_staff"];
export default function Page() {
  const qc = useQueryClient(); const toast = useUI((s) => s.toast); const [tab, setTab] = useState("staff"); const [open, setOpen] = useState(false); const [f, setF] = useState({ name: "", email: "", password: "", role: "support_staff" }); const [err, setErr] = useState("");
  const staff = useQuery({ queryKey: ["admin-staff"], queryFn: () => api.get<(User & { active: boolean; createdAt: string })[]>("/admin/users"), retry: false });
  const logs = useQuery({ queryKey: ["admin-audit"], queryFn: () => api.getWithMeta<any[]>("/admin/audit-logs", { limit: 50 }), enabled: tab === "audit", retry: false });
  const add = useMutation({ mutationFn: () => api.post("/admin/users", f), onSuccess: () => { toast("Staff user created"); setOpen(false); setF({ name: "", email: "", password: "", role: "support_staff" }); qc.invalidateQueries({ queryKey: ["admin-staff"] }); }, onError: (e) => setErr(errorMessage(e)) });
  const upd = useMutation({ mutationFn: (v: { id: string; role?: string; active?: boolean }) => api.patch(`/admin/users/${v.id}`, { role: v.role, active: v.active }), onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-staff"] }), onError: (e) => toast(errorMessage(e), "error") });
  if (staff.error) return <div className="card p-10 text-center text-sm text-navy-500">Only super admins can manage staff and view the audit log.</div>;
  return (
    <div>
      <PageHead title="Staff & audit" sub="Roles, permissions and an immutable trail of admin actions" action={tab === "staff" && <button onClick={() => { setErr(""); setOpen(true); }} className="btn btn-primary btn-sm"><Plus className="h-4 w-4" />Add staff</button>} />
      <Tabs tabs={[["staff", "Staff"], ["audit", "Audit log"]]} value={tab} onChange={setTab} />
      {tab === "staff" ? (staff.isLoading ? <Spinner /> : <Table head={["Name", "Email", "Role", "Joined", "Active"]}>{(staff.data || []).map((u) => <tr key={u._id}><td className="font-semibold">{u.name}</td><td>{u.email}</td><td><select value={u.role} onChange={(e) => upd.mutate({ id: u._id, role: e.target.value })} className="field !w-auto !py-1.5 text-xs" aria-label="Role">{ROLES.map((r) => <option key={r} value={r}>{titleCase(r)}</option>)}</select></td><td>{date(u.createdAt)}</td><td><button onClick={() => upd.mutate({ id: u._id, active: !u.active })}><Badge status={u.active ? "active" : "expired"}>{u.active ? "Active" : "Disabled"}</Badge></button></td></tr>)}</Table>)
      : (logs.isLoading ? <Spinner /> : <Table head={["When", "Actor", "Action", "Target", "IP"]} empty={logs.data?.data.length ? undefined : "No activity yet."}>{(logs.data?.data || []).map((l) => <tr key={l._id}><td className="whitespace-nowrap">{date(l.createdAt, true)}</td><td>{l.actorEmail || "-"}</td><td className="font-semibold">{l.action}</td><td className="max-w-xs truncate">{l.target}</td><td className="text-xs text-navy-400">{l.ip}</td></tr>)}</Table>)}
      <Modal open={open} onClose={() => setOpen(false)} title="Add staff user">
        <form onSubmit={(e) => { e.preventDefault(); setErr(""); add.mutate(); }} className="space-y-4"><Input label="Name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required /><Input label="Email" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required /><Input label="Temporary password" type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required hint="8+ characters with a letter and a number" /><Select label="Role" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>{ROLES.map((r) => <option key={r} value={r}>{titleCase(r)}</option>)}</Select>{err && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{err}</p>}<button className="btn btn-primary w-full" disabled={add.isPending}>{add.isPending ? <Spinner /> : "Create user"}</button></form>
      </Modal>
    </div>
  );
}
