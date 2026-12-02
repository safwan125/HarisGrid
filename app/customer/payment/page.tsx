"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CustomerShell } from "@/components/layout/CustomerShell";
import { WageBreakdown } from "@/components/trust/WageBreakdown";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MOCK_BOOKINGS, SAMPLE_WAGE_BREAKDOWN } from "@/data/bookings";
import { formatINR } from "@/lib/formatters";
import {
  CheckCircle2,
  ShieldCheck,
  CreditCard,
  QrCode,
  Smartphone,
  Building,
  ArrowRight,
  Receipt,
  Download,
  HeartHandshake,
  Lock,
  Sparkles,
} from "lucide-react";

export default function CustomerPaymentPage() {
  const booking = MOCK_BOOKINGS[0];
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "card" | "wallet">("upi");
  const [upiVpa, setUpiVpa] = useState("priya.nair@oksbi");
  const [cardNumber, setCardNumber] = useState("4532 •••• •••• 8812");
  const [cardExpiry, setCardExpiry] = useState("08/29");
  const [cardCvv, setCardCvv] = useState("•••");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [txnId, setTxnId] = useState("");

  const handlePay = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);
      setTxnId(`TXN-COOP-${Math.floor(100000 + Math.random() * 900000)}`);
    }, 1200);
  };

  const resetPayment = () => {
    setIsSuccess(false);
    setIsProcessing(false);
  };

  return (
    <CustomerShell>
      <div className="max-w-md md:max-w-2xl mx-auto px-4 sm:px-6 py-6 space-y-6 pb-24 md:pb-12">
        {/* Title */}
        <div className="text-center space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-light text-primary text-xs font-bold">
            <Lock className="w-3.5 h-3.5" />
            <span>Escrow-Protected Cooperative Settlement</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground">
            Service Settlement
          </h1>
          <p className="text-xs text-muted-foreground">
            Review your verified booking and inspect the transparent living wage breakdown.
          </p>
        </div>

        {/* SUCCESS STATE */}
        {isSuccess ? (
          <div className="bg-card rounded-2xl p-6 sm:p-8 border-2 border-verified-border shadow-elevated text-center space-y-6 animate-in fade-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-verified-bg text-verified mx-auto flex items-center justify-center border border-verified-border">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-verified block">
                Payment Settled Successfully
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground">
                {formatINR(booking.wageBreakdown.totalPayable)}
              </h2>
              <span className="font-mono text-xs text-muted-foreground block pt-1">
                Transaction Ref: <strong>{txnId}</strong>
              </span>
            </div>

            {/* Cooperative Wage Distribution Receipt Card */}
            <div className="p-4 rounded-xl bg-background border border-border text-left space-y-3 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-border/70 font-semibold text-foreground">
                <span>Immediate Wage Allocation</span>
                <span className="text-[10px] text-verified font-bold uppercase">Settled on Ledger</span>
              </div>

              <div className="space-y-1.5 text-muted-foreground">
                <div className="flex justify-between">
                  <span>Direct to Ramesh Kumar Sharma (80%):</span>
                  <span className="font-mono font-bold text-foreground">
                    {formatINR(booking.wageBreakdown.baseLabour)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Travel & Tool Allowance:</span>
                  <span className="font-mono font-bold text-foreground">
                    {formatINR(booking.wageBreakdown.travelAllowance)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Bengaluru Shramik Sahakari (10%):</span>
                  <span className="font-mono font-semibold text-foreground">
                    {formatINR(booking.wageBreakdown.cooperativeContribution)}
                  </span>
                </div>
                <div className="flex justify-between text-accent font-medium">
                  <span>Worker Welfare Wallet (6% Social Security):</span>
                  <span className="font-mono font-bold text-accent">
                    {formatINR(booking.wageBreakdown.workerWelfare)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Platform Upkeep (4% Open Source):</span>
                  <span className="font-mono text-foreground">
                    {formatINR(booking.wageBreakdown.platformMaintenance)}
                  </span>
                </div>
                <div className="flex justify-between pt-1 border-t border-border/60">
                  <span>Statutory GST (18%):</span>
                  <span className="font-mono text-foreground">
                    {formatINR(booking.wageBreakdown.taxGst)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link href="/customer/tracking" className="w-full sm:w-auto">
                <Button size="md" variant="primary" className="w-full sm:w-auto shadow-subtle">
                  Return to Booking Stepper
                </Button>
              </Link>
              <Link href="/customer/home" className="w-full sm:w-auto">
                <Button size="md" variant="outline" className="w-full sm:w-auto">
                  Book Another Service
                </Button>
              </Link>
              <Button size="md" variant="ghost" onClick={resetPayment} className="text-xs">
                Demo Reset
              </Button>
            </div>
          </div>
        ) : (
          /* PAYMENT FORM STATE */
          <div className="space-y-6">
            {/* Booking Summary Box */}
            <div className="bg-card rounded-2xl p-5 border border-border shadow-card space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-border/80">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Booking Summary
                </span>
                <span className="font-mono text-xs font-bold text-primary px-2 py-0.5 rounded bg-primary-light">
                  {booking.bookingCode}
                </span>
              </div>

              <div className="flex items-start justify-between gap-4">
                <div className="space-y-0.5">
                  <h3 className="font-sans text-base font-bold text-foreground">
                    {booking.serviceName}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Service completed by <strong>{booking.workerName}</strong>
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Bengaluru Shramik Sahakari Sangha • 30-day warranty active
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-display text-xl font-bold text-primary block">
                    {formatINR(booking.wageBreakdown.totalPayable)}
                  </span>
                  <span className="text-[10px] text-verified font-bold uppercase">
                    Ready to Pay
                  </span>
                </div>
              </div>
            </div>

            {/* MANDATORY TRANSPARENT WAGE BREAKDOWN */}
            <WageBreakdown breakdown={SAMPLE_WAGE_BREAKDOWN} />

            {/* Payment Method Selector */}
            <div className="bg-card rounded-2xl p-5 sm:p-6 border border-border shadow-card space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-border">
                <h3 className="font-sans text-sm font-bold text-foreground">
                  Select Payment Option
                </h3>
                <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                  <Lock className="w-3 h-3 text-verified" /> 256-Bit Bank Escrow
                </span>
              </div>

              {/* Payment Methods Grid */}
              <div className="grid grid-cols-3 gap-2.5">
                {/* UPI */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod("upi")}
                  className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 text-center transition-all cursor-pointer min-h-[58px] ${
                    paymentMethod === "upi"
                      ? "bg-primary-light border-primary text-primary font-bold shadow-subtle ring-2 ring-primary/20"
                      : "bg-background border-border text-muted-foreground hover:bg-muted"
                  }`}
                >
                  <Smartphone className="w-5 h-5 text-current" />
                  <span className="text-xs">UPI / QR</span>
                </button>

                {/* Cards */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod("card")}
                  className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 text-center transition-all cursor-pointer min-h-[58px] ${
                    paymentMethod === "card"
                      ? "bg-primary-light border-primary text-primary font-bold shadow-subtle ring-2 ring-primary/20"
                      : "bg-background border-border text-muted-foreground hover:bg-muted"
                  }`}
                >
                  <CreditCard className="w-5 h-5 text-current" />
                  <span className="text-xs">Debit / Card</span>
                </button>

                {/* Cooperative Citizen Wallet */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod("wallet")}
                  className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 text-center transition-all cursor-pointer min-h-[58px] ${
                    paymentMethod === "wallet"
                      ? "bg-primary-light border-primary text-primary font-bold shadow-subtle ring-2 ring-primary/20"
                      : "bg-background border-border text-muted-foreground hover:bg-muted"
                  }`}
                >
                  <HeartHandshake className="w-5 h-5 text-current" />
                  <span className="text-xs">Coop Wallet</span>
                </button>
              </div>

              {/* Dynamic Inputs Based on Selected Method */}
              {paymentMethod === "upi" && (
                <div className="space-y-3 pt-2">
                  <Input
                    label="UPI Virtual Payment Address (VPA)"
                    value={upiVpa}
                    onChange={(e) => setUpiVpa(e.target.value)}
                    placeholder="mobile@upi or name@bank"
                    helperText="Supports Google Pay, PhonePe, Paytm, BHIM, and any bank UPI app"
                  />
                  <div className="flex flex-wrap gap-2 text-xs">
                    {["@okaxis", "@okhdfcbank", "@paytm", "@ybl"].map((suffix) => (
                      <button
                        key={suffix}
                        type="button"
                        onClick={() => setUpiVpa(`priya.nair${suffix}`)}
                        className="px-2.5 py-1 rounded-md bg-muted text-muted-foreground hover:text-foreground text-[11px] font-mono border border-border"
                      >
                        {suffix}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {paymentMethod === "card" && (
                <div className="space-y-3 pt-2">
                  <Input
                    label="Card Number"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="4532 •••• •••• 8812"
                    startIcon={<CreditCard className="w-4 h-4" />}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="Expiry MM/YY"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="08/29"
                    />
                    <Input
                      label="CVV"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      placeholder="•••"
                      type="password"
                      maxLength={4}
                    />
                  </div>
                </div>
              )}

              {paymentMethod === "wallet" && (
                <div className="p-4 rounded-xl bg-background border border-border space-y-2 text-xs">
                  <div className="flex justify-between items-center font-bold text-foreground">
                    <span>Citizen Cooperative Wallet</span>
                    <span className="text-primary font-mono">Balance: ₹2,450</span>
                  </div>
                  <p className="text-muted-foreground">
                    Sufficient funds available. No extra banking charges apply.
                  </p>
                </div>
              )}

              {/* Pay Button Action */}
              <div className="pt-2">
                <Button
                  size="lg"
                  variant="primary"
                  onClick={handlePay}
                  isLoading={isProcessing}
                  className="w-full text-base font-bold shadow-card min-h-[48px]"
                >
                  <span>Pay & Settle {formatINR(booking.wageBreakdown.totalPayable)}</span>
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>

              <div className="text-center text-[11px] text-muted-foreground flex items-center justify-center gap-1.5 pt-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-verified" />
                <span>
                  Immediate disbursement to Ramesh Kumar upon customer OTP / work completion
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </CustomerShell>
  );
}

