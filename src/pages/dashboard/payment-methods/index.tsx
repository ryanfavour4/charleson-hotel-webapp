import PaymentHistory from "./payment-history";
import { Icon } from "@iconify/react";

export default function PaymentMethods() {
  return (
    <div className="flex min-h-screen w-full flex-col rounded-2xl bg-light p-4 lg:ml-4">
      <div className="mb-4 flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4 text-xs text-blue-800">
        <Icon icon="solar:shield-check-bold" className="text-xl text-blue-600 flex-shrink-0" />
        <p>
          <span className="font-semibold">PCI-DSS Secure Processing:</span> Payment methods and cards are tokenized on-demand during checkout via our certified Flutterwave payment gateway. Card credentials are never stored unencrypted on hotel servers.
        </p>
      </div>
      <PaymentHistory />
    </div>
  );
}
