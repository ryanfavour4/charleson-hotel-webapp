import { useParams } from "react-router";
import Navbar from "@/layout/top-nav-bar";
import { Icon } from "@iconify/react";
import ChillingRoom1 from "/image/chillingroom1.jpg";
import Modal from "@/components/modal";
import { useState, useEffect } from "react";
import { Link } from "react-router";
import Input from "@/components/input";
import Footer from "@/layout/footer";
import PhoneInput from "react-phone-input-2";
import { useAuthStore } from "@/store/auth";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import { Navigation, Pagination, Scrollbar, A11y, EffectCube } from "swiper/modules";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/scrollbar";
import "swiper/css/effect-cube";
import Policies from "../room-id-page/policies-page";
import { useGetActiveServiceBySlug, type IServiceItemData } from "@/api/hooks/useServices";
import { getIconByWord } from "@/utils/get-icon-by-word";

const today = new Date().toISOString().split("T")[0];

export default function ServicesId() {
  const [showSlider, setShowSlider] = useState(false);
  const [modalClosed, setModalClosed] = useState(true);
  const [itemQuantities, setItemQuantities] = useState<Record<string, number>>({});

  const { auth } = useAuthStore();
  const [fullName, setFullName] = useState({ value: auth?.user?.fullName || "" });
  const [email, setEmail] = useState({ value: auth?.user?.email || "" });
  const [phone, setPhone] = useState({ value: auth?.user?.phone || "" });
  const [dob, setDob] = useState({ value: auth?.user?.dateOfBirth || "" });
  const [guest, setGuest] = useState({ value: "" });
  const [specialRequest, setSpecialRequest] = useState({ value: "" });

  useEffect(() => {
    if (auth?.user) {
      setFullName({ value: auth.user.fullName || "" });
      setEmail({ value: auth.user.email || "" });
      setPhone({ value: auth.user.phone || "" });
      setDob({ value: auth.user.dateOfBirth || "" });
      setGuest({ value: "" });
      setSpecialRequest({ value: "" });
    }
  }, [auth?.user]);

  const { slug } = useParams();
  const { data: apiData, isLoading, isError, refetch } = useGetActiveServiceBySlug(slug);
  const apiService = apiData?.data || apiData?.service;

  // Date formatting for check-in / check-out
  const checkInFormatted = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const nextDay = new Date();
  nextDay.setDate(nextDay.getDate() + 1);
  const checkOutFormatted = nextDay.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  // Loading Skeleton State
  if (isLoading) {
    return (
      <section className="overflow-hidden pt-3">
        <nav className="sticky top-0 z-20 w-full bg-white shadow-md">
          <div className="container mx-auto">
            <Navbar />
          </div>
        </nav>
        <div className="container mx-auto px-4 pt-10 md:px-1 lg:px-1 animate-pulse">
          <div className="h-8 w-1/3 rounded bg-gray-200" />
          <div className="mt-2 h-4 w-1/4 rounded bg-gray-200" />
          <div className="mt-8 h-80 w-full rounded-xl bg-gray-200 md:h-[420px]" />
          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              <div className="h-6 w-1/4 rounded bg-gray-200" />
              <div className="h-24 w-full rounded bg-gray-200" />
            </div>
            <div className="h-64 rounded-2xl bg-gray-200" />
          </div>
        </div>
        <Footer />
      </section>
    );
  }

  // Error / Not Found State
  if (isError || !apiService) {
    return (
      <section className="overflow-hidden pt-3 min-h-screen flex flex-col justify-between">
        <nav className="sticky top-0 z-20 w-full bg-white shadow-md">
          <div className="container mx-auto">
            <Navbar />
          </div>
        </nav>
        <div className="container mx-auto px-4 py-20 text-center flex-1 flex flex-col items-center justify-center">
          <div className="rounded-full bg-stone-100 p-6 text-primary mb-4">
            <Icon icon="solar:confounded-square-linear" width={48} height={48} />
          </div>
          <h1 className="text-2xl font-bold text-dark md:text-3xl">Service Not Found</h1>
          <p className="mt-2 max-w-md text-grey">
            The service &ldquo;{slug}&rdquo; is either unavailable or does not exist in our hotel catalogue.
          </p>
          <div className="mt-6 flex gap-4">
            <Link
              to="/services"
              className="rounded-xl bg-primary px-6 py-3 font-semibold text-white transition hover:bg-primary/90"
            >
              View All Services
            </Link>
            <button
              onClick={() => refetch()}
              className="rounded-xl border border-gray-300 px-6 py-3 font-semibold text-dark transition hover:bg-gray-100"
            >
              Retry
            </button>
          </div>
        </div>
        <Footer />
      </section>
    );
  }

  // Dynamic Content from API
  const serviceName = apiService.name;
  const serviceDescription = apiService.description;

  // Format pricing
  let formattedPrice = "Price upon enquiry";
  if (apiService.pricingMode === "fixed" && typeof apiService.price === "number") {
    const unitLabel = apiService.priceUnit ? ` / ${apiService.priceUnit.replace("per_", "")}` : "";
    formattedPrice = `₦${apiService.price.toLocaleString()}${unitLabel}`;
  } else if (apiService.pricingMode === "per_item") {
    formattedPrice = "Priced per catalog selection";
  } else if (apiService.pricingMode === "enquiry") {
    formattedPrice = "Price upon enquiry";
  }

  // Images Extraction
  const coverUrl =
    typeof apiService.coverImage === "string"
      ? apiService.coverImage
      : apiService.coverImage?.url || apiService.coverImage?.secure_url || "";

  const galleryUrls: string[] = Array.isArray(apiService.images)
    ? apiService.images
        .map((img: unknown) => {
          if (typeof img === "string") return img;
          const obj = img as { url?: string; secure_url?: string } | null;
          return obj?.url || obj?.secure_url || "";
        })
        .filter(Boolean)
    : [];

  const allImages = [coverUrl, ...galleryUrls].filter(Boolean) as string[];
  const displayImages = allImages.length > 0 ? allImages : [ChillingRoom1];

  const VISIBLE_IMAGES = 5;
  const visibleImages = displayImages.slice(0, VISIBLE_IMAGES);
  const remainingCount = displayImages.length - VISIBLE_IMAGES;

  // Catalogue / Menu Items
  const catalogueItems: IServiceItemData[] = Array.isArray(apiService.items)
    ? apiService.items.filter((item: IServiceItemData) => item.isActive !== false)
    : [];
  const hasCatalogueItems = catalogueItems.length > 0;

  // Cart operations for catalogue items
  const addToCart = (id: string) => {
    setItemQuantities((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  };
  const removeFromCart = (id: string) => {
    setItemQuantities((prev) => ({ ...prev, [id]: Math.max(0, (prev[id] || 0) - 1) }));
  };

  const selectedItems = catalogueItems.filter((item) => (itemQuantities[item._id] || 0) > 0);
  const totalCartAmount = selectedItems.reduce(
    (sum, item) => sum + (item.price || 0) * (itemQuantities[item._id] || 0),
    0
  );

  // Amenities
  const serviceAmenities: string[] = Array.isArray(apiService.amenities)
    ? apiService.amenities
    : [];

  // Sections Jump Navigation
  const sections = [
    { label: "Overview", id: "overview" },
    ...(hasCatalogueItems
      ? [
          {
            label: apiService.category?.toLowerCase() === "dining" ? "Food Menu" : "Catalogue",
            id: "catalogue",
          },
        ]
      : []),
    ...(serviceAmenities.length > 0 ? [{ label: "Amenities", id: "amenities" }] : []),
    { label: "Reviews", id: "reviews" },
    { label: "Policies", id: "policies" },
  ];

  return (
    <section className="overflow-hidden pt-3">
      {/* NavBar */}
      <nav className="sticky top-0 z-20 w-full bg-white shadow-md">
        <div className="container mx-auto">
          <Navbar />
        </div>
      </nav>

      <div className="container mx-auto px-4 pt-3 md:px-1 lg:px-1">
        {/* Header text */}
        <div>
          <div className="flex justify-between gap-10 pt-9 md:gap-0">
            <h1 className="text-2xl font-bold text-dark md:text-3xl">{serviceName}</h1>
            <div className="flex gap-6">
              <button aria-label="Save service">
                <Icon
                  icon="solar:heart-angle-broken"
                  width="27"
                  height="27"
                  className="text-dark"
                />
              </button>
              <button
                aria-label="Share service"
                onClick={async () => {
                  if (navigator.share) {
                    navigator.share({
                      title: serviceName,
                      text: serviceDescription,
                      url: window.location.href,
                    });
                  } else {
                    await navigator.clipboard.writeText(window.location.href);
                    alert("Link copied to clipboard!");
                  }
                }}
              >
                <Icon
                  icon="material-symbols-light:share-outline"
                  width="27"
                  height="27"
                  className="text-dark"
                />
              </button>
            </div>
          </div>

          <p className="font-bold text-dark">Port Harcourt</p>
        </div>

        {/* Buttons / Jump Links */}
        <div className="scrollbar-hide flex gap-8 overflow-x-auto whitespace-nowrap">
          {sections.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                document.getElementById(item.id)?.scrollIntoView({
                  behavior: "smooth",
                });
              }}
              className="pt-8 font-bold text-dark hover:text-primary hover:underline"
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Image Gallery */}
        {displayImages.length === 1 ? (
          <div
            id="overview"
            className="mt-8 h-72 w-full overflow-hidden rounded-xl border border-primary shadow-md md:h-[450px]"
          >
            <img
              src={displayImages[0]}
              alt={serviceName}
              className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
            />
          </div>
        ) : (
          <div
            id="overview"
            className="mt-8 flex gap-4 overflow-x-auto md:grid md:grid-cols-2 md:overflow-visible lg:grid-cols-3 lg:grid-rows-2"
          >
            {visibleImages.map((img, index) => {
              const isLast = index === visibleImages.length - 1;
              const hasMoreOverlay = isLast && remainingCount > 0;

              return (
                <div
                  key={index}
                  className={`group relative max-h-64 min-w-[85%] overflow-hidden rounded-xl border border-primary shadow-md md:h-full md:min-w-0 ${
                    index === 0 ? "md:row-span-2 md:max-h-[unset]" : ""
                  }`}
                >
                  <img
                    src={img}
                    alt={`${serviceName} image ${index + 1}`}
                    className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                      hasMoreOverlay ? "blur-sm" : ""
                    }`}
                  />

                  {hasMoreOverlay && (
                    <button
                      onClick={() => setShowSlider(true)}
                      className="absolute inset-0 flex items-center justify-center bg-black/60"
                    >
                      <span className="text-2xl font-bold text-white">+{remainingCount} More</span>
                    </button>
                  )}
                </div>
              );
            })}

            {/* Swiper Slider Modal */}
            {showSlider && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
                <button
                  onClick={() => setShowSlider(false)}
                  className="absolute right-8 top-7 z-50 rounded-full bg-white px-3 py-2 font-semibold text-primary"
                >
                  ✕
                </button>

                <div className="w-full max-w-3xl px-4">
                  <Swiper
                    spaceBetween={20}
                    slidesPerView={1}
                    modules={[Navigation, Pagination, Scrollbar, A11y, EffectCube]}
                    navigation
                    pagination={{ clickable: true }}
                    scrollbar={{ draggable: true }}
                    effect={"cube"}
                    cubeEffect={{
                      shadow: true,
                      slideShadows: true,
                      shadowOffset: 20,
                      shadowScale: 0.94,
                    }}
                  >
                    {displayImages.map((img, index) => (
                      <SwiperSlide key={index}>
                        <img
                          src={img}
                          alt={`Slide ${index + 1}`}
                          className="h-[70vh] w-full rounded-xl object-cover"
                        />
                      </SwiperSlide>
                    ))}
                  </Swiper>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Description & Details */}
        <div className="pt-10">
          <div className="flex flex-col items-start justify-between gap-10 lg:flex-row">
            {/* Description Column */}
            <div className="w-full max-w-2xl space-y-4">
              <h2 className="text-2xl font-bold text-dark md:text-3xl">Description</h2>

              <p className="leading-relaxed text-gray-700">{serviceDescription}</p>

              {/* Catalogue / Menu Items (Live API Data) */}
              {hasCatalogueItems && (
                <div id="catalogue" className="w-full py-8">
                  <h2 className="mb-4 text-2xl font-bold text-dark md:text-3xl">
                    {apiService.category?.toLowerCase() === "dining" ? "Food Menu" : "Available Items"}
                  </h2>
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-2">
                    {catalogueItems.map((item) => {
                      const itemImg =
                        typeof item.image === "string"
                          ? item.image
                          : item.image?.url || item.image?.secure_url || "";
                      const quantity = itemQuantities[item._id] || 0;

                      return (
                        <div
                          key={item._id}
                          className="flex flex-col justify-between rounded-xl border border-gray-200 p-3 pb-5 shadow-sm transition hover:shadow-md"
                        >
                          <div>
                            {/* Image */}
                            <div className="relative h-48 w-full overflow-hidden rounded-xl bg-gray-100">
                              {itemImg ? (
                                <img
                                  src={itemImg}
                                  alt={item.name}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-gray-400">
                                  <Icon icon="solar:gallery-wide-linear" width={40} height={40} />
                                </div>
                              )}
                            </div>

                            {/* Details */}
                            <div className="pt-4">
                              <h3 className="text-lg font-semibold text-dark">{item.name}</h3>
                              {item.description && (
                                <p className="mt-1 text-sm text-gray-500 line-clamp-2">
                                  {item.description}
                                </p>
                              )}
                              {typeof item.price === "number" && (
                                <p className="mt-2 text-base font-bold text-primary">
                                  ₦{item.price.toLocaleString()}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Cart controls */}
                          <div className="mt-4">
                            {quantity === 0 ? (
                              <button
                                onClick={() => addToCart(item._id)}
                                className="w-full rounded-xl bg-primary py-2.5 text-sm font-semibold text-white transition hover:bg-primary/90"
                              >
                                Add to Order
                              </button>
                            ) : (
                              <div className="flex items-center justify-between gap-4 rounded-xl border border-gray-300 px-4 py-2">
                                <button
                                  onClick={() => removeFromCart(item._id)}
                                  className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-200 text-lg font-bold text-dark transition hover:bg-gray-300"
                                >
                                  −
                                </button>
                                <span className="text-base font-bold text-dark">{quantity}</span>
                                <button
                                  onClick={() => addToCart(item._id)}
                                  className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-lg font-bold text-white transition hover:bg-primary/90"
                                >
                                  +
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Amenities (Live API Data) */}
              {serviceAmenities.length > 0 && (
                <div id="amenities" className="mt-10">
                  <h2 className="mb-3 text-2xl font-bold text-dark md:text-3xl">Amenities</h2>

                  <div className="grid grid-cols-2 gap-x-16 gap-y-5 sm:grid-cols-2">
                    {serviceAmenities.map((amenity: string, index: number) => (
                      <div key={`${amenity}-${index}`} className="flex items-center gap-4 py-1">
                        <Icon
                          icon={getIconByWord(amenity)}
                          width={26}
                          height={26}
                          className="text-primary"
                        />
                        <span className="text-base font-medium text-gray-700">{amenity}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Booking Card */}
            <div className="w-full lg:max-w-sm">
              <div className="flex w-full flex-col space-y-4 rounded-2xl border border-gray-200 p-6 shadow-md">
                {/* Check In - Out */}
                <div className="flex justify-between border-b pb-4">
                  {/* Check In */}
                  <div className="flex items-center gap-2">
                    <Icon
                      icon="solar:calendar-linear"
                      width={20}
                      height={20}
                      className="text-primary"
                    />
                    <div className="flex flex-col">
                      <span className="font-semibold">Check in</span>
                      <span className="text-xs text-gray-500">{checkInFormatted}</span>
                    </div>
                  </div>

                  {/* Check Out */}
                  <div className="flex items-center gap-2">
                    <Icon
                      icon="solar:calendar-linear"
                      width={20}
                      height={20}
                      className="text-primary"
                    />
                    <div className="flex flex-col">
                      <span className="font-semibold">Check out</span>
                      <span className="text-xs text-gray-500">{checkOutFormatted}</span>
                    </div>
                  </div>
                </div>

                {/* Service Category */}
                <div className="border-b pb-3">
                  <h3 className="font-semibold text-gray-700">Category</h3>
                  <p className="text-sm text-gray-600">{apiService.category || "Hotel Service"}</p>
                </div>

                {/* Details */}
                {hasCatalogueItems ? (
                  <>
                    <h3 className="font-semibold text-gray-700">Your Selection</h3>
                    {selectedItems.length > 0 ? (
                      <div className="space-y-2 border-b pb-3">
                        {selectedItems.map((item) => {
                          const quantity = itemQuantities[item._id] || 0;
                          return (
                            <div key={item._id} className="flex justify-between text-sm">
                              <div>
                                <p className="font-bold text-gray-700">{item.name}</p>
                                <p className="text-xs text-gray-500">
                                  <span className="font-semibold text-primary">
                                    ₦{(item.price || 0).toLocaleString()}
                                  </span>{" "}
                                  × {quantity}
                                </p>
                              </div>
                              <span className="font-semibold text-gray-700">
                                ₦{((item.price || 0) * quantity).toLocaleString()}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-sm italic text-gray-500">
                        Select items from the menu above to build your order.
                      </p>
                    )}

                    <div className="flex justify-between text-lg font-semibold">
                      <span>Total Price:</span>
                      <span className="text-primary">₦{totalCartAmount.toLocaleString()}</span>
                    </div>
                  </>
                ) : (
                  <div className="flex justify-between text-lg font-semibold">
                    <span>Rate:</span>
                    <span className="text-primary">{formattedPrice}</span>
                  </div>
                )}

                {/* Modal Button */}
                <button
                  onClick={() => setModalClosed(!modalClosed)}
                  className="mt-2 w-full rounded-2xl bg-primary px-5 py-3 font-semibold text-white transition hover:bg-primary/90"
                >
                  Reserve
                </button>
              </div>
            </div>

            {/* Booking Modal */}
            <Modal
              closeModal={() => setModalClosed(!modalClosed)}
              isModalClosed={modalClosed}
              parentClassName="!py-6 md:!py-10 !items-start flex items-center justify-center"
              className="!w-11/12 md:!w-fit"
            >
              <div className="w-full rounded-2xl bg-white p-4 shadow-xl md:min-w-[28rem] md:p-7">
                {/* Close button */}
                <button
                  onClick={() => setModalClosed(!modalClosed)}
                  className="ml-auto flex items-center justify-end text-gray-500 hover:text-dark"
                  aria-label="Close modal"
                >
                  <Icon className="text-2xl" icon="iconoir:cancel" />
                </button>

                <div className="mt-3 flex flex-col">
                  {/* Header */}
                  <div className="space-y-1">
                    <h2 className="text-lg font-bold text-dark md:text-2xl">Book {serviceName}</h2>
                    <p className="text-sm font-medium text-gray-600 md:text-base">
                      Enjoy your experience in comfort. Reserve your space now.
                    </p>
                    <h3 className="text-xl font-semibold text-primary">
                      {hasCatalogueItems && totalCartAmount > 0
                        ? `₦${totalCartAmount.toLocaleString()}`
                        : formattedPrice}
                    </h3>
                  </div>

                  {/* Form */}
                  <form className="mt-6 w-full">
                    <div className="grid grid-cols-1 gap-5">
                      {/* Full Name */}
                      <div className="flex flex-col gap-1 text-left">
                        <label className="text-sm font-semibold text-dark/70">Full Name</label>
                        <Input
                          type="text"
                          name="fullName"
                          state={fullName}
                          setState={setFullName}
                          icon={
                            <Icon icon="mingcute:user-2-line" className="text-grey" fontSize={22} />
                          }
                          placeholder="e.g John Doe"
                        />
                      </div>

                      {/* Email */}
                      <div className="flex flex-col gap-1 text-left">
                        <label className="text-sm font-semibold text-dark/70">Email Address</label>
                        <Input
                          type="text"
                          name="email"
                          state={email}
                          setState={setEmail}
                          icon={
                            <Icon
                              icon="majesticons:mail-line"
                              className="text-grey"
                              fontSize={22}
                            />
                          }
                          placeholder="Enter your email address"
                        />
                      </div>

                      {/* Phone */}
                      <div className="flex flex-col gap-1 text-left">
                        <label className="text-sm font-semibold text-dark/70">Phone Number</label>
                        <PhoneInput
                          country="ng"
                          placeholder="Phone Number"
                          value={phone.value}
                          onChange={(val) => setPhone({ value: val })}
                          inputClass="!w-full !bg-transparent !h-[2.75rem] border-2 rounded-md"
                          buttonClass="!bg-transparent !shadow-none !rounded-l-md"
                          containerClass="!w-full !rounded-md border border-neutral-300"
                        />
                      </div>

                      {/* Date of Birth */}
                      <div className="flex flex-col gap-1 text-left">
                        <label className="text-sm font-semibold text-dark/70">Date of Birth</label>
                        <Input
                          type="date"
                          name="dob"
                          max={today}
                          state={dob}
                          setState={setDob}
                          icon={<Icon icon="bi:calendar2-date" className="text-2xl text-grey" />}
                          placeholder="Date Of Birth"
                        />
                      </div>

                      {/* Guest */}
                      <div className="flex flex-col gap-1 text-left">
                        <label className="text-sm font-semibold text-dark/70">Guests</label>
                        <Input
                          type="text"
                          name="guest"
                          state={guest}
                          setState={setGuest}
                          icon={
                            <Icon icon="mingcute:user-2-line" className="text-grey" fontSize={22} />
                          }
                          placeholder="Number of Guest"
                        />
                      </div>

                      {/* Special Request */}
                      <div className="flex flex-col gap-1 text-left">
                        <label className="font-semibold text-dark/70">Special Request</label>
                        <Input
                          name="specialRequest"
                          type="text-area"
                          state={specialRequest}
                          setState={setSpecialRequest}
                          placeholder="Any special requirement..."
                        />
                      </div>
                    </div>
                  </form>

                  {/* Action Button */}
                  <div className="mt-6 w-full">
                    <Link to={`/payment/${slug}/?type=services&id=4354`}>
                      <button className="w-full rounded-xl bg-primary px-6 py-4 text-sm font-semibold text-white transition hover:bg-primary/90 md:text-base">
                        Proceed to Booking
                      </button>
                    </Link>
                  </div>
                </div>
              </div>
            </Modal>
          </div>
        </div>

        {/* Reviews Section */}
        <section id="reviews">
          <ReviewAndTestimony />
        </section>

        {/* Policies Section */}
        <section id="policies">
          <Policies />
        </section>

        <Footer />
      </div>
    </section>
  );
}

const ratingSummary = [
  { stars: 5, percent: 85 },
  { stars: 4, percent: 70 },
  { stars: 3, percent: 35 },
  { stars: 2, percent: 20 },
  { stars: 1, percent: 0 },
];

const reviews = [
  {
    id: 1,
    name: "July Kully",
    date: "12 May 2025",
    guest:
      "Great location and clean environment. The host was very responsive and helped us with everything we needed during our stay.",
    rating: 4.5,
  },
  {
    id: 2,
    name: "Samuel Bright",
    date: "03 April 2025",
    guest:
      "Great location and clean environment. The host was very responsive and helped us with everything we needed during our stay.",
    rating: 4.5,
  },
  {
    id: 3,
    name: "Amara Johnson",
    date: "27 February 2025",
    guest:
      "The room was cozy with beautiful decor. Wi-Fi was fast and the bed was very comfortable. Would definitely visit again!",
    rating: 4.9,
  },
];

export function ReviewAndTestimony() {
  return (
    <div className="pt-10">
      <h2 className="mb-4 text-2xl font-bold text-dark md:text-3xl">Reviews</h2>
      <div className="mb-8 flex flex-row items-center gap-2 text-right">
        <span className="flex items-center rounded-b-lg rounded-r-lg bg-blue-100 p-2 font-semibold leading-tight text-info">
          4.9
        </span>
        <span className="text-sm font-semibold text-info">Excellent</span>
        <span className="text-sm text-grey">100 reviews</span>
      </div>

      <h3 className="mb-4 text-xl font-bold text-dark">Overall Rating</h3>
      <div className="w-full max-w-md space-y-3">
        {ratingSummary.map((item) => (
          <div key={item.stars} className="flex items-center gap-3">
            <div className="w-6 text-center text-sm font-semibold text-gray-700">{item.stars}</div>
            <div className="relative h-2 flex-1 rounded-full bg-gray-200">
              <div className="h-2 rounded-full bg-primary" style={{ width: `${item.percent}%` }} />
            </div>
            <span className="w-10 text-right text-sm text-gray-500">{item.percent}%</span>
          </div>
        ))}
      </div>

      <div className="mt-8 grid w-full gap-6 md:grid-cols-2 lg:grid-cols-3">
        {reviews.map((review) => (
          <div key={review.id} className="rounded-xl border bg-white p-4 shadow-md sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full border bg-gray-200"></div>
                <div className="flex flex-col text-sm sm:text-base">
                  <span className="font-semibold">{review.name}</span>
                  <span className="text-sm text-gray-500">{review.date}</span>
                </div>
              </div>

              <span className="flex items-center rounded-b-lg rounded-r-lg bg-blue-100 p-2 font-semibold leading-tight text-info">
                {review.rating}
              </span>
            </div>

            <p className="mt-3 text-sm text-gray-700">{review.guest}</p>

            <div className="mt-6 flex justify-end">
              <button className="rounded-xl border border-primary px-4 py-2 text-sm font-semibold text-primary transition hover:bg-primary hover:text-white">
                Show More
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6">
        <button className="rounded-xl border border-primary px-6 py-3 text-base font-semibold text-primary transition hover:bg-primary hover:text-white">
          Show All Reviews
        </button>
      </div>
    </div>
  );
}
