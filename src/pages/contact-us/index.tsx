import Navbar from "@/layout/top-nav-bar";
import suiteWithCityView from "/image/chillingroom1.jpg";
import { useAuthStore } from "@/store/auth";
import Input from "@/components/input";
import React, { useState, useEffect } from "react";
import { Icon } from "@iconify/react";
import PhoneInput from "react-phone-input-2";
import { Link } from "react-router";
import Footer from "@/layout/footer";
import { useForm } from "@formspree/react";
import toast from "react-hot-toast";
import { useSubmitContactForm } from "@/api/hooks/useContact";

type Contact = {
  Icon: string;
  title: string;
  desc: string;
  link: string;
  navigation: string;
};

interface contactCardProps {
  contact: Contact;
}

const contactCard = [
  {
    Icon: "icon-park-solid:message",
    title: "Chat to support",
    desc: "We're happy to help you.",
    navigation: "Email Us: reservations@charlsonluxuryhotels.com",
    link: "mailto:reservations@charlsonluxuryhotels.com",
  },
  {
    Icon: "mynaui:map-pin-solid",
    title: "Visit us",
    desc: "Visit our office location.",
    navigation: "3-7 Charleson Drive, Igwuruta-Ali Off Airport Road, 511101 Port Harcourt, Nigeria",
    link: "https://maps.app.goo.gl/3riztJUS3nBkc1oR7",
  },
  {
    Icon: "entypo:old-phone",
    title: "Call us",
    desc: "Speak to our friendly team.",
    navigation: "Call Us: +234-909-999-9957 ",
    link: "tel:+2349099999957",
  },
];

