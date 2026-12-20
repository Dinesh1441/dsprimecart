import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import {
  ArrowLeft, Mail, Phone, Wallet, IndianRupee, Users, Video,
  ExternalLink, Package, Loader2, Building2, Smartphone, CheckCircle2,
} from "lucide-react";

export default function CreatorDetails() {
  const BACKEND_URL =
    import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";
  const { id } = useParams();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await axios.get(`${BACKEND_URL}/api/creators/${id}`, {
          withCredentials: true,
        });
        if (!cancelled && res.data.success) {
          setData(res.data);
        } else if (!cancelled) {
          toast.error(res.data.message || "Failed to load creator");
        }
      } catch (err) {
        if (!cancelled) {
          console.error(err);
          toast.error(err.response?.data?.message || "Failed to load creator");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [BACKEND_URL, id]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
      </div>
    );
  }

  if (!data?.creator) {
    return (
      <div className="p-6 text-center text-sm text-gray-500">
        Creator not found.
      </div>
    );
  }

  const { creator, reels, orders, summary } = data;
  const payout = creator.payoutMethod || {};

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <Link
        to="/creators"
        className="inline-flex items-center gap-1 text-sm font-medium text-gray-600 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Back to creators
      </Link>

      {/* Profile header */}
      <div className="rounded-xl border bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-2xl font-bold text-red-600">
              {(creator.name || creator.email || "C")[0].toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {creator.name || "Unnamed Creator"}
              </h1>
              <p className="mt-1 flex items-center gap-2 text-sm text-gray-600">
                <Mail className="h-4 w-4" /> {creator.email}
              </p>
              {creator.phone && (
                <p className="mt-1 flex items-center gap-2 text-sm text-gray-600">
                  <Phone className="h-4 w-4" /> {creator.phone}
                </p>
              )}
              {creator.referralCode && (
                <p className="mt-2 text-xs text-gray-500">
                  Referral code:{" "}
                  <code className="rounded bg-gray-100 px-2 py-0.5 font-mono text-red-600">
                    {creator.referralCode}
                  </code>
                </p>
              )}
            </div>
          </div>
          <div className="text-right text-xs text-gray-500">
            <p>Joined: {new Date(creator.createdAt).toLocaleDateString("en-IN")}</p>
            <p>Reels: {creator.reelCount ?? 0}</p>
            <p>Orders referred: {creator.orderCount ?? 0}</p>
          </div>
        </div>
      </div>

      {/* Earnings summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <SummaryCard
          label="Wallet Balance"
          value={creator.walletBalance ?? 0}
          icon={Wallet}
          color="text-green-600 bg-green-50"
        />
        <SummaryCard
          label="Total Earned"
          value={creator.totalEarned ?? 0}
          icon={IndianRupee}
          color="text-blue-600 bg-blue-50"
        />
        <SummaryCard
          label="Pending (5-day hold)"
          value={summary?.pendingCommission ?? creator.pendingEarnings ?? 0}
          icon={Users}
          color="text-amber-600 bg-amber-50"
        />
      </div>

      {/* Payout method */}
      <div className="rounded-xl border bg-white p-6 shadow-sm">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
          {payout.type === "upi" ? (
            <Smartphone className="h-5 w-5 text-red-600" />
          ) : (
            <Building2 className="h-5 w-5 text-red-600" />
          )}
          Payout Method
        </h2>

        {!payout.type ? (
          <p className="text-sm text-gray-500">No payout method configured.</p>
        ) : payout.type === "bank" ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <InfoRow label="Account Holder" value={payout.accountHolderName} />
            <InfoRow label="Account Number" value={payout.accountNumber} />
            <InfoRow label="IFSC Code" value={payout.ifscCode} />
            <InfoRow label="Bank Name" value={payout.bankName || "—"} />
          </div>
        ) : (
          <div>
            <InfoRow label="UPI ID" value={payout.upiId} />
          </div>
        )}
        {payout.confirmedAt && (
          <p className="mt-3 flex items-center gap-1 text-xs text-green-600">
            <CheckCircle2 className="h-3.5 w-3.5" /> Confirmed on{" "}
            {new Date(payout.confirmedAt).toLocaleString("en-IN")}
          </p>
        )}
      </div>

      {/* Reels */}
      <div className="rounded-xl border bg-white p-6 shadow-sm">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
          <Video className="h-5 w-5 text-red-600" /> Reels ({reels.length})
        </h2>

        {reels.length === 0 ? (
          <p className="text-sm text-gray-500">No reels added.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {reels.map((r) => (
              <div
                key={r._id}
                className="rounded-lg border bg-gray-50 p-3 transition hover:bg-white"
              >
                <a
                  href={r.reel}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 truncate text-sm font-medium text-blue-600 hover:underline"
                >
                  {r.reel}
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <code className="rounded bg-white px-2 py-0.5 text-xs font-mono text-red-600">
                    {r.reelCode}
                  </code>
                  {r.platform && (
                    <span className="rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
                      {r.platform}
                    </span>
                  )}
                  <span className="text-xs text-gray-400">
                    {new Date(r.createdAt).toLocaleDateString("en-IN")}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Referred Orders */}
      <div className="rounded-xl border bg-white p-6 shadow-sm">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
          <Package className="h-5 w-5 text-red-600" /> Referred Orders ({orders.length})
        </h2>

        {orders.length === 0 ? (
          <p className="text-sm text-gray-500">No orders referred yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs uppercase text-gray-500">
                  <th className="py-2">Order #</th>
                  <th className="py-2">Customer</th>
                  <th className="py-2">Total</th>
                  <th className="py-2">Status</th>
                  <th className="py-2">Commission</th>
                  <th className="py-2">Credited</th>
                  <th className="py-2">Date</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o._id} className="border-b last:border-0">
                    <td className="py-2 font-mono text-xs">{o.orderNumber}</td>
                    <td className="py-2">{o.user?.name || "—"}</td>
                    <td className="py-2 font-semibold">₹{(o.total ?? 0).toFixed(2)}</td>
                    <td className="py-2 capitalize">{o.status}</td>
                    <td className="py-2 text-amber-700">
                      ₹{(o.referral?.commissionEarned ?? 0).toFixed(2)}
                    </td>
                    <td className="py-2">
                      {o.referral?.commissionCredited ? (
                        <span className="text-green-600">Yes ✓</span>
                      ) : (
                        <span className="text-amber-600">Hold</span>
                      )}
                    </td>
                    <td className="py-2 text-xs text-gray-500">
                      {new Date(o.createdAt).toLocaleDateString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function SummaryCard({ label, value, icon: Icon, color }) {
  return (
    <div className="rounded-xl border bg-white p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <span className={`flex h-10 w-10 items-center justify-center rounded-full ${color}`}>
          <Icon className="h-5 w-5" />
        </span>
        <div>
          <p className="text-xs uppercase tracking-wide text-gray-500">{label}</p>
          <p className="text-xl font-bold">₹{Number(value ?? 0).toFixed(2)}</p>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-gray-500">{label}</p>
      <p className="font-mono text-sm text-gray-800">{value || "—"}</p>
    </div>
  );
}