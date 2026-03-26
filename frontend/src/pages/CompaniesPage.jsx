import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import { SidebarLayout } from "../components/layout/SidebarLayout";

function emptyCompanyForm() {
  return { name: "", industry: "", website: "", phone: "", address: "" };
}

export function CompaniesPage() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyCompanyForm());

  async function load() {
    setError(null);
    const res = await api.get("/api/companies", { params: { limit: 50, offset: 0, search } });
    setCompanies(res.data.data.items || []);
  }

  useEffect(() => {
    async function run() {
      setLoading(true);
      try {
        await load();
      } catch (err) {
        setError(err?.response?.data?.error?.message || "Failed to load companies");
      } finally {
        setLoading(false);
      }
    }
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  async function onSubmit(e) {
    e.preventDefault();
    setError(null);
    try {
      if (editingId) {
        await api.put(`/api/companies/${editingId}`, {
          ...form,
          industry: form.industry || null,
          website: form.website || null,
          phone: form.phone || null,
          address: form.address || null,
        });
      } else {
        await api.post("/api/companies", {
          ...form,
          industry: form.industry || null,
          website: form.website || null,
          phone: form.phone || null,
          address: form.address || null,
        });
      }
      setEditingId(null);
      setForm(emptyCompanyForm());
      await load();
    } catch (err) {
      setError(err?.response?.data?.error?.message || "Save failed");
    }
  }

  async function onDelete(id) {
    setError(null);
    try {
      await api.delete(`/api/companies/${id}`);
      await load();
    } catch (err) {
      setError(err?.response?.data?.error?.message || "Delete failed");
    }
  }

  function startEdit(c) {
    setEditingId(c.id);
    setForm({
      name: c.name || "",
      industry: c.industry || "",
      website: c.website || "",
      phone: c.phone || "",
      address: c.address || "",
    });
  }

  return (
    <SidebarLayout>
      <div className="max-w-6xl mx-auto">
        <div className="flex items-end justify-between mb-5 gap-4">
          <div>
            <h1 className="text-2xl font-semibold">Companies</h1>
            <p className="text-slate-600">Accounts and ownership-scoped CRM data.</p>
          </div>
          <input
            className="border rounded-lg px-3 py-2 text-sm"
            placeholder="Search by name/industry"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? <div className="text-slate-600">Loading...</div> : null}
        {error ? <div className="text-red-600 text-sm mb-4">{error}</div> : null}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
          <div className="bg-white border rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold">{editingId ? "Edit company" : "Create company"}</h2>
              {editingId ? (
                <button
                  type="button"
                  className="text-sm text-slate-600 hover:text-slate-900"
                  onClick={() => {
                    setEditingId(null);
                    setForm(emptyCompanyForm());
                  }}
                >
                  Cancel
                </button>
              ) : null}
            </div>

            <form onSubmit={onSubmit} className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  required
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Industry</label>
                  <input
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                    value={form.industry}
                    onChange={(e) => setForm((p) => ({ ...p, industry: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Website</label>
                  <input
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                    value={form.website}
                    onChange={(e) => setForm((p) => ({ ...p, website: e.target.value }))}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Phone</label>
                  <input
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                    value={form.phone}
                    onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Address</label>
                  <input
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                    value={form.address}
                    onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                  />
                </div>
              </div>

              <button
                className="w-full bg-slate-900 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-slate-800"
                type="submit"
              >
                {editingId ? "Save changes" : "Add company"}
              </button>
            </form>
          </div>

          <div className="bg-white border rounded-xl p-4">
            <h2 className="font-semibold mb-2">Companies</h2>
            <div className="space-y-2 max-h-[420px] overflow-auto pr-2">
              {companies.map((c) => (
                <div key={c.id} className="border rounded-lg p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-medium">{c.name}</div>
                      <div className="text-xs text-slate-600">
                        {c.industry || "No industry"} · {c.website ? c.website : "No website"}
                      </div>
                      <div className="text-xs text-slate-500 mt-1">{c.phone || "No phone"}</div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <button
                        className="text-sm text-slate-700 hover:text-slate-900"
                        type="button"
                        onClick={() => startEdit(c)}
                      >
                        Edit
                      </button>
                      <button
                        className="text-sm text-red-600 hover:text-red-700"
                        type="button"
                        onClick={() => onDelete(c.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {!companies.length ? <div className="text-slate-600 text-sm">No companies yet.</div> : null}
            </div>
          </div>
        </div>
      </div>
    </SidebarLayout>
  );
}

