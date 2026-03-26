import React, { useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";
import { SidebarLayout } from "../components/layout/SidebarLayout";

function emptyContactForm() {
  return { first_name: "", last_name: "", email: "", phone: "", company_id: "" };
}

export function ContactsPage() {
  const [companies, setCompanies] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [companyFilter, setCompanyFilter] = useState("");
  const [search, setSearch] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyContactForm());

  const query = useMemo(() => {
    const q = { limit: 50, offset: 0 };
    if (companyFilter) q.company_id = companyFilter;
    if (search) q.search = search;
    return q;
  }, [companyFilter, search]);

  async function loadCompanies() {
    const res = await api.get("/api/companies", { params: { limit: 100, offset: 0 } });
    setCompanies(res.data.data.items || []);
  }

  async function loadContacts() {
    const res = await api.get("/api/contacts", { params: query });
    setContacts(res.data.data.items || []);
  }

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        await Promise.all([loadCompanies(), loadContacts()]);
      } catch (err) {
        setError(err?.response?.data?.error?.message || "Failed to load contacts");
      } finally {
        setLoading(false);
      }
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query.company_id, query.search]);

  async function onSubmit(e) {
    e.preventDefault();
    setError(null);
    try {
      const payload = {
        ...form,
        email: form.email || null,
        phone: form.phone || null,
      };

      if (editingId) {
        await api.put(`/api/contacts/${editingId}`, payload);
      } else {
        await api.post("/api/contacts", payload);
      }

      setEditingId(null);
      setForm(emptyContactForm());
      await loadContacts();
    } catch (err) {
      setError(err?.response?.data?.error?.message || "Save failed");
    }
  }

  async function onDelete(id) {
    setError(null);
    try {
      await api.delete(`/api/contacts/${id}`);
      await loadContacts();
    } catch (err) {
      setError(err?.response?.data?.error?.message || "Delete failed");
    }
  }

  function startEdit(c) {
    setEditingId(c.id);
    setForm({
      first_name: c.first_name || "",
      last_name: c.last_name || "",
      email: c.email || "",
      phone: c.phone || "",
      company_id: c.company_id || "",
    });
  }

  return (
    <SidebarLayout>
      <div className="max-w-6xl mx-auto">
        <div className="flex items-end justify-between mb-5 gap-4">
          <div>
            <h1 className="text-2xl font-semibold">Contacts</h1>
            <p className="text-slate-600">Manage contact people tied to companies.</p>
          </div>
          <div className="flex gap-2">
            <select
              className="border rounded-lg px-3 py-2 text-sm"
              value={companyFilter}
              onChange={(e) => setCompanyFilter(e.target.value)}
            >
              <option value="">All companies</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              className="border rounded-lg px-3 py-2 text-sm"
              placeholder="Search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? <div className="text-slate-600">Loading...</div> : null}
        {error ? <div className="text-red-600 text-sm mb-4">{error}</div> : null}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
          <div className="bg-white border rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold">{editingId ? "Edit contact" : "Create contact"}</h2>
              {editingId ? (
                <button
                  type="button"
                  className="text-sm text-slate-600 hover:text-slate-900"
                  onClick={() => {
                    setEditingId(null);
                    setForm(emptyContactForm());
                  }}
                >
                  Cancel
                </button>
              ) : null}
            </div>

            <form onSubmit={onSubmit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">First name</label>
                  <input
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                    value={form.first_name}
                    onChange={(e) => setForm((p) => ({ ...p, first_name: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Last name</label>
                  <input
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                    value={form.last_name}
                    onChange={(e) => setForm((p) => ({ ...p, last_name: e.target.value }))}
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Email</label>
                  <input
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    type="email"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Phone</label>
                  <input
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                    value={form.phone}
                    onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Company</label>
                <select
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  value={form.company_id}
                  onChange={(e) => setForm((p) => ({ ...p, company_id: e.target.value }))}
                  required
                >
                  <option value="">Select company</option>
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                className="w-full bg-slate-900 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-slate-800"
                type="submit"
              >
                {editingId ? "Save changes" : "Add contact"}
              </button>
            </form>
          </div>

          <div className="bg-white border rounded-xl p-4">
            <h2 className="font-semibold mb-2">Contacts</h2>
            <div className="space-y-2 max-h-[420px] overflow-auto pr-2">
              {contacts.map((c) => (
                <div key={c.id} className="border rounded-lg p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-medium">
                        {c.first_name} {c.last_name}
                      </div>
                      <div className="text-xs text-slate-600">
                        {c.email || "No email"} · {c.phone || "No phone"}
                      </div>
                      <div className="text-xs text-slate-500 mt-1">Company: {c.company_id}</div>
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
              {!contacts.length ? <div className="text-slate-600 text-sm">No contacts yet.</div> : null}
            </div>
          </div>
        </div>
      </div>
    </SidebarLayout>
  );
}

