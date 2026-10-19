import Navbar from "@/layout/top-nav-bar";
import { Icon } from "@iconify/react";
import suiteWithCityView from "/image/chillingroom1.jpg";
import LoungeAndBar from "/image/loungeImg.png";
import Restaurant from "/image/restaurantImg.png";
import Fitness from "/image/fitnessImg.png";
import Spa from "/image/spaImg.png";
import BoardRoom from "/image/boardroom.png";
import SwimmingPool from "/image/poolpic.png";
import { Link } from "react-router";
import Footer from "@/layout/footer";

type ServiceRendered = {
  slug: string;
  name: string;
  image: string;
  desc: string;
  size?: string;
  rating?: number;
  performance?: string;
  reviews?: string;
  guest?: string;
};

const services: ServiceRendered[] = [
  {
    slug: "lounge-and-bar",
    name: "Lounge & Bar",
    image: LoungeAndBar,
    desc: "Unwind at our stylish Lounge & Bar offering signature cocktails, fine wines, smooth music, and light bites in a sophisticated atmosphere.",
    size: "2,400 sq ft",
    rating: 4.8,
    performance: "Excellent",
    reviews: "128 Reviews",
    guest: "120",
  },
  {
    slug: "restaurant",
    name: "Eunice Restaurant",
    image: Restaurant,
    desc: "Indulge in culinary excellence with our gourmet local Nigerian delicacies and continental dishes, prepared fresh by world-class chefs.",
    size: "3,800 sq ft",
    rating: 4.9,
    performance: "Excellent",
    reviews: "184 Reviews",
    guest: "200",
  },
  {
    slug: "fitness-center",
    name: "Fitness Center",
    image: Fitness,
    desc: "Maintain your workout routine with state-of-the-art cardiovascular and strength-training equipment, free weights, and expert personal trainers.",
    size: "1,850 sq ft",
    rating: 4.7,
    performance: "Excellent",
    reviews: "95 Reviews",
    guest: "50",
  },
  {
    slug: "spa-and-wellness",
    name: "Spa & Wellness",
    image: Spa,
    desc: "Rejuvenate mind, body, and soul with therapeutic massages, soothing hydrotherapy, organic skincare, and holistic wellness treatments.",
    size: "2,200 sq ft",
    rating: 4.9,
    performance: "Excellent",
    reviews: "142 Reviews",
    guest: "30",
  },
  {
    slug: "board-room",
    name: "Executive Board Room",
    image: BoardRoom,
    desc: "Host high-profile corporate meetings and executive strategy sessions equipped with modern AV presentation tools, high-speed WiFi, and catering.",
    size: "1,200 sq ft",
    rating: 4.8,
    performance: "Excellent",
    reviews: "76 Reviews",
    guest: "25",
  },
  {
    slug: "swimming-pool",
    name: "Infinity Swimming Pool",
    image: SwimmingPool,
    desc: "Take a refreshing dip or sunbathe poolside with crystal-clear waters, luxury loungers, cabanas, and poolside cocktail service.",
    size: "4,500 sq ft",
    rating: 4.9,
    performance: "Excellent",
    reviews: "210 Reviews",
    guest: "150",
  },
];

export default function ServicesPage() {
  return (
    <section>
      <div
        className="relative w-full overflow-hidden bg-cover bg-center bg-no-repeat pb-12 pt-2.5"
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
          <h1 className="mx-auto max-w-3xl text-balance py-10 text-center text-3xl font-medium text-light md:py-20 md:text-6xl">
            Exquisite Services, Designed for Your Comfort
          </h1>
        </div>
      </div>

      <div className="container mx-auto px-4 py-10 md:px-1 lg:px-1">
        {" "}
        <h1 className="pb-8 text-3xl font-bold text-dark">Services </h1>
        <div className="scrollbar-hide flex gap-4 overflow-x-auto pb-4 md:grid md:grid-cols-2 lg:grid-cols-3 lg:gap-6 lg:overflow-visible">
          {services.map((service) => (
            <Link
              key={service.slug}
              to={`/services/${service.slug}`}
              className="/* ensures card width on mobile */ /* normal on large screens */ block min-w-[350px] lg:min-w-0"
            >
              <div className="flex flex-col overflow-hidden rounded-lg border border-text/10">
                {/* Image */}
                <div className="relative h-60 w-full p-2">
                  <img
                    src={service.image}
                    alt={service.name}
                    className="h-full w-full rounded-md object-cover"
                  />
                </div>

                {/* Text Section */}
                <div className="flex flex-col gap-3 p-4">
                  {/* Title + Rating */}
                  <div className="flex items-start justify-between">
                    <h1 className="text-xl font-bold">{service.name}</h1>

                    <div className="flex items-center gap-2">
                      <div className="flex flex-col text-right">
                        <span className="text-sm font-semibold text-info">
                          {service.performance}
                        </span>
                        <span className="text-xs text-grey">{service.reviews}</span>
                      </div>

                      <div className="rounded-lg bg-blue-100 px-3 py-2 font-semibold text-info">
                        {service.rating}
                      </div>
                    </div>
                  </div>

                  {/* Stars */}
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Icon key={i} icon="twemoji:star" width="16" height="16" />
                    ))}
                  </div>

                  {/* Description */}
                  <p className="text-sm leading-relaxed text-grey">{service.desc}</p>

                  {/* Size + Guest */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 rounded-full border px-3 py-2">
                      <Icon icon="simple-line-icons:size-fullscreen" width="16" height="16" />
                      <span className="text-sm font-semibold">{service.size}</span>
                    </div>

                    <div className="flex items-center gap-2 rounded-full border px-3 py-2">
                      <Icon icon="fluent:person-32-regular" width="16" height="16" />
                      <span className="text-sm font-semibold">
                        {service.guest} {Number(service.guest) === 1 ? "Guest" : "Guests"}
                      </span>
                    </div>
                  </div>

                  {/* Button */}
                  <button className="mt-2 w-full rounded-2xl bg-primary px-5 py-3 font-semibold text-white transition hover:bg-primary/90">
                    Reserve
                  </button>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
      <Footer />
    </section>
  );
}
