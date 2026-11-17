import { Icon } from "@iconify/react";
import { Link } from "react-router";
import { useState, useEffect } from "react";
import { useAuthStore } from "@/store/auth";
import { useSubmitIssues } from "@/api/hooks/useContact";
import toast from "react-hot-toast";

const Support = () => {
  const { auth } = useAuthStore();
  const { mutate: submitIssue, isPending } = useSubmitIssues();

  const [name, setName] = useState(auth?.user?.fullName || "");
  const [email, setEmail] = useState(auth?.user?.email || "");
  const [phone, setPhone] = useState(auth?.user?.phone || "");
  const [subject, setSubject] = useState("");
  const [bookingId, setBookingId] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (auth?.user) {
      if (!name && auth.user.fullName) setName(auth.user.fullName);
      if (!email && auth.user.email) setEmail(auth.user.email);
      if (!phone && auth.user.phone) setPhone(auth.user.phone);
    }
  }, [auth?.user]);

  const handleChatNow = () => {
    const tawk = (window as unknown as { Tawk_API?: { maximize?: () => void } }).Tawk_API;
    if (tawk?.maximize) {
      tawk.maximize();
    } else {
      window.location.href = "mailto:support@charlsonluxuryhotels.com?subject=Guest%20Support%20Inquiry";
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !message.trim()) {
      toast.error("Please provide both your email address and issue description.");
      return;
    }

    submitIssue(
      {
        name: name.trim() || auth?.user?.fullName || "Guest",
        email: email.trim(),
        phone: phone.trim(),
        subject: subject.trim() || "Customer Support Inquiry",
        bookingId: bookingId.trim() || undefined,
        message: message.trim(),
        userId: auth?.user?._id || auth?.user?.userId,
      },
      {
        onSuccess: (res: any) => {
          const msg = res?.message || res?.data?.message || "Issue reported successfully";
          toast.success(msg);
          setSubject("");
          setBookingId("");
          setMessage("");
        },
      }
    );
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

      {/* Support Issue Form Section */}
      <div className="mt-8 rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3 pb-4 border-b border-neutral-100">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon icon="fluent:person-support-24-regular" fontSize={22} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-dark">Report an Issue / Submit a Ticket</h3>
            <p className="text-xs text-grey">Log an inquiry, service request, or in-room issue directly with our staff</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-700">Your Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name"
                className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm text-dark placeholder:text-neutral-400 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-700">
                Email Address <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm text-dark placeholder:text-neutral-400 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-700">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+234..."
                className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm text-dark placeholder:text-neutral-400 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-700">Booking Reference / ID (Optional)</label>
              <input
                type="text"
                value={bookingId}
                onChange={(e) => setBookingId(e.target.value)}
                placeholder="e.g. Booking ID or Room Number"
                className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm text-dark placeholder:text-neutral-400 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-700">Subject / Category</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Room Maintenance, AC, Billing Inquiry, Keycard"
              className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm text-dark placeholder:text-neutral-400 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-700">
              Message / Issue Details <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Please provide details about the issue or request so our staff can assist you promptly..."
              className="w-full resize-none rounded-lg border border-neutral-200 p-3 text-sm text-dark placeholder:text-neutral-400 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending && <Icon icon="line-md:loading-twotone-loop" fontSize={18} />}
              <span>{isPending ? "Submitting..." : "Submit Support Ticket"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Support;
