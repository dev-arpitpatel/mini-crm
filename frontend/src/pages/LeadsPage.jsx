import React, { useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";
import { SidebarLayout } from "../components/layout/SidebarLayout";
import { Card, CardBody, CardHeader } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Select } from "../components/ui/Select";
import { Badge } from "../components/ui/Badge";
import { Modal } from "../components/ui/Modal";

const statuses = ["new", "contacted", "qualified", "lost"];

function emptyLeadForm() {
  return { name: "", email: "", phone: "", source: "", status: "new" };
}

export function LeadsPage() {
  const [leads, setLeads] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [leadForm, setLeadForm] = useState(emptyLeadForm());

  const [convertLeadId, setConvertLeadId] = useState(null); // opens modal when not null
  const [convertForm, setConvertForm] = useState({
    company_id: "",
    deal: { title: "", value: 0, stage: "new", close_date: "" },
  });
  const [convertLoading, setConvertLoading] = useState(false);
  const [convertError, setConvertError] = useState(null);

  const query = useMemo(() => {
    const q = { limit: 50, offset: 0 };
    if (statusFilter) q.status = statusFilter;
    if (search) q.search = search;
    return q;
  }, [statusFilter, search]);

  async function loadCompanies() {
    const res = await api.get("/api/companies", { params: { limit: 100, offset: 0 } });
    setCompanies(res.data.data.items || res.data.data);
  }

  async function loadLeads() {
    const res = await api.get("/api/leads", { params: query });
    setLeads(res.data.data.items || []);
  }

  useEffect(() => {
    async function load() {
      setError(null);
      setLoading(true);
      try {
        await Promise.all([loadLeads(), loadCompanies()]);
      } catch (err) {
        setError(err?.response?.data?.error?.message || "Failed to load leads");
      } finally {
        setLoading(false);
      }
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query.status, query.search]);

  async function onCreateOrUpdate(e) {
    e.preventDefault();
    setError(null);
    try {
      if (editingId) {
        await api.put(`/api/leads/${editingId}`, {
          ...leadForm,
          name: leadForm.name.trim(),
          phone: leadForm.phone || null,
          email: leadForm.email || null,
          source: leadForm.source || null,
        });
      } else {
        await api.post("/api/leads", {
          ...leadForm,
          name: leadForm.name.trim(),
          phone: leadForm.phone || null,
          email: leadForm.email || null,
          source: leadForm.source || null,
          status: leadForm.status || "new",
        });
      }
      setEditingId(null);
      setLeadForm(emptyLeadForm());
      await loadLeads();
    } catch (err) {
      setError(err?.response?.data?.error?.message || "Save failed");
    }
  }

  async function onDelete(id) {
    setError(null);
    try {
      await api.delete(`/api/leads/${id}`);
      await loadLeads();
    } catch (err) {
      setError(err?.response?.data?.error?.message || "Delete failed");
    }
  }

  function startEdit(lead) {
    setEditingId(lead.id);
    setLeadForm({
      name: lead.name || "",
      email: lead.email || "",
      phone: lead.phone || "",
      source: lead.source || "",
      status: lead.status || "new",
    });
  }

  function startConvert(lead) {
    setConvertLeadId(lead.id);
    setConvertError(null);
    setConvertLoading(false);
    setConvertForm({
      company_id: companies[0]?.id || "",
      deal: { title: lead.name, value: 0, stage: "new", close_date: "" },
    });
  }

  async function onConvert(e) {
    e.preventDefault();
    if (!convertForm.company_id) {
      setConvertError("Select a company");
      return;
    }
    setConvertLoading(true);
    setConvertError(null);
    try {
      await api.post(`/api/leads/${convertLeadId}/convert`, {
        company_id: convertForm.company_id,
        deal: {
          title: convertForm.deal.title || leadForm.name || "Deal",
          value: Number(convertForm.deal.value || 0),
          stage: convertForm.deal.stage || "new",
          close_date: convertForm.deal.close_date ? convertForm.deal.close_date : null,
        },
      });
      setConvertLeadId(null);
      setConvertForm({
        company_id: "",
        deal: { title: "", value: 0, stage: "new", close_date: "" },
      });
      await loadLeads();
    } catch (err) {
      setConvertError(err?.response?.data?.error?.message || "Conversion failed");
    } finally {
      setConvertLoading(false);
    }
  }

  return (
    <SidebarLayout>
      <div className="mx-auto">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h1 className="text-2xl font-semibold">Leads</h1>
            <p className="text-slate-600 mt-1">Capture, qualify, and convert leads into deals.</p>
          </div>

          <div className="flex gap-3 items-center">
            <div className="w-52">
              <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="">All statuses</option>
                {statuses.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>
            </div>
            <div className="w-72">
              <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name/email/phone..." />
            </div>
          </div>
        </div>

        {loading ? <div className="text-slate-600">Loading...</div> : null}
        {error ? <div className="text-red-600 text-sm mb-4">{error}</div> : null}

        <div className="grid grid-cols-1 xl:grid-cols-5 gap-4 mb-6">
          <div className="xl:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-slate-900">
                      {editingId ? "Edit lead" : "New lead"}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      {editingId ? "Update lead details and status." : "Create a new lead record."}
                    </div>
                  </div>
                  {editingId ? (
                    <Button
                      variant="ghost"
                      type="button"
                      onClick={() => {
                        setEditingId(null);
                        setLeadForm(emptyLeadForm());
                      }}
                    >
                      Cancel
                    </Button>
                  ) : null}
                </div>
              </CardHeader>

              <CardBody>
                <form onSubmit={onCreateOrUpdate} className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium mb-1">Name</label>
                    <Input
                      value={leadForm.name}
                      onChange={(e) => setLeadForm((p) => ({ ...p, name: e.target.value }))}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium mb-1">Email</label>
                      <Input
                        type="email"
                        value={leadForm.email}
                        onChange={(e) => setLeadForm((p) => ({ ...p, email: e.target.value }))}
                        placeholder="name@company.com"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Phone</label>
                      <Input
                        value={leadForm.phone}
                        onChange={(e) => setLeadForm((p) => ({ ...p, phone: e.target.value }))}
                        placeholder="+1 555 0100"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium mb-1">Source</label>
                      <Input
                        value={leadForm.source}
                        onChange={(e) => setLeadForm((p) => ({ ...p, source: e.target.value }))}
                        placeholder="website / referral / ads"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Status</label>
                      <Select
                        value={leadForm.status}
                        onChange={(e) => setLeadForm((p) => ({ ...p, status: e.target.value }))}
                      >
                        {statuses.map((s) => (
                          <option value={s} key={s}>
                            {s}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </div>

                  <Button className="w-full" variant="primary" type="submit">
                    {editingId ? "Save changes" : "Add lead"}
                  </Button>
                </form>
              </CardBody>
            </Card>
          </div>

          <div className="xl:col-span-3">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold">Leads</div>
                    <div className="text-xs text-slate-500 mt-1">
                      {leads.length} result{leads.length === 1 ? "" : "s"}
                    </div>
                  </div>
                </div>
              </CardHeader>

              <div className="px-1">
                <div className="grid grid-cols-12 gap-2 px-4 py-2 text-xs font-semibold tracking-wide text-slate-600 border-b border-slate-100">
                  <div className="col-span-3">Name</div>
                  <div className="col-span-3">Email</div>
                  <div className="col-span-2">Phone</div>
                  <div className="col-span-2">Status</div>
                  <div className="col-span-2 text-right">Actions</div>
                </div>
                <div className="max-h-[520px] overflow-auto">
                  {leads.map((lead) => (
                    <div
                      key={lead.id}
                      className="grid grid-cols-12 gap-2 px-4 py-3 border-b border-slate-100 items-center hover:bg-slate-50"
                    >
                      <div className="col-span-3">
                        <div className="font-medium text-slate-900">{lead.name}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          Source: {lead.source || "—"}
                        </div>
                      </div>
                      <div className="col-span-3 text-sm text-slate-700 truncate">
                        {lead.email || "—"}
                      </div>
                      <div className="col-span-2 text-sm text-slate-700 truncate">
                        {lead.phone || "—"}
                      </div>
                      <div className="col-span-2">
                        <Badge value={lead.status} />
                      </div>
                      <div className="col-span-2 flex justify-end gap-2">
                        <Button variant="secondary" type="button" onClick={() => startEdit(lead)}>
                          Edit
                        </Button>
                        <Button variant="ghost" type="button" onClick={() => startConvert(lead)}>
                          Convert
                        </Button>
                        <Button variant="danger" type="button" onClick={() => onDelete(lead.id)}>
                          Delete
                        </Button>
                      </div>
                    </div>
                  ))}
                  {!leads.length ? (
                    <div className="px-4 py-8 text-sm text-slate-600">No leads found.</div>
                  ) : null}
                </div>
              </div>
            </Card>
          </div>
        </div>

        <Modal
          open={convertLeadId !== null}
          title="Convert Lead"
          onClose={() => {
            setConvertLeadId(null);
            setConvertError(null);
          }}
          footer={
            <div className="flex items-center justify-between gap-3">
              <Button
                variant="secondary"
                type="button"
                onClick={() => {
                  setConvertLeadId(null);
                  setConvertError(null);
                }}
              >
                Cancel
              </Button>
              <Button variant="primary" type="submit" form="convertLeadForm" disabled={convertLoading}>
                {convertLoading ? "Converting..." : "Convert to deal"}
              </Button>
            </div>
          }
        >
          <form id="convertLeadForm" onSubmit={onConvert} className="space-y-4">
            {convertError ? <div className="text-red-600 text-sm">{convertError}</div> : null}

            <div>
              <label className="block text-sm font-medium mb-1">Company</label>
              <Select
                value={convertForm.company_id}
                onChange={(e) => setConvertForm((p) => ({ ...p, company_id: e.target.value }))}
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1">Deal title</label>
                <Input
                  value={convertForm.deal.title}
                  onChange={(e) => setConvertForm((p) => ({ ...p, deal: { ...p.deal, title: e.target.value } }))}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Value</label>
                <Input
                  type="number"
                  min="0"
                  step="1"
                  value={convertForm.deal.value}
                  onChange={(e) =>
                    setConvertForm((p) => ({ ...p, deal: { ...p.deal, value: e.target.value } }))
                  }
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1">Stage</label>
                <Select
                  value={convertForm.deal.stage}
                  onChange={(e) => setConvertForm((p) => ({ ...p, deal: { ...p.deal, stage: e.target.value } }))}
                >
                  {["new", "contacted", "proposal", "won", "lost"].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Close date (optional)</label>
                <Input
                  type="date"
                  value={convertForm.deal.close_date}
                  onChange={(e) =>
                    setConvertForm((p) => ({ ...p, deal: { ...p.deal, close_date: e.target.value } }))
                  }
                />
              </div>
            </div>
          </form>
        </Modal>
      </div>
    </SidebarLayout>
  );
}

