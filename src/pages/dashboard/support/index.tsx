import { Icon } from "@iconify/react";
import { Link } from "react-router";

const Support = () => {
  const handleChatNow = () => {
    if (window.Tawk_API?.maximize) {
      window.Tawk_API.maximize();
    } else {
      window.location.href = "mailto:support@charlsonluxuryhotels.com?subject=Guest%20Support%20Inquiry";
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col rounded-2xl rounded-tl-lg bg-light px-6 py-6 lg:ml-4">
      <div className="flex flex-col gap-1 pb-6">
        <h2 className="text-2xl font-bold">Support & Help Desk</h2>
        <p className="text-grey">Have questions or need assistance? Our 24/7 concierge is ready to help.</p>
      </div>
      <div className="flex flex-col gap-4">
        {/* Chat Now */}
        <button
          onClick={handleChatNow}
          className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-neutral-200 bg-white p-4 shadow-sm transition hover:border-primary/50 hover:bg-neutral-50 text-left"
        >
          <div className="flex items-center gap-3 text-dark">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <Icon icon={"fluent:chat-32-regular"} fontSize={22} />
            </div>
            <div>
              <p className="font-semibold text-dark">Chat now with Concierge</p>
              <p className="text-xs text-grey">Live instant response from hotel front desk</p>
            </div>
          </div>
          <Icon icon={"lucide:chevron-right"} fontSize={22} className="text-grey" />
        </button>

        {/* Room Service */}
        <Link
          to="/services"
          className="flex cursor-pointer items-center justify-between rounded-xl border border-neutral-200 bg-white p-4 shadow-sm transition hover:border-primary/50 hover:bg-neutral-50"
        >
          <div className="flex items-center gap-3 text-dark">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <Icon icon={"mdi:room-service"} fontSize={22} />
            </div>
            <div>
              <p className="font-semibold text-dark">Room Service & Dining</p>
              <p className="text-xs text-grey">Order food, drinks, or request in-room hospitality</p>
            </div>
          </div>
          <Icon icon={"lucide:chevron-right"} fontSize={22} className="text-grey" />
        </Link>

        {/* Visit Help Center */}
        <Link
          to="/contact#faq"
          className="flex cursor-pointer items-center justify-between rounded-xl border border-neutral-200 bg-white p-4 shadow-sm transition hover:border-primary/50 hover:bg-neutral-50"
        >
          <div className="flex items-center gap-3 text-dark">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <Icon icon={"streamline:help-chat-2"} fontSize={22} />
            </div>
            <div>
              <p className="font-semibold text-dark">Visit Help Center & FAQs</p>
              <p className="text-xs text-grey">Frequently asked questions, policies, and contact form</p>
            </div>
          </div>
          <Icon icon={"lucide:chevron-right"} fontSize={22} className="text-grey" />
        </Link>

        {/* Share your feedback */}
        <Link
          to="/dashboard/reviews"
          className="flex cursor-pointer items-center justify-between rounded-xl border border-neutral-200 bg-white p-4 shadow-sm transition hover:border-primary/50 hover:bg-neutral-50"
        >
          <div className="flex items-center gap-3 text-dark">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
              <Icon icon={"ph:pencil-simple"} fontSize={22} />
            </div>
            <div>
              <p className="font-semibold text-dark">Share your feedback</p>
              <p className="text-xs text-grey">Submit a review and rate your recent experience</p>
            </div>
          </div>
          <Icon icon={"lucide:chevron-right"} fontSize={22} className="text-grey" />
        </Link>
      </div>
    </div>
  );
};

export default Support;
