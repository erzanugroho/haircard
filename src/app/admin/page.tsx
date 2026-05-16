"use client";

import { useState, useEffect, useCallback } from "react";

interface Order {
  id: string;
  status: string;
  amount: number;
  packageName: string;
  createdAt: string;
  updatedAt: string;
  user: { email: string; fullName: string };
}

interface Stats {
  totalOrders: number;
  totalRevenue: number;
  failedOrders: Order[];
  recentOrders: Order[];
}

export default function AdminPage() {
  const [secret, setSecret] = useState("");
  const [authed, setAuthed] = useState(false);
  const [stats, setStats] = useState<Stats | null>(null);
  const [retrying, setRetrying] = useState<string | null>(null);
  const [resending, setResending] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [testResults, setTestResults] = useState<Record<string, { ok: boolean; message: string; ms: number }> | null>(null);
  const [testing, setTesting] = useState(false);

  const fetchStats = useCallback(async () => {
    const res = await fetch("/api/admin/stats", { headers: { Authorization: `Bearer ${secret}` } });
    if (res.ok) {
      setStats(await res.json());
      setAuthed(true);
    } else {
      setAuthed(false);
    }
  }, [secret]);

  useEffect(() => {
    if (authed) { const i = setInterval(fetchStats, 15000); return () => clearInterval(i); }
  }, [authed, fetchStats]);

  const handleRetry = async (orderId: string) => {
    setRetrying(orderId);
    await fetch("/api/admin/retry", {
      method: "POST",
      headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
      body: JSON.stringify({ orderId }),
    });
    setTimeout(fetchStats, 1000);
    setRetrying(null);
  };

  const handleResend = async (orderId: string) => {
    setResending(orderId);
    setMessage("");
    const res = await fetch("/api/admin/resend", {
      method: "POST",
      headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
      body: JSON.stringify({ orderId }),
    });
    const data = await res.json();
    setMessage(data.message || data.error);
    setResending(null);
  };

  const runTest = async (test: string) => {
    setTesting(true);
    const res = await fetch("/api/admin/test", {
      method: "POST",
      headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
      body: JSON.stringify({ test }),
    });
    const data = await res.json();
    setTestResults(data);
    setTesting(false);
  };

  if (!authed) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4">
        <div className="w-full max-w-sm space-y-4">
          <h1 className="text-xl font-bold text-white">Admin Login</h1>
          <input
            type="password"
            placeholder="ADMIN_SECRET"
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-white placeholder:text-zinc-500"
          />
          <button onClick={fetchStats} className="w-full rounded-lg bg-white px-4 py-3 font-bold text-zinc-900">
            Login
          </button>
        </div>
      </div>
    );
  }

  if (!stats) return <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-white">Loading...</div>;

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-6">
      <div className="max-w-6xl mx-auto space-y-8">
        <h1 className="text-2xl font-bold">facecard.click Admin</h1>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-zinc-800 p-6">
            <div className="text-sm text-zinc-400">Total Orders</div>
            <div className="text-3xl font-bold mt-1">{stats.totalOrders}</div>
          </div>
          <div className="rounded-xl border border-zinc-800 p-6">
            <div className="text-sm text-zinc-400">Revenue</div>
            <div className="text-3xl font-bold mt-1">Rp {(stats.totalRevenue).toLocaleString("id-ID")}</div>
          </div>
          <div className="rounded-xl border border-zinc-800 p-6">
            <div className="text-sm text-zinc-400">Failed Jobs</div>
            <div className="text-3xl font-bold mt-1 text-red-400">{stats.failedOrders.length}</div>
          </div>
        </div>

        {/* Failed Orders */}
        {stats.failedOrders.length > 0 && (
          <div>
            <h2 className="text-lg font-bold mb-3 text-red-400">Failed Orders</h2>
            <div className="rounded-xl border border-zinc-800 overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-zinc-900">
                  <tr>
                    <th className="text-left p-3 text-zinc-400">Order ID</th>
                    <th className="text-left p-3 text-zinc-400">User</th>
                    <th className="text-left p-3 text-zinc-400">Updated</th>
                    <th className="text-left p-3 text-zinc-400">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.failedOrders.map((o) => (
                    <tr key={o.id} className="border-t border-zinc-800">
                      <td className="p-3 font-mono text-xs">{o.id.slice(0, 12)}...</td>
                      <td className="p-3">{o.user.fullName} ({o.user.email})</td>
                      <td className="p-3 text-zinc-400">{new Date(o.updatedAt).toLocaleString("id-ID")}</td>
                      <td className="p-3">
                        <button
                          onClick={() => handleRetry(o.id)}
                          disabled={retrying === o.id}
                          className="rounded bg-red-500/20 px-3 py-1 text-xs font-bold text-red-300 hover:bg-red-500/30 disabled:opacity-50"
                        >
                          {retrying === o.id ? "..." : "Retry"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Recent Orders */}
        <div>
          <h2 className="text-lg font-bold mb-3">Recent Orders</h2>
          {message && <p className="mb-3 rounded-lg bg-zinc-800 p-3 text-sm text-green-300">{message}</p>}
          <div className="rounded-xl border border-zinc-800 overflow-hidden overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-zinc-900">
                <tr>
                  <th className="text-left p-3 text-zinc-400">User</th>
                  <th className="text-left p-3 text-zinc-400">Email</th>
                  <th className="text-left p-3 text-zinc-400">Amount</th>
                  <th className="text-left p-3 text-zinc-400">Status</th>
                  <th className="text-left p-3 text-zinc-400">Date</th>
                  <th className="text-left p-3 text-zinc-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.map((o) => (
                  <tr key={o.id} className="border-t border-zinc-800">
                    <td className="p-3">{o.user.fullName}</td>
                    <td className="p-3 text-zinc-400 text-xs">{o.user.email}</td>
                    <td className="p-3">Rp {o.amount.toLocaleString("id-ID")}</td>
                    <td className="p-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                        o.status === "EMAIL_SENT" || o.status === "COMPLETED" ? "bg-green-500/20 text-green-300" :
                        o.status === "FAILED" ? "bg-red-500/20 text-red-300" :
                        o.status === "PROCESSING" ? "bg-yellow-500/20 text-yellow-300" :
                        "bg-zinc-700 text-zinc-300"
                      }`}>{o.status}</span>
                    </td>
                    <td className="p-3 text-zinc-400 text-xs">{new Date(o.createdAt).toLocaleString("id-ID")}</td>
                    <td className="p-3 space-x-2">
                      {(o.status === "COMPLETED" || o.status === "EMAIL_SENT") && (
                        <button
                          onClick={() => handleResend(o.id)}
                          disabled={resending === o.id}
                          className="rounded bg-blue-500/20 px-2 py-1 text-xs font-bold text-blue-300 hover:bg-blue-500/30 disabled:opacity-50"
                        >
                          {resending === o.id ? "..." : "Resend"}
                        </button>
                      )}
                      {o.status === "FAILED" && (
                        <button
                          onClick={() => handleRetry(o.id)}
                          disabled={retrying === o.id}
                          className="rounded bg-red-500/20 px-2 py-1 text-xs font-bold text-red-300 hover:bg-red-500/30 disabled:opacity-50"
                        >
                          {retrying === o.id ? "..." : "Retry"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        {/* Service Tests */}
        <div>
          <h2 className="text-lg font-bold mb-3">Service Health Check</h2>
          <div className="flex flex-wrap gap-2 mb-4">
            <button onClick={() => runTest("all")} disabled={testing} className="rounded-lg bg-white px-4 py-2 text-sm font-bold text-zinc-900 hover:bg-zinc-200 disabled:opacity-50">
              {testing ? "Testing..." : "Run All Tests"}
            </button>
            <button onClick={() => runTest("database")} disabled={testing} className="rounded-lg bg-zinc-800 px-3 py-2 text-xs font-bold text-zinc-300 hover:bg-zinc-700">Database</button>
            <button onClick={() => runTest("redis")} disabled={testing} className="rounded-lg bg-zinc-800 px-3 py-2 text-xs font-bold text-zinc-300 hover:bg-zinc-700">Redis</button>
            <button onClick={() => runTest("storage")} disabled={testing} className="rounded-lg bg-zinc-800 px-3 py-2 text-xs font-bold text-zinc-300 hover:bg-zinc-700">R2 Storage</button>
            <button onClick={() => runTest("email")} disabled={testing} className="rounded-lg bg-zinc-800 px-3 py-2 text-xs font-bold text-zinc-300 hover:bg-zinc-700">Email Check</button>
            <button onClick={() => runTest("send_email")} disabled={testing} className="rounded-lg bg-zinc-800 px-3 py-2 text-xs font-bold text-zinc-300 hover:bg-zinc-700">Send Test Email</button>
            <button onClick={() => runTest("gemini")} disabled={testing} className="rounded-lg bg-zinc-800 px-3 py-2 text-xs font-bold text-zinc-300 hover:bg-zinc-700">Gemini AI</button>
            <button onClick={() => runTest("gemini_image")} disabled={testing} className="rounded-lg bg-zinc-800 px-3 py-2 text-xs font-bold text-zinc-300 hover:bg-zinc-700">Gemini Image</button>
            <button onClick={() => runTest("puppeteer")} disabled={testing} className="rounded-lg bg-zinc-800 px-3 py-2 text-xs font-bold text-zinc-300 hover:bg-zinc-700">Puppeteer/PDF</button>
            <button onClick={() => runTest("queue")} disabled={testing} className="rounded-lg bg-zinc-800 px-3 py-2 text-xs font-bold text-zinc-300 hover:bg-zinc-700">Queue Status</button>
          </div>
          {testResults && (
            <div className="rounded-xl border border-zinc-800 overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-zinc-900">
                  <tr>
                    <th className="text-left p-3 text-zinc-400">Service</th>
                    <th className="text-left p-3 text-zinc-400">Status</th>
                    <th className="text-left p-3 text-zinc-400">Message</th>
                    <th className="text-left p-3 text-zinc-400">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(testResults).map(([service, result]) => (
                    <tr key={service} className="border-t border-zinc-800">
                      <td className="p-3 font-bold capitalize">{service}</td>
                      <td className="p-3">
                        <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${result.ok ? "bg-green-500/20 text-green-300" : "bg-red-500/20 text-red-300"}`}>
                          {result.ok ? "OK" : "FAIL"}
                        </span>
                      </td>
                      <td className="p-3 text-zinc-400 text-xs max-w-[300px] truncate">{result.message}</td>
                      <td className="p-3 text-zinc-500 text-xs">{result.ms}ms</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
