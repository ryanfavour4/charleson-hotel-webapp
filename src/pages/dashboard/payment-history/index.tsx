import PaymentHistory from "./payment-history";
import { Icon } from "@iconify/react";

export default function PaymentHistoryPage() {
  return (
    <div className="flex min-h-screen w-full flex-col rounded-2xl bg-light px-6 py-6 lg:ml-4">
      <div className="mb-6 flex items-center gap-3 rounded-xl border border-primary/25 bg-primary/5 p-4 text-xs text-text/80">
        <Icon icon="solar:shield-check-bold" className="flex-shrink-0 text-xl text-primary" />
        <p>
          <span className="font-semibold text-text">PCI-DSS Secure Processing:</span> Payment methods and cards are tokenized on-demand during checkout via our certified Flutterwave payment gateway. Card credentials are never stored unencrypted on hotel servers.
        </p>
      </div>
      <PaymentHistory />
    </div>
  );
}
