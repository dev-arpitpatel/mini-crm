import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import { SidebarLayout } from "../components/layout/SidebarLayout";

export function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [reports, setReports] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      setError(null);
      setLoading(true);
      try {
        const [sRes, aRes, leadRes, dealRes, revenueRes] = await Promise.all([
          api.get("/api/dashboard/summary"),
          api.get("/api/dashboard/activities?limit=10"),
          api.get("/api/reports/leads-by-status"),
          api.get("/api/reports/deals-by-stage"),
          api.get("/api/reports/revenue-summary"),
        ]);
        setSummary(sRes.data.data);
        setActivities(aRes.data.data);
        setReports({
          leadsByStatus: leadRes.data.data,
          dealsByStage: dealRes.data.data,
          revenue: revenueRes.data.data,
        });
      } catch (err) {
        setError(err?.response?.data?.error?.message || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <SidebarLayout>
      <div className="max-w-6xl mx-auto">
        <div className="mb-5">
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-slate-600">Your CRM overview</p>
        </div>

        {loading ? <div className="text-slate-600">Loading...</div> : null}
        {error ? <div className="text-red-600 text-sm mb-4">{error}</div> : null}

        {summary ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white border rounded-xl p-4">
              <div className="text-slate-600 text-sm">Total Leads</div>
              <div className="text-3xl font-semibold mt-2">{summary.total_leads}</div>
            </div>
            <div className="bg-white border rounded-xl p-4">
              <div className="text-slate-600 text-sm">Total Deals</div>
              <div className="text-3xl font-semibold mt-2">{summary.total_deals}</div>
            </div>
            <div className="bg-white border rounded-xl p-4">
              <div className="text-slate-600 text-sm">Revenue (Won)</div>
              <div className="text-3xl font-semibold mt-2">{summary.revenue_won}</div>
            </div>
          </div>
        ) : null}

        {reports ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
            <div className="bg-white border rounded-xl p-4">
              <div className="font-semibold mb-2">Leads by Status</div>
              <div className="space-y-1 text-sm">
                {["new", "contacted", "qualified", "lost"].map((s) => (
                  <div key={s} className="flex items-center justify-between">
                    <span className="text-slate-600 capitalize">{s}</span>
                    <span className="font-medium">{reports.leadsByStatus?.[s] ?? 0}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white border rounded-xl p-4">
              <div className="font-semibold mb-2">Deals by Stage</div>
              <div className="space-y-1 text-sm">
                {["new", "contacted", "proposal", "won", "lost"].map((s) => (
                  <div key={s} className="flex items-center justify-between">
                    <span className="text-slate-600 capitalize">{s}</span>
                    <span className="font-medium">{reports.dealsByStage?.[s] ?? 0}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white border rounded-xl p-4">
              <div className="font-semibold mb-2">Revenue Summary</div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 text-sm">Revenue (Won)</span>
                  <span className="font-semibold">{reports.revenue?.revenue_won ?? 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 text-sm">Pipeline Value</span>
                  <span className="font-semibold">{reports.revenue?.pipeline_value ?? 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 text-sm">Total Deals</span>
                  <span className="font-semibold">{reports.revenue?.total_deals ?? 0}</span>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        <div className="bg-white border rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Recent Activities</h2>
          </div>
          <div className="space-y-2">
            {activities.map((a) => (
              <div
                key={`${a.type}-${a.item_id}`}
                className="flex items-start justify-between gap-3 border rounded-lg p-3"
              >
                <div>
                  <div className="font-medium">{a.title}</div>
                  <div className="text-xs text-slate-600">
                    {a.type.toUpperCase()} · {a.detail || ""}
                  </div>
                </div>
                <div className="text-xs text-slate-500 whitespace-nowrap">
                  {new Date(a.updated_at).toLocaleString()}
                </div>
              </div>
            ))}
            {!activities.length ? (
              <div className="text-slate-600 text-sm">No activities yet.</div>
            ) : null}
          </div>
        </div>
      </div>
    </SidebarLayout>
  );
}

