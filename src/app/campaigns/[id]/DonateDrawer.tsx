"use client";

import Image from "next/image";
import axios from "axios";
import { useMemo, useState } from "react";

type DonateDrawerProps = {
  campaignId: string;
  campaignTitle: string;
  imageSrc: string;
};

const presetAmounts = [5000, 10000, 20000, 50000];

function formatNaira(amount: number) {
  return `₦ ${amount.toLocaleString("en-NG")}`;
}

type DonationInitResponse = {
  checkoutUrl: string;
};

type VerifyDonationResponse = {
  paid: boolean;
  paymentStatus: string;
  amountPaid: number;
  paymentReference: string;
  transactionReference: string;
};

function extractPaymentReferenceFromUrl(checkoutUrl: string) {
  try {
    const parsed = new URL(checkoutUrl);
    return parsed.searchParams.get("paymentReference") ?? "";
  } catch {
    return "";
  }
}

export default function DonateDrawer({ campaignId, campaignTitle, imageSrc }: DonateDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedAmount, setSelectedAmount] = useState<number>(25000);
  const [customAmount, setCustomAmount] = useState<string>("25000");
  const [donateAnonymously, setDonateAnonymously] = useState(false);
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState("");
  const [pendingPaymentReference, setPendingPaymentReference] = useState("");
  const [showVerifyButton, setShowVerifyButton] = useState(false);

  const resolvedAmount = useMemo(() => {
    const parsed = Number(customAmount.replace(/[^\d]/g, ""));
    if (!Number.isFinite(parsed) || parsed <= 0) {
      return selectedAmount;
    }
    return parsed;
  }, [customAmount, selectedAmount]);

  const handleContinue = async () => {
    setError("");

    if (resolvedAmount <= 0) {
      setError("Enter a valid donation amount.");
      return;
    }

    const trimmedEmail = donorEmail.trim();
    const trimmedName = donorName.trim();
    const effectiveName = donateAnonymously ? "Anonymous" : trimmedName;

    if (!trimmedEmail) {
      setError("Donor email is required.");
      return;
    }

    if (!donateAnonymously && !trimmedName) {
      setError("Donor name is required unless you donate anonymously.");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post<DonationInitResponse>(
        `${process.env.NEXT_PUBLIC_BASEURL}/api/donations/${campaignId}`,
        {
          donorName: effectiveName,
          donorEmail: trimmedEmail,
          amount: resolvedAmount,
        },
      );

      const checkoutUrl = response.data?.checkoutUrl;
      if (!checkoutUrl) {
        setError("Payment link was not returned. Please try again.");
        return;
      }

      const paymentReference = extractPaymentReferenceFromUrl(checkoutUrl);
      if (paymentReference) {
        localStorage.setItem("pendingDonationPaymentReference", paymentReference);
      }

      const popup = window.open(checkoutUrl, "_blank", "noopener,noreferrer");
      if (!popup) {
        window.location.assign(checkoutUrl);
        return;
      }

      if (paymentReference) {
        setPendingPaymentReference(paymentReference);
        setShowVerifyButton(true);
      }
    } catch {
      setError("Unable to start payment right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyPayment = async () => {
    setShowVerifyButton(false);

    if (!pendingPaymentReference) {
      setError("No payment reference found to verify.");
      window.location.reload();
      return;
    }

    setVerifying(true);
    setError("");
    try {
      await axios.get<VerifyDonationResponse>(
        `${process.env.NEXT_PUBLIC_BASEURL}/api/donations/verify/${pendingPaymentReference}`,
      );
    } catch {
      setError("Unable to verify payment right now.");
    } finally {
      setVerifying(false);
      window.location.reload();
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="mt-5 w-full rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
      >
        Donate Now
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50">
          <button
            type="button"
            aria-label="Close donation panel"
            onClick={() => setIsOpen(false)}
            className="absolute inset-0 bg-slate-900/35"
          />

          <aside className="absolute right-0 top-0 h-full w-full max-w-md overflow-y-auto bg-white p-5 shadow-2xl sm:p-6">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-sm font-medium text-slate-500 hover:text-slate-700"
            >
              ← Back to campaign
            </button>

            <div className="mt-4 flex items-center gap-3">
              <div className="relative h-14 w-14 overflow-hidden rounded-md">
                <Image src={imageSrc} alt={campaignTitle} fill className="object-cover object-top" sizes="56px" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Donate to</p>
                <p className="line-clamp-2 text-2xl font-extrabold leading-tight text-slate-900">{campaignTitle}</p>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-2 text-xs font-semibold text-slate-500">
              <span className="rounded-full bg-emerald-600 px-2 py-1 text-white">1</span>
              <span className="text-emerald-600">Amount</span>
              <span>2 Details</span>
              <span>3 Checkout</span>
            </div>

            <div className="mt-6">
              <p className="text-sm font-semibold text-slate-700">Select Amount</p>
              <div className="mt-3 grid grid-cols-5 gap-2">
                {presetAmounts.map((amount) => {
                  const active = selectedAmount === amount;
                  return (
                    <button
                      key={amount}
                      type="button"
                      onClick={() => {
                        setSelectedAmount(amount);
                        setCustomAmount(String(amount));
                      }}
                      className={`rounded-md border px-2 py-2 text-xs font-semibold transition ${
                        active
                          ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      {formatNaira(amount).replace("₦ ", "₦")}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setSelectedAmount(0)}
                  className={`rounded-md border px-2 py-2 text-xs font-semibold transition ${
                    selectedAmount === 0
                      ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                  }`}
                >
                  Other
                </button>
              </div>
            </div>

            <div className="mt-5">
              <label htmlFor="donation-amount" className="text-sm font-semibold text-slate-700">
                Enter Amount
              </label>
              <div className="mt-2 rounded-md border border-slate-200 px-3 py-2">
                <input
                  id="donation-amount"
                  inputMode="numeric"
                  value={customAmount}
                  onChange={(event) => setCustomAmount(event.target.value)}
                  className="w-full border-none bg-transparent text-2xl font-bold text-slate-900 outline-none"
                />
              </div>
              <p className="mt-2 text-xs text-slate-400">You can choose to remain anonymous.</p>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label htmlFor="donor-name" className="text-sm font-semibold text-slate-700">
                  Donor Name
                </label>
                <input
                  id="donor-name"
                  type="text"
                  value={donorName}
                  onChange={(event) => setDonorName(event.target.value)}
                  disabled={donateAnonymously}
                  placeholder={donateAnonymously ? "Anonymous" : "Enter your full name"}
                  className="mt-2 w-full rounded-md border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-500 disabled:bg-slate-50"
                />
              </div>
              <div>
                <label htmlFor="donor-email" className="text-sm font-semibold text-slate-700">
                  Donor Email
                </label>
                <input
                  id="donor-email"
                  type="email"
                  value={donorEmail}
                  onChange={(event) => setDonorEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="mt-2 w-full rounded-md border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2">
              <div>
                <p className="text-sm font-semibold text-slate-700">Donate anonymously</p>
                <p className="text-xs text-emerald-600">Privacy enabled</p>
              </div>
              <button
                type="button"
                onClick={() => setDonateAnonymously((value) => !value)}
                aria-label="Toggle anonymous donation"
                className={`relative h-6 w-11 rounded-full transition ${donateAnonymously ? "bg-emerald-500" : "bg-slate-200"}`}
              >
                <span
                  className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                    donateAnonymously ? "right-1" : "left-1"
                  }`}
                />
              </button>
            </div>

            <button
              type="button"
              onClick={handleContinue}
              disabled={loading}
              className="mt-6 w-full rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {loading ? "Redirecting to checkout..." : "Continue to payment →"}
            </button>

            {showVerifyButton && (
              <button
                type="button"
                onClick={handleVerifyPayment}
                disabled={verifying}
                className="mt-3 w-full rounded-lg border border-emerald-600 px-4 py-3 text-sm font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-60"
              >
                {verifying ? "Verifying payment..." : "Verify Payment"}
              </button>
            )}

            {error && <p className="mt-3 text-xs font-medium text-red-600">{error}</p>}

            <p className="mt-3 text-xs text-slate-500">Your donation is secure and will go directly to this verified campaign.</p>
            <p className="mt-1 text-xs font-semibold text-emerald-600">🔒 SSL Secured</p>
            <p className="mt-3 text-sm font-bold text-slate-900">Amount: {formatNaira(resolvedAmount)}</p>
          </aside>
        </div>
      )}
    </>
  );
}
