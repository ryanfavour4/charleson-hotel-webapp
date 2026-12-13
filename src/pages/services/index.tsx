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
import { getIconByWord } from "@/utils/get-icon-by-word";

const FALLBACK_IMAGES: Record<string, string> = {
  "swimming-pool": SwimmingPool,
  "restaurant": Restaurant,
  "board-room": BoardRoom,
  "lounge-and-bar": LoungeAndBar,
  "lounge-&-bar": LoungeAndBar,
  "fitness-center": Fitness,
};

export default function ServicesPage() {
  const { data, isLoading, isError, refetch } = useGetAllActiveServices();

  const services: IServiceData[] = data?.services || data?.data || [];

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
            {[1, 2, 3, 4, 5, 6].map((idx) => (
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
        ) : isError ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-red-200 bg-red-50/50 py-16 text-center">
            <Icon icon="solar:danger-triangle-linear" className="mb-3 text-4xl text-red-500" />
            <h2 className="text-xl font-bold text-dark">Failed to load services</h2>
            <p className="mt-1 max-w-md text-sm text-grey">
              We encountered an issue connecting to our services catalogue. Please verify your connection and try again.
            </p>
            <button
              onClick={() => refetch()}
              className="mt-5 rounded-2xl bg-primary px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-primary/90"
            >
              Try Again
            </button>
          </div>
        ) : services.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-gray-50/50 py-16 text-center">
            <Icon icon="solar:box-minimalistic-linear" className="mb-3 text-4xl text-gray-400" />
            <h2 className="text-xl font-bold text-dark">No Services Available</h2>
            <p className="mt-1 max-w-md text-sm text-grey">
              We are currently preparing our exclusive services. Please check back shortly.
            </p>
          </div>
        ) : (
          <div className="scrollbar-hide flex gap-4 overflow-x-auto pb-4 md:grid md:grid-cols-2 lg:grid-cols-3 lg:gap-6 lg:overflow-visible">
            {services.map((service) => {
              const coverUrl =
                typeof service.coverImage === "string"
                  ? service.coverImage
                  : service.coverImage?.url || service.coverImage?.secure_url || FALLBACK_IMAGES[service.slug] || suiteWithCityView;

              const ratingVal =
                service.rating?.average && service.rating.average > 0
                  ? service.rating.average
                  : 4.9;
              const totalReviews =
                service.rating?.totalReviews && service.rating.totalReviews > 0
                  ? `${service.rating.totalReviews} Reviews`
                  : "Verified";

              return (
                <Link
                  key={service._id || service.slug}
                  to={`/services/${service.slug}`}
                  className="block min-w-[350px] lg:min-w-0"
                >
                  <div className="flex h-full flex-col overflow-hidden rounded-lg border border-text/10 transition-shadow hover:shadow-md">
                    {/* Image with graceful error fallback */}
                    <div className="relative h-60 w-full p-2">
                      <img
                        src={coverUrl}
                        alt={service.name}
                        onError={(e) => {
                          const target = e.currentTarget;
                          if (target.dataset.fallbackApplied === "1") return;
                          target.dataset.fallbackApplied = "1";
                          target.src = FALLBACK_IMAGES[service.slug] || suiteWithCityView;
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
                                Excellent
                              </span>
                              <span className="text-xs text-grey">{totalReviews}</span>
                            </div>

                            <div className="rounded-lg bg-blue-100 px-3 py-2 font-semibold text-info">
                              {ratingVal}
                            </div>
                          </div>
                        </div>

                        {/* Stars */}
                        <div className="mt-1 flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((i) => (
                            <Icon key={i} icon="twemoji:star" width={16} height={16} />
                          ))}
                        </div>

                        {/* Description */}
                        <p className="mt-3 text-sm leading-relaxed text-grey">{service.description}</p>

                        {/* Amenities preview if available */}
                        {Array.isArray(service.amenities) && service.amenities.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {service.amenities.slice(0, 3).map((amenity, idx) => (
                              <span
                                key={idx}
                                className="inline-flex items-center gap-1 rounded-md bg-stone-100 px-2 py-0.5 text-xs font-medium text-gray-700"
                              >
                                <Icon
                                  icon={getIconByWord(amenity)}
                                  width={14}
                                  height={14}
                                  className="text-primary"
                                />
                                <span className="max-w-[120px] truncate">{amenity}</span>
                              </span>
                            ))}
                            {service.amenities.length > 3 && (
                              <span className="inline-flex items-center rounded-md bg-stone-100 px-2 py-0.5 text-xs font-medium text-gray-500">
                                +{service.amenities.length - 3} more
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Button */}
                      <button className="mt-2 w-full rounded-2xl bg-primary px-5 py-3 font-semibold text-white transition hover:bg-primary/90">
                        Reserve / Enquire
                      </button>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
      <Footer />
    </section>
  );
}
