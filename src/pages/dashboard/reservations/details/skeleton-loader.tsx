const SkeletonLoader = () => {
  return (
    <div
      className="min-h-screen w-full animate-pulse space-y-4 lg:pl-5"
      aria-label="Loading booking details"
    >
      {/* Header row: Back to trips + Booking ID badge */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="h-5 w-28 rounded-md bg-neutral-200" />
        <div className="h-7 w-52 rounded-full bg-neutral-200" />
      </div>

      {/* Booking Summary Card */}
      <div className="rounded-2xl border border-neutral-200/80 bg-light p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-0">
          {/* Left: Thumbnail + Room title + pill */}
          <div className="flex min-w-0 flex-1 items-center gap-4 lg:pr-6">
            <div className="size-20 flex-shrink-0 rounded-xl bg-neutral-200" />
            <div className="min-w-0 flex-1 space-y-2.5">
              <div className="h-6 w-52 max-w-full rounded-md bg-neutral-200" />
              <div className="h-6 w-48 max-w-full rounded-full bg-neutral-100" />
            </div>
          </div>

          {/* Center: Check-in / Check-out */}
          <div className="flex items-center justify-between gap-4 border-t border-neutral-200/70 pt-4 sm:justify-start sm:gap-8 lg:border-l lg:border-t-0 lg:px-8 lg:py-1">
            <div className="space-y-2">
              <div className="h-3.5 w-14 rounded bg-neutral-200" />
              <div className="h-5 w-24 rounded bg-neutral-200" />
              <div className="h-3.5 w-16 rounded bg-neutral-100" />
            </div>

            <div className="h-4 w-4 flex-shrink-0 rounded bg-neutral-200" />

            <div className="space-y-2">
              <div className="h-3.5 w-16 rounded bg-neutral-200" />
              <div className="h-5 w-24 rounded bg-neutral-200" />
              <div className="h-3.5 w-16 rounded bg-neutral-100" />
            </div>
          </div>

          {/* Right: Status badge + Rooms / Nights */}
          <div className="flex flex-row items-center justify-between gap-4 border-t border-neutral-200/70 pt-4 lg:min-w-[148px] lg:flex-col lg:justify-center lg:gap-2.5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            <div className="h-5 w-16 rounded-full bg-neutral-200" />
            <div className="flex items-end gap-3">
              <div className="flex flex-col items-center gap-1.5">
                <div className="h-3 w-10 rounded bg-neutral-100" />
                <div className="h-6 w-6 rounded bg-neutral-200" />
              </div>
              <div className="h-5 w-2 rounded bg-neutral-100" />
              <div className="flex flex-col items-center gap-1.5">
                <div className="h-3 w-10 rounded bg-neutral-100" />
                <div className="h-6 w-6 rounded bg-neutral-200" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Two-Column Information Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Left Card: About this property + Map */}
        <div className="rounded-2xl border border-neutral-200/80 bg-light p-5 shadow-sm sm:p-6">
          <div className="flex h-full flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="h-5 w-40 rounded-md bg-neutral-200" />
                <div className="h-4 w-24 rounded bg-neutral-200" />
                <div className="h-4 w-full rounded bg-neutral-100" />
                <div className="h-4 w-4/5 rounded bg-neutral-100" />
              </div>
              <div className="flex items-start gap-2.5 pt-2">
                <div className="size-4 flex-shrink-0 rounded-full bg-neutral-200" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3.5 w-16 rounded bg-neutral-200" />
                  <div className="h-3.5 w-44 max-w-full rounded bg-neutral-100" />
                </div>
              </div>
            </div>

            <div className="h-48 w-full flex-shrink-0 rounded-xl bg-neutral-200 sm:h-44 sm:w-48 xl:w-56" />
          </div>
        </div>

        {/* Right Card: Price Breakdown */}
        <div className="flex flex-col justify-between rounded-2xl border border-neutral-200/80 bg-light p-5 shadow-sm sm:p-6">
          <div>
            <div className="h-5 w-36 rounded-md bg-neutral-200" />
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between gap-4">
                <div className="h-4 w-16 rounded bg-neutral-100" />
                <div className="h-4 w-24 rounded bg-neutral-200" />
              </div>
              <div className="flex items-center justify-between gap-4">
                <div className="h-4 w-48 max-w-[65%] rounded bg-neutral-100" />
                <div className="h-4 w-16 rounded bg-neutral-200" />
              </div>
              <div className="flex items-center justify-between gap-4">
                <div className="h-4 w-20 rounded bg-neutral-100" />
                <div className="h-4 w-24 rounded bg-neutral-200" />
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between gap-4 border-t border-neutral-200/80 pt-4">
            <div className="h-5 w-24 rounded bg-neutral-200" />
            <div className="h-6 w-28 rounded bg-neutral-200" />
          </div>
        </div>
      </div>

      {/* Full-Width Card: Guest & Booking Information + Actions */}
      <div className="rounded-2xl border border-neutral-200/80 bg-light p-5 shadow-sm sm:p-6">
        <div className="h-5 w-52 rounded-md bg-neutral-200" />
        <div className="mt-4 space-y-2.5">
          <div className="h-4 w-72 max-w-full rounded bg-neutral-100" />
          <div className="h-4 w-64 max-w-full rounded bg-neutral-100" />
        </div>

        <div className="mt-6 flex flex-col gap-3 border-t border-neutral-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="h-9 w-32 rounded-lg bg-neutral-200" />
          <div className="h-10 w-40 rounded-lg bg-neutral-200" />
        </div>
      </div>
    </div>
  );
};

export default SkeletonLoader;
