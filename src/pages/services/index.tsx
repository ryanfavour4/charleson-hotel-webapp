import Navbar from "@/layout/top-nav-bar";
import { Icon } from "@iconify/react";
import suiteWithCityView from "/image/chillingroom1.jpg";
import LoungeAndBar from "/image/loungeImg.png";
import Restaurant from "/image/restaurantImg.png";
import Fitness from "/image/fitnessImg.png";
import BoardRoom from "/image/boardroom.png";
import SwimmingPool from "/image/poolpic.png";
import { Link } from "react-router";
import Footer from "@/layout/footer";
import { useGetAllActiveServices, type IServiceData } from "@/api/hooks/useServices";

const FALLBACK_IMAGES: Record<string, string> = {
  "swimming-pool": SwimmingPool,
  "restaurant": Restaurant,
  "board-room": BoardRoom,
  "lounge-and-bar": LoungeAndBar,
  "lounge-&-bar": LoungeAndBar,
  "fitness-center": Fitness,
};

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

const DEFAULT_SERVICES: ServiceRendered[] = [
  {
    slug: "swimming-pool",
    name: "Swimming Pool",
    image: SwimmingPool,
    desc: "Relax by crystal-clear waters with refreshing dips, cozy seating, and a serene atmosphere for leisure.",
    rating: 4.9,
    performance: "Excellent",
    reviews: "210 Reviews",
  },
  {
    slug: "restaurant",
    name: "Restaurant",
    image: Restaurant,
    desc: "Indulge in exquisite meals, warm ambience, and exceptional service crafted to elevate every dining experience.",
    rating: 4.9,
    performance: "Excellent",
    reviews: "184 Reviews",
  },
  {
    slug: "board-room",
    name: "Board Room",
    image: BoardRoom,
    desc: "Host productive meetings supported by premium facilities, professional ambience, and seamless service tailored for success.",
    rating: 4.8,
    performance: "Excellent",
    reviews: "76 Reviews",
  },
  {
    slug: "lounge-and-bar",
    name: "Lounge & Bar",
    image: LoungeAndBar,
    desc: "Unwind with signature cocktails, soothing music, and a stylish space designed for unforgettable evening moments.",
    rating: 4.8,
    performance: "Excellent",
    reviews: "128 Reviews",
  },
  {
    slug: "fitness-center",
    name: "Fitness Center",
    image: Fitness,
    desc: "Stay energized with modern equipment, expert guidance, and a clean environment built for your wellness journey.",
    rating: 4.7,
    performance: "Excellent",
    reviews: "95 Reviews",
  },
];

export default function ServicesPage() {
  const { data, isLoading } = useGetAllActiveServices();

  // Map API services to display list, falling back to authoritative catalogue if API unavailable
  const displayServices: ServiceRendered[] =
    data?.services && data.services.length > 0
      ? data.services.map((s: IServiceData) => {
          const coverUrl =
            typeof s.coverImage === "string"
              ? s.coverImage
              : s.coverImage?.url || s.coverImage?.secure_url || FALLBACK_IMAGES[s.slug] || suiteWithCityView;

          return {
            slug: s.slug,
            name: s.name,
            desc: s.description,
            image: coverUrl,
            rating: s.rating?.average && s.rating.average > 0 ? s.rating.average : 4.9,
            performance: "Excellent",
            reviews:
              s.rating?.totalReviews && s.rating.totalReviews > 0
                ? `${s.rating.totalReviews} Reviews`
                : "Verified",
          };
        })
      : DEFAULT_SERVICES;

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
        <h1 className="pb-8 text-3xl font-bold text-dark">Services</h1>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5].map((idx) => (
              <div
                key={idx}
                className="flex animate-pulse flex-col overflow-hidden rounded-lg border border-text/10 p-4"
              >
                <div className="h-60 w-full rounded-md bg-gray-200" />
                <div className="mt-4 h-6 w-3/4 rounded bg-gray-200" />
                <div className="mt-2 h-4 w-full rounded bg-gray-200" />
                <div className="mt-2 h-4 w-2/3 rounded bg-gray-200" />
              </div>
            ))}
          </div>
        ) : (
          <div className="scrollbar-hide flex gap-4 overflow-x-auto pb-4 md:grid md:grid-cols-2 lg:grid-cols-3 lg:gap-6 lg:overflow-visible">
            {displayServices.map((service) => (
              <Link
                key={service.slug}
                to={`/services/${service.slug}`}
                className="block min-w-[350px] lg:min-w-0"
              >
                <div className="flex h-full flex-col overflow-hidden rounded-lg border border-text/10 transition-shadow hover:shadow-md">
                  {/* Image with graceful error fallback */}
                  <div className="relative h-60 w-full p-2">
                    <img
                      src={service.image}
                      alt={service.name}
                      onError={(e) => {
                        const target = e.currentTarget;
                        const fallback = FALLBACK_IMAGES[service.slug] || suiteWithCityView;
                        if (target.src !== fallback) {
                          target.src = fallback;
                        }
                      }}
                      className="h-full w-full rounded-md object-cover"
                    />
                  </div>

                  {/* Text Section */}
                  <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                    <div>
                      {/* Title + Rating */}
                      <div className="flex items-start justify-between">
                        <h2 className="text-xl font-bold text-dark">{service.name}</h2>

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
                      <div className="mt-1 flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((i) => (
                          <Icon key={i} icon="twemoji:star" width="16" height="16" />
                        ))}
                      </div>

                      {/* Description */}
                      <p className="mt-3 text-sm leading-relaxed text-grey">{service.desc}</p>
                    </div>

                    {/* Button */}
                    <button className="mt-2 w-full rounded-2xl bg-primary px-5 py-3 font-semibold text-white transition hover:bg-primary/90">
                      Reserve / Enquire
                    </button>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </section>
  );
}
