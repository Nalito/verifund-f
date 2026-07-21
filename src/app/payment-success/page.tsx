"use client";

import axios from "axios";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

type VerifyDonationResponse = {
  paid: boolean;
  paymentStatus: string;
  amountPaid: number;
  paymentReference: string;
  transactionReference: string;
};

function formatNaira(amount: number) {
  return `₦ ${amount.toLocaleString("en-NG")}`;
}

export default function PaymentSuccessPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const callbackPaymentReference = searchParams.get("paymentReference") ?? "";
  const callbackTransactionReference = searchParams.get("transactionReference") ?? "";

  const paymentReference = useMemo(() => {
    if (callbackPaymentReference) {
      return callbackPaymentReference;
    }
    if (typeof window === "undefined") {
      return "";
    }
    return localStorage.getItem("pendingDonationPaymentReference") ?? "";
  }, [callbackPaymentReference]);

  const [verification, setVerification] = useState<VerifyDonationResponse | null>(null);
  const [verifying, setVerifying] = useState(true);
  const [verifyError, setVerifyError] = useState("");

  useEffect(() => {
    const verifyPayment = async () => {
      if (!paymentReference) {
        setVerifying(false);
        setVerifyError("No payment reference found to verify this payment.");
        return;
      }

      setVerifying(true);
      setVerifyError("");
      try {
        const response = await axios.get<VerifyDonationResponse>(
          `${process.env.NEXT_PUBLIC_BASEURL}/api/donations/verify/${paymentReference}`,
        );
        setVerification(response.data);
        localStorage.removeItem("pendingDonationPaymentReference");
      } catch {
        setVerifyError("Unable to verify payment right now. You can still return to campaigns.");
      } finally {
        setVerifying(false);
      }
    };

    void verifyPayment();
  }, [paymentReference]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      router.replace("/campaigns");
    }, 5000);

    return () => window.clearTimeout(timer);
  }, [router]);

  return (
    <main className="px-4 pb-14 pt-10 sm:px-8 lg:px-12">
      <section className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <span className="text-2xl">✓</span>
        </div>

        <h1 className="text-3xl font-extrabold text-slate-900">Payment Successful</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Thanks for your donation. We are verifying your transaction details now.
        </p>

        <div className="mt-6 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
          {verifying && <p className="text-slate-600">Verifying payment...</p>}

          {verifyError && <p className="text-red-600">{verifyError}</p>}

          {verification && (
            <>
              <p className="text-slate-700">
                <span className="font-semibold">Verification Status:</span> {verification.paymentStatus}
              </p>
              <p className="text-slate-700">
                <span className="font-semibold">Amount Received:</span> {formatNaira(verification.amountPaid)}
              </p>
              <p className="text-slate-700">
                <span className="font-semibold">Paid:</span> {verification.paid ? "Yes" : "No"}
              </p>
            </>
          )}

          {paymentReference && (
            <p className="text-slate-700">
              <span className="font-semibold">Payment Reference:</span> {paymentReference}
            </p>
          )}

          {(verification?.transactionReference || callbackTransactionReference) && (
            <p className="text-slate-700">
              <span className="font-semibold">Transaction Reference:</span> {verification?.transactionReference || callbackTransactionReference}
            </p>
          )}

          {!paymentReference && !callbackTransactionReference && (
            <p className="text-slate-600">No transaction references were provided in the callback URL.</p>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link href="/campaigns" className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">
            Back to Campaigns
          </Link>
          <p className="text-sm text-slate-500">You will be redirected automatically in 5 seconds.</p>
        </div>
      </section>
    </main>
  );
}
