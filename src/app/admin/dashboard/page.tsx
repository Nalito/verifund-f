"use client";

import axios from "axios";
import {
  BarChart3,
  Bell,
  BookOpenText,
  ClipboardList,
  FileBarChart2,
  LayoutDashboard,
  LogOut,
  Settings,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type AdminTabKey =
  | "dashboard"
  | "campaigns"
  | "disbursements"
  | "users"
  | "reports"
  | "statements"
  | "settings"
  | "logout";

type SidebarTab = {
  key: AdminTabKey;
  label: string;
  icon: LucideIcon;
};

type DashboardStats = {
  totalCampaigns: number;
  approvedCampaigns: number;
  pendingCampaigns: number;
  rejectedCampaigns: number;
  totalDonations: number;
  totalAmountRaised: number;
  totalAmountDisbursed: number;
};

type Donation = {
  id: string;
  campaignId: string;
  donorName: string;
  donorEmail: string;
  amount: number;
  paymentReference: string;
  paymentStatus: string;
  createdAt: string;
  checkoutUrl: string;
  transactionReference: string;
};

type VerifyDonationResponse = {
  paid: boolean;
  paymentStatus: string;
  amountPaid: number;
  paymentReference: string;
  transactionReference: string;
};

type Campaign = {
  id: string;
  name: string;
  campaignTitle: string;
  story: string;
  images: string[];
  amountNeeded: number;
  amountRaised: number;
  amountSpent: number;
  category: string;
  supportingDocuments: string[];
  verificationDeadline: string;
  location: string;
  status: string;
  createdAt: string;
};

const sidebarTabs: SidebarTab[] = [
  { key: "dashboard", label: "Admin Dashboard", icon: LayoutDashboard },
  { key: "campaigns", label: "Campaigns", icon: BookOpenText },
  { key: "disbursements", label: "Donations", icon: ClipboardList },
  { key: "users", label: "Users", icon: Users },
  { key: "reports", label: "Reports & Analytics", icon: BarChart3 },
  { key: "statements", label: "Account Statements", icon: FileBarChart2 },
  { key: "settings", label: "Settings", icon: Settings },
  { key: "logout", label: "Log out", icon: LogOut },
];

function formatNaira(amount: number) {
  return `₦${amount.toLocaleString("en-NG")}`;
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString("en-NG", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function TabPlaceholder({ title, description }: { title: string; description: string }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-bold text-slate-900">{title}</h2>
      <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
    </section>
  );
}

function DashboardContent({ stats }: { stats: DashboardStats | null }) {
  const metricCards = [
    { title: "Total Campaigns", value: stats?.totalCampaigns ?? 0, accent: "text-slate-900" },
    { title: "Approved Campaigns", value: stats?.approvedCampaigns ?? 0, accent: "text-emerald-600" },
    { title: "Pending Campaigns", value: stats?.pendingCampaigns ?? 0, accent: "text-amber-700" },
    { title: "Rejected Campaigns", value: stats?.rejectedCampaigns ?? 0, accent: "text-red-600" },
    { title: "Total Donations", value: stats?.totalDonations ?? 0, accent: "text-slate-900" },
    { title: "Total Amount Raised", value: formatNaira(stats?.totalAmountRaised ?? 0), accent: "text-emerald-600" },
    { title: "Total Amount Disbursed", value: formatNaira(stats?.totalAmountDisbursed ?? 0), accent: "text-slate-900" },
  ];

  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {metricCards.map((metric) => (
        <article key={metric.title} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">{metric.title}</p>
          <p className={`mt-2 text-3xl font-bold ${metric.accent}`}>{metric.value}</p>
        </article>
      ))}
    </section>
  );
}

function DonationsTab({
  donations,
  selectedDonation,
  verificationResult,
  verifyingPaymentReference,
  onOpenDetails,
  onCloseDetails,
  onVerifyPayment,
}: {
  donations: Donation[];
  selectedDonation: Donation | null;
  verificationResult: VerifyDonationResponse | null;
  verifyingPaymentReference: string;
  onOpenDetails: (donation: Donation) => void;
  onCloseDetails: () => void;
  onVerifyPayment: (paymentReference: string) => Promise<void>;
}) {
  return (
    <>
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-xl font-bold text-slate-900">All Donations</h2>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="py-3 font-semibold">Donor</th>
                <th className="py-3 font-semibold">Campaign ID</th>
                <th className="py-3 font-semibold">Amount</th>
                <th className="py-3 font-semibold">Status</th>
                <th className="py-3 font-semibold">Created</th>
                <th className="py-3 font-semibold">Details</th>
              </tr>
            </thead>
            <tbody>
              {donations.map((donation) => (
                <tr key={donation.id} className="border-b border-slate-100 text-slate-700 last:border-b-0">
                  <td className="py-3">{donation.donorName || "Anonymous"}</td>
                  <td className="py-3 font-mono text-xs">{donation.campaignId}</td>
                  <td className="py-3">{formatNaira(donation.amount)}</td>
                  <td className="py-3">
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">{donation.paymentStatus}</span>
                  </td>
                  <td className="py-3">{formatDate(donation.createdAt)}</td>
                  <td className="py-3">
                    <button
                      type="button"
                      onClick={() => onOpenDetails(donation)}
                      className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
              {donations.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-sm text-slate-500">
                    No donations found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selectedDonation && (
        <div className="fixed inset-0 z-50">
          <button
            type="button"
            aria-label="Close donation details"
            onClick={onCloseDetails}
            className="absolute inset-0 bg-slate-900/35"
          />

          <aside className="absolute right-0 top-0 h-full w-full max-w-md overflow-y-auto bg-white p-5 shadow-2xl sm:p-6">
            <button type="button" onClick={onCloseDetails} className="text-sm font-medium text-slate-500 hover:text-slate-700">
              ← Back
            </button>

            <h3 className="mt-4 text-xl font-bold text-slate-900">Donation Details</h3>

            <div className="mt-4 space-y-2 text-sm text-slate-700">
              <p><span className="font-semibold">Donation ID:</span> {selectedDonation.id}</p>
              <p><span className="font-semibold">Campaign ID:</span> {selectedDonation.campaignId}</p>
              <p><span className="font-semibold">Donor Name:</span> {selectedDonation.donorName || "Anonymous"}</p>
              <p><span className="font-semibold">Donor Email:</span> {selectedDonation.donorEmail}</p>
              <p><span className="font-semibold">Amount:</span> {formatNaira(selectedDonation.amount)}</p>
              <p><span className="font-semibold">Payment Status:</span> {selectedDonation.paymentStatus}</p>
              <p><span className="font-semibold">Payment Reference:</span> {selectedDonation.paymentReference}</p>
              <p><span className="font-semibold">Transaction Reference:</span> {selectedDonation.transactionReference || "N/A"}</p>
              <p><span className="font-semibold">Created:</span> {formatDate(selectedDonation.createdAt)}</p>
            </div>

            {verificationResult && verificationResult.paymentReference === selectedDonation.paymentReference && (
              <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
                <p><span className="font-semibold">Verified:</span> {verificationResult.paid ? "Yes" : "No"}</p>
                <p><span className="font-semibold">Verified Status:</span> {verificationResult.paymentStatus}</p>
                <p><span className="font-semibold">Amount Paid:</span> {formatNaira(verificationResult.amountPaid)}</p>
              </div>
            )}

            <button
              type="button"
              onClick={() => void onVerifyPayment(selectedDonation.paymentReference)}
              disabled={verifyingPaymentReference === selectedDonation.paymentReference}
              className="mt-5 w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {verifyingPaymentReference === selectedDonation.paymentReference ? "Verifying..." : "Verify Payment"}
            </button>
          </aside>
        </div>
      )}
    </>
  );
}

function CampaignsTab({
  campaigns,
  updatingCampaignId,
  onUpdateCampaignStatus,
}: {
  campaigns: Campaign[];
  updatingCampaignId: string;
  onUpdateCampaignStatus: (campaign: Campaign, status: "APPROVED" | "REJECTED") => Promise<void>;
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-xl font-bold text-slate-900">All Campaigns</h2>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[960px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-slate-500">
              <th className="py-3 font-semibold">Title</th>
              <th className="py-3 font-semibold">Owner</th>
              <th className="py-3 font-semibold">Category</th>
              <th className="py-3 font-semibold">Raised / Needed</th>
              <th className="py-3 font-semibold">Status</th>
              <th className="py-3 font-semibold">Action</th>
            </tr>
          </thead>
          <tbody>
            {campaigns.map((campaign) => (
              <tr key={campaign.id} className="border-b border-slate-100 text-slate-700 last:border-b-0">
                <td className="py-3">{campaign.campaignTitle}</td>
                <td className="py-3">{campaign.name}</td>
                <td className="py-3">{campaign.category}</td>
                <td className="py-3">{formatNaira(campaign.amountRaised)} / {formatNaira(campaign.amountNeeded)}</td>
                <td className="py-3">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">{campaign.status}</span>
                </td>
                <td className="py-3">
                  {campaign.status === "PENDING" ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void onUpdateCampaignStatus(campaign, "APPROVED")}
                        disabled={updatingCampaignId === campaign.id}
                        className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => void onUpdateCampaignStatus(campaign, "REJECTED")}
                        disabled={updatingCampaignId === campaign.id}
                        className="rounded-md border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60"
                      >
                        Reject
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-500">No action</span>
                  )}
                </td>
              </tr>
            ))}
            {campaigns.length === 0 && (
              <tr>
                <td colSpan={6} className="py-6 text-center text-sm text-slate-500">
                  No campaigns found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState<AdminTabKey>("dashboard");
  const [authToken] = useState(() => (typeof window !== "undefined" ? localStorage.getItem("token") ?? "" : ""));

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedDonation, setSelectedDonation] = useState<Donation | null>(null);
  const [verificationResult, setVerificationResult] = useState<VerifyDonationResponse | null>(null);
  const [verifyingPaymentReference, setVerifyingPaymentReference] = useState("");

  const [updatingCampaignId, setUpdatingCampaignId] = useState("");

  useEffect(() => {
    const fetchAdminData = async () => {
      if (!authToken) {
        setLoading(false);
        setError("No admin token found. Please log in again.");
        return;
      }

      setLoading(true);
      setError("");

      try {
        const headers = { Authorization: `Bearer ${authToken}` };
        const [statsRes, donationsRes, campaignsRes] = await Promise.all([
          axios.get<DashboardStats>(`${process.env.NEXT_PUBLIC_BASEURL}/api/admin/dashboard`, { headers }),
          axios.get<Donation[]>(`${process.env.NEXT_PUBLIC_BASEURL}/api/donations`, { headers }),
          axios.get<Campaign[]>(`${process.env.NEXT_PUBLIC_BASEURL}/api/campaigns`, { headers }),
        ]);

        setStats(statsRes.data);
        setDonations(donationsRes.data);
        setCampaigns(campaignsRes.data);
      } catch {
        setError("Failed to load admin dashboard data. Please refresh.");
      } finally {
        setLoading(false);
      }
    };

    void fetchAdminData();
  }, [authToken]);

  const handleVerifyPayment = async (paymentReference: string) => {
    if (!authToken || !paymentReference) {
      return;
    }

    setVerifyingPaymentReference(paymentReference);
    setError("");

    try {
      const response = await axios.get<VerifyDonationResponse>(
        `${process.env.NEXT_PUBLIC_BASEURL}/api/donations/verify/${paymentReference}`,
        {
          headers: { Authorization: `Bearer ${authToken}` },
        },
      );

      const result = response.data;
      setVerificationResult(result);

      setDonations((previous) =>
        previous.map((donation) =>
          donation.paymentReference === paymentReference
            ? {
                ...donation,
                paymentStatus: result.paymentStatus,
                amount: result.amountPaid ?? donation.amount,
                transactionReference: result.transactionReference || donation.transactionReference,
              }
            : donation,
        ),
      );
    } catch {
      setError("Payment verification failed. Please try again.");
    } finally {
      setVerifyingPaymentReference("");
    }
  };

  const handleUpdateCampaignStatus = async (campaign: Campaign, status: "APPROVED" | "REJECTED") => {
    if (!authToken) {
      setError("No admin token found. Please log in again.");
      return;
    }

    setUpdatingCampaignId(campaign.id);
    setError("");

    try {
      const endpoint = status === "APPROVED" ? "approve" : "reject";
      await axios.put(
        `${process.env.NEXT_PUBLIC_BASEURL}/api/campaigns/${campaign.id}/${endpoint}`,
        { status },
        {
          headers: { Authorization: `Bearer ${authToken}` },
        },
      );

      setCampaigns((previous) =>
        previous.map((item) =>
          item.id === campaign.id
            ? {
                ...item,
                status,
              }
            : item,
        ),
      );

      setStats((previous) => {
        if (!previous) {
          return previous;
        }

        return {
          ...previous,
          approvedCampaigns: status === "APPROVED" ? previous.approvedCampaigns + 1 : previous.approvedCampaigns,
          rejectedCampaigns: status === "REJECTED" ? previous.rejectedCampaigns + 1 : previous.rejectedCampaigns,
          pendingCampaigns: Math.max(previous.pendingCampaigns - 1, 0),
        };
      });
    } catch {
      setError(`Failed to ${status === "APPROVED" ? "approve" : "reject"} campaign.`);
    } finally {
      setUpdatingCampaignId("");
    }
  };

  const content = useMemo(() => {
    switch (activeTab) {
      case "dashboard":
        return <DashboardContent stats={stats} />;
      case "campaigns":
        return (
          <CampaignsTab
            campaigns={campaigns}
            updatingCampaignId={updatingCampaignId}
            onUpdateCampaignStatus={handleUpdateCampaignStatus}
          />
        );
      case "disbursements":
        return (
          <DonationsTab
            donations={donations}
            selectedDonation={selectedDonation}
            verificationResult={verificationResult}
            verifyingPaymentReference={verifyingPaymentReference}
            onOpenDetails={(donation) => setSelectedDonation(donation)}
            onCloseDetails={() => {
              setSelectedDonation(null);
              setVerificationResult(null);
            }}
            onVerifyPayment={handleVerifyPayment}
          />
        );
      case "users":
        return <TabPlaceholder title="Users" description="Manage beneficiaries, donor accounts, and access levels across the platform." />;
      case "reports":
        return <TabPlaceholder title="Reports & Analytics" description="Track platform growth, donation trends, and operational performance with summary analytics." />;
      case "statements":
        return <TabPlaceholder title="Account Statements" description="Generate and download detailed statements for campaign inflows and approved disbursements." />;
      case "settings":
        return <TabPlaceholder title="Settings" description="Configure admin preferences, notification rules, and security controls." />;
      case "logout":
        return <TabPlaceholder title="Log out" description="You are about to end your admin session." />;
      default:
        return <DashboardContent stats={stats} />;
    }
  }, [
    activeTab,
    campaigns,
    donations,
    selectedDonation,
    stats,
    updatingCampaignId,
    verificationResult,
    verifyingPaymentReference,
  ]);

  return (
    <main className="px-4 pb-10 pt-4 sm:px-8 lg:px-12">
      <section className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-[240px_1fr]">
        <aside className="rounded-2xl bg-gradient-to-b from-[#022949] to-[#02172f] p-4 text-slate-100 shadow-xl">
          <div className="mb-5 rounded-lg border border-white/10 bg-white/5 p-3">
            <p className="text-2xl font-extrabold text-white">VeriFund</p>
            <p className="text-xs text-emerald-200">Verified Giving. Trusted Impact.</p>
          </div>

          <nav className="space-y-1.5">
            {sidebarTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.key === activeTab;

              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm transition ${
                    isActive ? "bg-emerald-600 text-white" : "text-slate-100 hover:bg-white/10"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </aside>

        <div className="space-y-4">
          <header className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <h1 className="text-3xl font-extrabold text-slate-900">Admin Dashboard</h1>

            <div className="flex items-center gap-3">
              <button className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50">
                Download Report
              </button>
              <button className="rounded-full border border-slate-200 p-2 text-slate-500 hover:bg-slate-50" aria-label="Notifications">
                <Bell className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-2 rounded-full border border-slate-200 px-2 py-1.5">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600/20 text-emerald-700">
                  <UserRound className="h-4 w-4" />
                </div>
                <span className="text-sm font-semibold text-slate-700">Admin User</span>
              </div>
            </div>
          </header>

          {loading && <p className="text-sm text-slate-500">Loading dashboard data...</p>}
          {error && <p className="text-sm font-medium text-red-600">{error}</p>}

          {content}
        </div>
      </section>
    </main>
  );
}
