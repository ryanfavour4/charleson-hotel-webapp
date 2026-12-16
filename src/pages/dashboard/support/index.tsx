import { Icon } from "@iconify/react";
import { Link, useSearchParams } from "react-router";
import { useState, useEffect } from "react";
import { useAuthStore } from "@/store/auth";
import { useSubmitIssues } from "@/api/hooks/useContact";
import Input from "@/components/input";
import { IInputState } from "@/components/input/useInput";
import toast from "react-hot-toast";

const Support = () => {
  const { auth } = useAuthStore();
  const [searchParams] = useSearchParams();
  const initialBookingId = searchParams.get("bookingId") || "";
  const { mutate: submitIssue, isPending } = useSubmitIssues();

  const [name, setName] = useState<IInputState>({ value: auth?.user?.fullName || "" });
  const [email, setEmail] = useState<IInputState>({ value: auth?.user?.email || "" });
  const [phone, setPhone] = useState<IInputState>({ value: auth?.user?.phone || "" });
  const [subject, setSubject] = useState<IInputState>({ value: "" });
  const [bookingId, setBookingId] = useState<IInputState>({ value: initialBookingId });
  const [message, setMessage] = useState<IInputState>({ value: "" });

  useEffect(() => {
    if (initialBookingId) {
      setBookingId({ value: initialBookingId });
    }
  }, [initialBookingId]);

  useEffect(() => {
    if (auth?.user) {
      if (!name.value && auth.user.fullName) setName({ value: auth.user.fullName });
      if (!email.value && auth.user.email) setEmail({ value: auth.user.email });
      if (!phone.value && auth.user.phone) setPhone({ value: auth.user.phone });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    if (!email.value.trim() || !message.value.trim()) {
      toast.error("Please provide both your email address and issue description.");
      return;
    }

    submitIssue(
      {
        name: name.value.trim() || auth?.user?.fullName || "Guest",
        email: email.value.trim(),
        phone: phone.value.trim(),
        subject: subject.value.trim() || "Customer Support Inquiry",
        bookingId: bookingId.value.trim() || undefined,
        message: message.value.trim(),
        userId: auth?.user?._id || auth?.user?.userId,
      },
      {
        onSuccess: (res: { message?: string; data?: { message?: string } }) => {
          const msg = res?.message || res?.data?.message || "Issue reported successfully";
          toast.success(msg);
          setSubject({ value: "" });
          setBookingId({ value: "" });
          setMessage({ value: "" });
        },
      },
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
      <div
        id="report-issue"
        className="mt-8 rounded-xl border border-neutral-200 bg-white p-6 shadow-sm"
      >
        <div className="flex items-center gap-3 pb-4 border-b border-neutral-100">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon icon="fluent:person-support-24-regular" fontSize={22} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-dark">Report an Issue / Submit a Ticket</h3>
            <p className="text-xs text-grey">Log an inquiry, service request, or in-room issue directly with our staff</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="flex w-full flex-col items-start justify-normal gap-1">
              <label htmlFor="name" className="font-semibold text-dark">
                Your Name
              </label>
              <Input
                type="text"
                name="name"
                state={name}
                setState={setName}
                placeholder="Full Name"
              />
            </div>
            <div className="flex w-full flex-col items-start justify-normal gap-1">
              <label htmlFor="email" className="font-semibold text-dark">
                Email Address <span className="text-red-500">*</span>
              </label>
              <Input
                type="email"
                name="email"
                required={true}
                state={email}
                setState={setEmail}
                placeholder="name@example.com"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="flex w-full flex-col items-start justify-normal gap-1">
              <label htmlFor="phone" className="font-semibold text-dark">
                Phone Number
              </label>
              <Input
                type="tel"
                name="phone"
                state={phone}
                setState={setPhone}
                placeholder="+234..."
              />
            </div>
            <div className="flex w-full flex-col items-start justify-normal gap-1">
              <label htmlFor="bookingId" className="font-semibold text-dark">
                Booking Reference / ID (Optional)
              </label>
              <Input
                type="text"
                name="bookingId"
                state={bookingId}
                setState={setBookingId}
                placeholder="e.g. Booking ID or Room Number"
              />
            </div>
          </div>

          <div className="flex w-full flex-col items-start justify-normal gap-1">
            <label htmlFor="subject" className="font-semibold text-dark">
              Subject / Category
            </label>
            <Input
              type="text"
              name="subject"
              state={subject}
              setState={setSubject}
              placeholder="e.g. Room Maintenance, AC, Billing Inquiry, Keycard"
            />
          </div>

          <div className="flex w-full flex-col items-start justify-normal gap-1">
            <label htmlFor="message" className="font-semibold text-dark">
              Message / Issue Details <span className="text-red-500">*</span>
            </label>
            <Input
              type="text-area"
              name="message"
              required={true}
              state={message}
              setState={setMessage}
              placeholder="Please provide details about the issue or request so our staff can assist you promptly..."
            />
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" disabled={isPending} className="btn-primary flex items-center gap-2">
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
