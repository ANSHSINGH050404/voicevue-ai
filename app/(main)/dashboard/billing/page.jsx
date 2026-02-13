"use client";
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Check, Loader2, Zap } from "lucide-react";
import { useUser } from "@/app/provider";
import Script from "next/script";
import { toast } from "sonner";
import { motion } from "framer-motion";

const BillingPage = () => {
  const [loading, setLoading] = useState(false);
  const { user } = useUser();

  const handlePayment = async () => {
    setLoading(true);
    try {
      const amount = 499; // ₹499

      const response = await fetch("/api/create-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ amount }),
      });

      const order = await response.json();

      if (order.error) {
        toast.error("Payment failed: " + order.error);
        setLoading(false);
        return;
      }

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: "VoiceVue AI",
        description: "Pro Plan Subscription",
        order_id: order.id,
        handler: function (response) {
          toast.success(
            "Payment Successful! Payment ID: " + response.razorpay_payment_id,
          );
          // Here you would typically verify the payment on the backend and update the user's subscription
        },
        prefill: {
          name: user?.name,
          email: user?.email,
          contact: "",
        },
        theme: {
          color: "#9333ea", // Purple-600
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      console.error("Payment Error:", error);
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-10 max-w-7xl mx-auto space-y-12">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" />

      <div className="text-center space-y-4">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent"
        >
          Upgrade to Pro
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-gray-400 max-w-2xl mx-auto"
        >
          Unlock unlimited interviews, premium AI analysis, and advanced
          coaching features.
        </motion.p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 items-start max-w-4xl mx-auto">
        {/* Free Plan */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gray-900/50 backdrop-blur-xl border border-white/10 rounded-3xl p-8 space-y-6"
        >
          <div className="space-y-2">
            <h3 className="text-2xl font-semibold text-white">Free</h3>
            <p className="text-gray-400 text-sm">Forever free for basics</p>
            <div className="text-3xl font-bold text-white mt-4">
              ₹0<span className="text-sm font-normal text-gray-400">/mo</span>
            </div>
          </div>

          <ul className="space-y-3">
            {[
              "3 Mock Interviews/month",
              "Basic Feedback",
              "Standard Questions",
              "Community Support",
            ].map((item, i) => (
              <li key={i} className="flex items-center text-gray-300 text-sm">
                <Check className="w-4 h-4 mr-3 text-green-500" />
                {item}
              </li>
            ))}
          </ul>

          <Button
            disabled
            className="w-full bg-white/10 text-gray-400 border border-white/5 cursor-not-allowed hover:bg-white/10"
          >
            Current Plan
          </Button>
        </motion.div>

        {/* Pro Plan */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="relative bg-gradient-to-b from-gray-900 via-purple-900/20 to-gray-900 backdrop-blur-xl border border-purple-500/30 rounded-3xl p-8 space-y-6 shadow-2xl shadow-purple-500/10"
        >
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
            MOST POPULAR
          </div>

          <div className="space-y-2">
            <h3 className="text-2xl font-semibold text-white flex items-center gap-2">
              Pro <Zap className="w-5 h-5 text-yellow-400 fill-yellow-400" />
            </h3>
            <p className="text-gray-400 text-sm">For serious job seekers</p>
            <div className="text-3xl font-bold text-white mt-4">
              ₹499<span className="text-sm font-normal text-gray-400">/mo</span>
            </div>
          </div>

          <ul className="space-y-3">
            {[
              "Unlimited Interviews",
              "Detailed AI Analysis",
              "Resume-based Questions",
              "Priority Support",
              "Video Recording & Replay",
              "Custom Interview Types",
            ].map((item, i) => (
              <li key={i} className="flex items-center text-white text-sm">
                <Check className="w-4 h-4 mr-3 text-purple-400" />
                {item}
              </li>
            ))}
          </ul>

          <Button
            onClick={handlePayment}
            disabled={loading}
            className="w-full h-12 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-lg hover:shadow-purple-500/25 transition-all"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              "Upgrade Now"
            )}
          </Button>
        </motion.div>
      </div>
    </div>
  );
};

export default BillingPage;
