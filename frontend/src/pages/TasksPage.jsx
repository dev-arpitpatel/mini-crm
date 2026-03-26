import React, { useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";
import { SidebarLayout } from "../components/layout/SidebarLayout";

function emptyTaskForm() {
  return {
    title: "",
    description: "",
    due_date: "",
    status: "pending",
    related_to_type: "lead",
    related_to_id: "",
  };
}

export function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [leads, setLeads] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [deals, setDeals] = useState([]);

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyTaskForm());

  const relatedOptions = useMemo(() => {
    if (form.related_to_type === "lead") return leads;
    if (form.related_to_type === "contact") return contacts;
    return deals;
  }, [form.related_to_type, leads, contacts, deals]);

  function getRelatedTitle(type, id) {
    if (type === "lead") return leads.find((l) => l.id === id)?.name || id;
    if (type === "contact") {
      const c = contacts.find((x) => x.id === id);
      return c ? `${c.first_name} ${c.last_name}` : id;
    }
    const d = deals.find((x) => x.id === id);
    return d ? d.title : id;
  }

  async function loadAll() {
    setError(null);
    setLoading(true);
    try {
      const [tRes, lRes, cRes, dRes] = await Promise.all([
        api.get("/api/tasks", { params: { limit: 50, offset: 0 } }),
        api.get("/api/leads", { params: { limit: 50, offset: 0 } }),
        api.get("/api/contacts", { params: { limit: 100, offset: 0 } }),
        api.get("/api/deals", { params: { limit: 50, offset: 0 } }),
      ]);
      setTasks(tRes.data.data.items || []);
      setLeads(lRes.data.data.items || []);
      setContacts(cRes.data.data.items || []);
      setDeals(dRes.data.data.items || []);
    } catch (err) {
      setError(err?.response?.data?.error?.message || "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    // Keep related_to_id valid when switching related_to_type.
    if (form.related_to_type === "lead") {
      if (leads.length && !leads.some((l) => l.id === form.related_to_id)) {
        setForm((p) => ({ ...p, related_to_id: leads[0]?.id || "" }));
      }
    } else if (form.related_to_type === "contact") {
      if (contacts.length && !contacts.some((c) => c.id === form.related_to_id)) {
        setForm((p) => ({ ...p, related_to_id: contacts[0]?.id || "" }));
      }
    } else if (form.related_to_type === "deal") {
      if (deals.length && !deals.some((d) => d.id === form.related_to_id)) {
        setForm((p) => ({ ...p, related_to_id: deals[0]?.id || "" }));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.related_to_type, leads, contacts, deals]);

  async function onSubmit(e) {
    e.preventDefault();
    setError(null);
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description || null,
        due_date: form.due_date ? form.due_date : null,
        status: form.status,
        related_to_type: form.related_to_type,
        related_to_id: form.related_to_id,
      };

      if (editingId) {
        await api.put(`/api/tasks/${editingId}`, payload);
      } else {
        await api.post("/api/tasks", payload);
      }

      setEditingId(null);
      setForm(emptyTaskForm());
      await loadAll();
    } catch (err) {
      setError(err?.response?.data?.error?.message || "Save failed");
    }
  }

  async function onDelete(id) {
    setError(null);
    try {
      await api.delete(`/api/tasks/${id}`);
      await loadAll();
    } catch (err) {
      setError(err?.response?.data?.error?.message || "Delete failed");
    }
  }

  function startEdit(t) {
    setEditingId(t.id);
    setForm({
      title: t.title || "",
      description: t.description || "",
      due_date: t.due_date ? String(t.due_date) : "",
      status: t.status || "pending",
      related_to_type: t.related_to_type,
      related_to_id: t.related_to_id,
    });
  }

  return (
    <SidebarLayout>
      <div className="max-w-6xl mx-auto">
        <div className="flex items-end justify-between mb-5">
          <div>
            <h1 className="text-2xl font-semibold">Tasks</h1>
            <p className="text-slate-600">Tie work items to leads, contacts, or deals.</p>
          </div>
        </div>

        {loading ? <div className="text-slate-600">Loading...</div> : null}
        {error ? <div className="text-red-600 text-sm mb-4">{error}</div> : null}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
          <div className="bg-white border rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold">{editingId ? "Edit task" : "Create task"}</h2>
              {editingId ? (
                <button
                  type="button"
                  className="text-sm text-slate-600 hover:text-slate-900"
                  onClick={() => {
                    setEditingId(null);
                    setForm(emptyTaskForm());
                  }}
                >
                  Cancel
                </button>
              ) : null}
            </div>

            <form onSubmit={onSubmit} className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">Title</label>
                <input
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <input
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Due date</label>
                  <input
                    type="date"
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                    value={form.due_date}
                    onChange={(e) => setForm((p) => ({ ...p, due_date: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Status</label>
                  <select
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                    value={form.status}
                    onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                  >
                    <option value="pending">pending</option>
                    <option value="completed">completed</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Related type</label>
                  <select
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                    value={form.related_to_type}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, related_to_type: e.target.value, related_to_id: "" }))
                    }
                  >
                    <option value="lead">lead</option>
                    <option value="contact">contact</option>
                    <option value="deal">deal</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Related ID</label>
                  <select
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                    value={form.related_to_id}
                    onChange={(e) => setForm((p) => ({ ...p, related_to_id: e.target.value }))}
                    required
                  >
                    <option value="">Select</option>
                    {relatedOptions.map((opt) => {
                      const label =
                        form.related_to_type === "lead"
                          ? opt.name
                          : form.related_to_type === "contact"
                            ? `${opt.first_name} ${opt.last_name}`
                            : opt.title;
                      return (
                        <option key={opt.id} value={opt.id}>
                          {label}
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>

              <button
                className="w-full bg-slate-900 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-slate-800"
                type="submit"
              >
                {editingId ? "Save changes" : "Add task"}
              </button>
            </form>
          </div>

          <div className="bg-white border rounded-xl p-4">
            <h2 className="font-semibold mb-2">Your tasks</h2>
            <div className="space-y-2 max-h-[420px] overflow-auto pr-2">
              {tasks.map((t) => (
                <div key={t.id} className="border rounded-lg p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-medium">{t.title}</div>
                      <div className="text-xs text-slate-600">
                        {t.related_to_type}: {getRelatedTitle(t.related_to_type, t.related_to_id)}
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        Status: {t.status} {t.due_date ? `· Due ${t.due_date}` : ""}
                      </div>
                      {t.description ? <div className="text-xs text-slate-600 mt-1">{t.description}</div> : null}
                    </div>
                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        className="text-sm text-slate-700 hover:text-slate-900"
                        onClick={() => startEdit(t)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="text-sm text-red-600 hover:text-red-700"
                        onClick={() => onDelete(t.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {!tasks.length ? <div className="text-slate-600 text-sm">No tasks yet.</div> : null}
            </div>
          </div>
        </div>
      </div>
    </SidebarLayout>
  );
}

