import React, { useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";
import { SidebarLayout } from "../components/layout/SidebarLayout";
import { Card, CardBody, CardHeader } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Select } from "../components/ui/Select";
import { Badge } from "../components/ui/Badge";

const stages = ["new", "contacted", "proposal", "won", "lost"];

function emptyDealForm() {
  return { title: "", value: 0, stage: "new", close_date: "", company_id: "", contact_id: "" };
}

export function DealsPage() {
  const [pipeline, setPipeline] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [contacts, setContacts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyDealForm());

  const [dragBusyId, setDragBusyId] = useState(null);

  const selectedCompanyId = form.company_id;
  const contactListKey = useMemo(() => selectedCompanyId || "all", [selectedCompanyId]);

  async function loadPipeline() {
    const res = await api.get("/api/deals/pipeline");
    setPipeline(res.data.data);
  }

  async function loadCompanies() {
    const res = await api.get("/api/companies", { params: { limit: 100, offset: 0 } });
    setCompanies(res.data.data.items || []);
  }

  async function loadContactsForCompany(companyId) {
    if (!companyId) {
      setContacts([]);
      return;
    }
    const res = await api.get("/api/contacts", { params: { limit: 100, offset: 0, company_id: companyId } });
    setContacts(res.data.data.items || []);
  }

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        await Promise.all([loadPipeline(), loadCompanies()]);
      } catch (err) {
        setError(err?.response?.data?.error?.message || "Failed to load deals");
      } finally {
        setLoading(false);
      }
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // When company changes in the form, refresh contact dropdown.
    loadContactsForCompany(form.company_id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.company_id, contactListKey]);

  function startEdit(deal, companyId, contactId) {
    setEditingId(deal.id);
    setForm({
      title: deal.title || "",
      value: deal.value || 0,
      stage: deal.stage || "new",
      close_date: deal.close_date ? String(deal.close_date) : "",
      company_id: companyId || deal.company_id || "",
      contact_id: contactId || deal.contact_id || "",
    });
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyDealForm());
    setContacts([]);
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError(null);
    try {
      const payload = {
        title: form.title.trim(),
        value: Number(form.value || 0),
        stage: form.stage || "new",
        close_date: form.close_date ? form.close_date : null,
        company_id: form.company_id,
        contact_id: form.contact_id,
      };

      if (editingId) {
        await api.put(`/api/deals/${editingId}`, payload);
      } else {
        await api.post("/api/deals", payload);
      }

      resetForm();
      await loadPipeline();
    } catch (err) {
      setError(err?.response?.data?.error?.message || "Save failed");
    }
  }

  async function onDelete(id) {
    setError(null);
    try {
      await api.delete(`/api/deals/${id}`);
      if (editingId === id) resetForm();
      await loadPipeline();
    } catch (err) {
      setError(err?.response?.data?.error?.message || "Delete failed");
    }
  }

  async function onDropStage(dealId, nextStage) {
    if (!dealId || !nextStage) return;
    setDragBusyId(dealId);
    try {
      await api.patch(`/api/deals/${dealId}/stage`, { stage: nextStage });
      await loadPipeline();
    } catch (err) {
      setError(err?.response?.data?.error?.message || "Stage update failed");
    } finally {
      setDragBusyId(null);
    }
  }

  return (
    <SidebarLayout>
      <div className="mx-auto">
        <div className="flex items-start justify-between mb-5 gap-4">
          <div>
            <h1 className="text-2xl font-semibold">Sales Pipeline</h1>
            <p className="text-slate-600 mt-1">Drag cards between stages (updates instantly).</p>
          </div>
        </div>

        {loading ? <div className="text-slate-600">Loading...</div> : null}
        {error ? <div className="text-red-600 text-sm mb-4">{error}</div> : null}

        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold text-slate-900">{editingId ? "Edit deal" : "Create deal"}</div>
                <div className="text-xs text-slate-500 mt-1">Add new opportunities and keep your pipeline up to date.</div>
              </div>
              {editingId ? (
                <Button variant="ghost" type="button" onClick={resetForm}>
                  Cancel
                </Button>
              ) : null}
            </div>
          </CardHeader>
          <CardBody>
            <form onSubmit={onSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">Title</label>
                <Input
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Value</label>
                <Input
                  type="number"
                  min="0"
                  step="1"
                  value={form.value}
                  onChange={(e) => setForm((p) => ({ ...p, value: e.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Stage</label>
                <Select value={form.stage} onChange={(e) => setForm((p) => ({ ...p, stage: e.target.value }))}>
                  {stages.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Close date</label>
                <Input type="date" value={form.close_date} onChange={(e) => setForm((p) => ({ ...p, close_date: e.target.value }))} />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Company</label>
                <Select
                  value={form.company_id}
                  onChange={(e) => setForm((p) => ({ ...p, company_id: e.target.value, contact_id: "" }))}
                  required
                >
                  <option value="">Select company</option>
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">Contact</label>
                <Select
                  value={form.contact_id}
                  onChange={(e) => setForm((p) => ({ ...p, contact_id: e.target.value }))}
                  required
                  disabled={!form.company_id}
                >
                  <option value="">{!form.company_id ? "Select company first" : "Select contact"}</option>
                  {contacts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.first_name} {c.last_name}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="md:col-span-2 flex gap-2">
                <Button className="flex-1" variant="primary" type="submit">
                  {editingId ? "Save changes" : "Add deal"}
                </Button>
                <Button className="flex-none" variant="secondary" type="button" onClick={resetForm}>
                  Clear
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>

        {pipeline ? (
          <div className="grid grid-cols-1 xl:grid-cols-5 gap-4 overflow-x-auto">
            {stages.map((stage) => (
              <div key={stage} className="rounded-xl border border-slate-200 bg-white p-3 min-w-[240px]">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Badge value={stage} />
                  </div>
                  <div className="text-xs text-slate-500">{pipeline[stage]?.length || 0}</div>
                </div>
                <div
                  className="space-y-2 min-h-[140px] rounded-lg p-1"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    const dealId = e.dataTransfer.getData("text/plain");
                    onDropStage(dealId, stage);
                  }}
                >
                  {(pipeline[stage] || []).map((deal) => (
                    <div
                      key={deal.id}
                      className="border rounded-lg p-3 bg-slate-50 cursor-grab active:cursor-grabbing hover:bg-slate-100"
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData("text/plain", deal.id)}
                      title={`Deal: ${deal.title}`}
                    >
                      <div className="font-medium text-sm text-slate-900">{deal.title}</div>
                      <div className="text-xs text-slate-600 truncate">
                        {deal.company_name || deal.company_id} · {deal.contact_name || deal.contact_id}
                      </div>
                      <div className="text-xs text-slate-900 mt-2 font-semibold">{deal.value}</div>
                      <div className="flex items-center justify-between gap-2 mt-2">
                        <Button
                          variant="secondary"
                          type="button"
                          className="h-7 px-2.5 text-xs"
                          onClick={() => startEdit(deal, deal.company_id, deal.contact_id)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="danger"
                          type="button"
                          className="h-7 px-2.5 text-xs"
                          onClick={() => onDelete(deal.id)}
                        >
                          Delete
                        </Button>
                      </div>
                      {dragBusyId === deal.id ? <div className="text-xs text-slate-500 mt-2">Updating...</div> : null}
                    </div>
                  ))}
                  {!pipeline[stage]?.length ? (
                    <div className="text-xs text-slate-400">Drop deals here</div>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </SidebarLayout>
  );
}