export default function ContactUs() {
  const { auth } = useAuthStore();
  const queryParams = new URLSearchParams(window.location.search);
  const type = queryParams.get("type");
  const { mutate, isPending } = useSubmitContactForm();

  const [firstName, setFirstName] = useState({ value: "" });
  const [lastName, setLastName] = useState({ value: "" });
  const [title, setTitle] = useState({ value: "" });
  const [email, setEmail] = useState({ value: auth?.user?.email || "" });
  const [phone, setPhone] = useState({ value: auth?.user?.phone || "" });

  const [specialRequest, setSpecialRequest] = useState({ value: "" });

  const [state, handleSubmit] = useForm("meagkkww");
  const formRef = React.useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    if (auth?.user) {
      setFirstName({ value: "" });
      setLastName({ value: "" });
      setTitle({ value: "" });
      setEmail({ value: auth.user.email || "" });
      setPhone({ value: auth.user.phone || "" });
      setSpecialRequest({ value: "" });
    }
  }, [auth?.user]);

  useEffect(() => {
    if (type === "manual-booking") {
      setTitle({ value: "Manual Booking Request" });
      setSpecialRequest({ value: "I need assistance with a manual booking." });
    }
  }, [type]);

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email.value || !specialRequest.value) {
      toast.error("Please provide both your email address and message.");
      return;
    }

    const payload = {
      name: `${firstName.value} ${lastName.value}`.trim(),
      message: specialRequest.value,
      subject: title.value || "General Inquiry",
      phone: phone.value,
      email: email.value,
    };

    mutate(payload, {
      onSuccess: (res) => {
        const msg = res?.message || res?.data?.message || "Message sent successfully";
        toast.success(msg);
        setFirstName({ value: "" });
        setLastName({ value: "" });
        setTitle({ value: "" });
        setSpecialRequest({ value: "" });
        if (!auth?.user) {
          setEmail({ value: "" });
          setPhone({ value: "" });
        }
      },
    });

    // Optional third-party form handler dispatch
    handleSubmit(e).catch(() => {});
  };

  return (
    <div>
      {/* navbar */}

      {/* hero */}
      <div
        className="relative h-[500px] w-full overflow-hidden bg-cover bg-center bg-no-repeat pb-12 pt-2.5"
        style={{ backgroundImage: `url(${suiteWithCityView})` }}
      >
        {/* Dark overlay — only affects background */}
        <div className="absolute inset-0 z-0 bg-black/40" />

        {/* Navbar — ABOVE overlay */}
        <nav className="relative z-20">
          <Navbar />
        </nav>

        {/* Header content */}
        <div className="relative z-10 flex h-3/4 flex-col items-center justify-center">
          <h1 className="mx-auto max-w-3xl text-balance py-10 text-center text-4xl font-medium text-light md:py-20 md:text-6xl">
            Your Comfort Starts With a Conversation
          </h1>
        </div>
      </div>

      {/* form */}
      <div className="relative z-10 -mt-40 flex justify-center px-4 sm:px-6 lg:px-8">
        <form
          className="flex w-full max-w-2xl flex-col rounded-2xl border border-gray-200 bg-light px-6 py-10 shadow"
          ref={formRef}
          onSubmit={handleFormSubmit}
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* First Name */}
            <div className="flex flex-col gap-1">
              <label className="font-semibold text-dark/70">First Name</label>
              <Input
                type="text"
                name="firstName"
                state={firstName}
                setState={setFirstName}
                icon={<Icon icon="mingcute:user-2-line" fontSize={22} />}
                placeholder="e.g John"
              />
            </div>

            {/* Last Name */}
            <div className="flex flex-col gap-1">
              <label className="font-semibold text-dark/70">Last Name</label>
              <Input
                type="text"
                name="lastName"
                state={lastName}
                setState={setLastName}
                icon={<Icon icon="mingcute:user-2-line" fontSize={22} />}
                placeholder="e.g Doe"
              />
            </div>

            {/* Email */}
            <div className="flex flex-col gap-1">
              <label className="font-semibold text-dark/70">Email</label>
              <Input
                type="email"
                name="email"
                state={email}
                setState={setEmail}
                icon={<Icon icon="majesticons:mail-line" fontSize={22} />}
                placeholder="Enter email"
              />
            </div>

            {/* Phone */}
            <div className="flex flex-col gap-1">
              <label className="font-semibold text-dark/70">Phone Number</label>
              <PhoneInput
                country="ng"
                value={phone.value}
                onChange={(phone) => setPhone({ value: phone })}
                inputClass="!w-full !bg-transparent !h-[2.65rem]"
                buttonClass="!bg-transparent !shadow-none !rounded-l-md !rounded-r-none"
                containerClass="!rounded-lg border border-gray-300 !bg-transparent"
              />
            </div>
          </div>

          {/* Title */}
          <div className="flex flex-col gap-1 pt-7">
            <label className="font-semibold text-dark/70">Title</label>
            <Input
              type="text"
              name="title"
              state={title}
              setState={setTitle}
              icon={<Icon icon="material-symbols:titlecase-rounded" fontSize={22} />}
              placeholder="Subject or Title"
            />
          </div>

          {/* Special request */}
          <div className="flex flex-col gap-1 pt-7 text-left">
            <label className="font-semibold text-dark/70">How can we help you?</label>

            <Input
              name="specialRequest"
              type="text-area"
              state={specialRequest}
              setState={setSpecialRequest}
              placeholder="i have a problem when making payment..."
            />
          </div>

          <button
            className="btn-primary mt-6 flex items-center gap-2"
            disabled={isPending || state.submitting}
          >
            <p>{isPending || state.submitting ? "Submitting..." : "Send Message"}</p>
            {(isPending || state.submitting) && (
              <Icon icon={"line-md:loading-loop"} className="animate-spin" />
            )}
          </button>
        </form>
      </div>
      {/* card */}
      <div className="container mx-auto px-4 py-14">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {contactCard.map((contact, index) => (
            <ContactCard key={index} contact={contact} />
          ))}
        </div>
      </div>

      {/* FAQ / Help Center Section */}
      <section id="faq" className="scroll-mt-20 border-t border-gray-100 bg-gray-50/70 py-16">
        <div className="container mx-auto max-w-4xl px-4">
          <div className="mb-10 text-center">
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
              Help Center
            </span>
            <h2 className="mt-3 text-2xl font-bold text-dark md:text-3xl">
              Frequently Asked Questions
            </h2>
            <p className="mt-2 text-sm text-gray-600 md:text-base">
              Find quick answers to common questions about reservations, check-ins, dining, and
              hotel policies.
            </p>
          </div>
          <FaqAccordion />
        </div>
      </section>

      <Footer />
    </div>
  );
}

const FAQS = [
  {
    q: "What are the standard check-in and check-out times?",
    a: "Check-in begins at 2:00 PM, and check-out is by 12:00 PM (noon). Early check-in or late check-out can be requested subject to room availability upon arrival or departure.",
  },
  {
    q: "How far is Charleson Luxury Hotel from Port Harcourt International Airport?",
    a: "The hotel is conveniently situated along Airport Road in Igwuruta-Ali, just a 7-minute drive from Port Harcourt International Airport. Complimentary airport shuttle service is available for registered guests upon request.",
  },
  {
    q: "What payment methods are accepted?",
    a: "We accept all major debit/credit cards (Visa, Mastercard, Verve) via our secure online Flutterwave gateway, direct Nigerian bank transfers, and point-of-sale (POS) terminal payments at the reception desk.",
  },
  {
    q: "Can I modify or cancel my room reservation?",
    a: "Yes. Flexible reservations can be modified or cancelled free of charge up to 24 hours prior to your scheduled check-in date. Cancellations made within 24 hours may be subject to a one-night room charge.",
  },
  {
    q: "What amenities are included with my stay?",
    a: "All room bookings include high-speed complimentary Wi-Fi, smart air conditioning, flat-screen satellite TV, access to the 24-hour fitness center, and entry to our rooftop infinity swimming pool. Complimentary breakfast is provided according to your booked room package.",
  },
  {
    q: "Are the restaurant, lounge, and board room open to non-hotel guests?",
    a: "Yes. Eunice Restaurant, Charleson Lounge & Bar, Serenity Spa, and our Executive Board Room are open to both resident guests and outside visitors. We recommend making advance reservations for dining and conference spaces.",
  },
];

function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-2">
      {FAQS.map((faq, index) => {
        const isOpen = openIndex === index;
        return (
          <div
            key={index}
            className="overflow-hidden rounded-xl border border-grey/25 bg-light shadow-sm transition-all hover:border-grey/15"
          >
            <button
              onClick={() => setOpenIndex(isOpen ? null : index)}
              className="flex w-full items-center justify-between gap-4 p-5 text-left font-semibold text-dark transition hover:text-primary"
            >
              <span className="text-base md:text-lg">{faq.q}</span>
              <Icon
                icon="lucide:chevron-down"
                className={`flex-shrink-0 text-xl transition-transform duration-300 ${
                  isOpen ? "rotate-180 text-primary" : "text-gray-400"
                }`}
              />
            </button>
            {isOpen && (
              <div className="border-t border-gray-100 px-5 pb-5 pt-3 text-sm leading-relaxed text-gray-600 md:text-base">
                {faq.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function ContactCard({ contact }: contactCardProps) {
  return (
    <div className="w-full rounded-2xl border border-gray-200 bg-white p-6 pb-10 shadow-sm transition-shadow duration-300 hover:shadow-md">
      <div className="w-fit rounded-md border p-3">
        <Icon icon={contact.Icon} width="22" height="22" />
      </div>

      <h1 className="mt-8 text-lg font-semibold">{contact.title}</h1>
      <p className="mt-2 text-sm text-gray-600">{contact.desc}</p>

      <Link to={contact.link} className="mt-4 inline-block text-sm font-medium text-primary">
        {contact.navigation}
      </Link>
    </div>
  );
}
