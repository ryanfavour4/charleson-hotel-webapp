import { useState } from "react";
import { Icon } from "@iconify/react";
import ReportLostItem from "./report-lost-item";
import ClaimItemModal from "./claim-item-modal";
import { useGetGuestLostFound, useGetMyLostFoundClaims } from "@/api/hooks/useLostFound";
import {
  GuestLostFoundItem,
  LostFoundClaimStatus,
  LostFoundStatus,
} from "@/api/services/lost-found.service";
import { formatDate } from "@/utils/format-date";

type ActiveTab = "found" | "reports" | "claims";

const ITEM_STATUS_BADGE: Record<LostFoundStatus, { label: string; cls: string }> = {
  lost: { label: "Lost Report", cls: "bg-amber-50 text-amber-700 border-amber-200" },
  found: { label: "Found (Unclaimed)", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  claimed: { label: "Claim Under Review", cls: "bg-blue-50 text-blue-700 border-blue-200" },
  approved: { label: "Claim Approved", cls: "bg-purple-50 text-purple-700 border-purple-200" },
  closed: { label: "Closed", cls: "bg-neutral-100 text-neutral-600 border-neutral-200" },
};

const CLAIM_STATUS_BADGE: Record<LostFoundClaimStatus, { label: string; cls: string }> = {
  pending: { label: "Pending Review", cls: "bg-amber-50 text-amber-700 border-amber-200" },
  approved: { label: "Approved", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  rejected: { label: "Rejected", cls: "bg-rose-50 text-rose-700 border-rose-200" },
};

export default function LostAndFoundPage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("found");
  const [reportModal, setReportModal] = useState(false);
  const [claimTarget, setClaimTarget] = useState<GuestLostFoundItem | null>(null);
  const [inspectedReport, setInspectedReport] = useState<GuestLostFoundItem | null>(null);

  const {
    data: lostFoundData,
    isLoading: isItemsLoading,
    isError: isItemsError,
    refetch: refetchItems,
  } = useGetGuestLostFound();

  const {
    data: claimsData,
    isLoading: isClaimsLoading,
    isError: isClaimsError,
    refetch: refetchClaims,
  } = useGetMyLostFoundClaims();

  const foundItems = lostFoundData?.foundItems || [];
  const myReports = lostFoundData?.myReports || [];
  const myClaims = claimsData?.claims || [];

  return (
    <div className="flex min-h-screen w-full flex-col gap-6 rounded-2xl bg-light px-6 py-6 lg:ml-4">
      <ReportLostItem reportModal={reportModal} onCancel={() => setReportModal(false)} />
      <ClaimItemModal item={claimTarget} onClose={() => setClaimTarget(null)} />

      {/* Report Detail Modal */}
      {inspectedReport && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 backdrop-blur-sm">
          <div className="mt-10 max-h-[90vh] w-[90%] max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-dark">{inspectedReport.title}</h3>
                <p className="text-xs text-grey">
                  Reported {formatDate(inspectedReport.dateReported).commaDateFormat}
                </p>
              </div>
              <span
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                  ITEM_STATUS_BADGE[inspectedReport.status]?.cls || ""
                }`}
              >
                {ITEM_STATUS_BADGE[inspectedReport.status]?.label || inspectedReport.status}
              </span>
            </div>

            <div className="mt-4 space-y-3 text-sm text-dark">
              {inspectedReport.image?.url && (
                <img
                  src={inspectedReport.image.url}
                  alt={inspectedReport.title}
                  className="max-h-60 w-full rounded-lg object-cover"
                />
              )}
              <p className="text-neutral-600">{inspectedReport.description}</p>
              <div className="flex items-center gap-2 text-xs font-medium text-neutral-500">
                <Icon icon="material-symbols:location-on-outline-rounded" className="text-base" />
                <span>{inspectedReport.location || "Location not specified"}</span>
              </div>
              {inspectedReport.closureReason && (
                <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-3 text-xs text-neutral-700">
                  <span className="font-semibold">Case Update:</span>{" "}
                  {inspectedReport.closureReason}
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setInspectedReport(null)}
                className="btn border border-black/20 px-5"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-4 border-b border-gray-200 pb-4 md:flex-row md:items-center">
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl font-bold text-dark">Lost &amp; Found</h2>
          <p className="text-sm font-medium text-grey">
            Report missing belongings or claim items recovered on hotel premises.
          </p>
        </div>

        <button
          type="button"
          className="btn-primary flex w-auto items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium"
          onClick={() => setReportModal(true)}
        >
          <Icon icon="lucide:plus" />
          <span>Report Lost Item</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-gray-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab("found")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
            activeTab === "found"
              ? "bg-primary text-white"
              : "bg-neutral-100 text-dark/70 hover:bg-neutral-200"
          }`}
        >
          Found Items ({foundItems.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("reports")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
            activeTab === "reports"
              ? "bg-primary text-white"
              : "bg-neutral-100 text-dark/70 hover:bg-neutral-200"
          }`}
        >
          My Reports ({myReports.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("claims")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
            activeTab === "claims"
              ? "bg-primary text-white"
              : "bg-neutral-100 text-dark/70 hover:bg-neutral-200"
          }`}
        >
          My Claims ({myClaims.length})
        </button>
      </div>

      {/* Found Items Tab */}
      {activeTab === "found" && (
        <>
          {isItemsLoading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="animate-pulse rounded-xl border border-gray-200 p-4">
                  <div className="h-44 w-full rounded-lg bg-gray-200" />
                  <div className="mt-4 h-5 w-2/3 rounded bg-gray-200" />
                  <div className="mt-2 h-4 w-full rounded bg-gray-200" />
                  <div className="mt-4 h-9 w-full rounded bg-gray-200" />
                </div>
              ))}
            </div>
          ) : isItemsError ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50/50 p-10 text-center">
              <Icon icon="lucide:alert-circle" className="mb-2 text-3xl text-red-500" />
              <p className="font-semibold text-dark">Unable to load found items</p>
              <button
                type="button"
                onClick={() => refetchItems()}
                className="btn-primary mt-4 rounded-lg px-5 py-2 text-sm"
              >
                Try Again
              </button>
            </div>
          ) : foundItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 p-12 text-center">
              <Icon icon="hugeicons:package-search" className="mb-3 text-4xl text-grey" />
              <p className="text-base font-semibold text-dark">No found items currently listed</p>
              <p className="mt-1 text-sm text-grey">
                If you misplaced something during your stay, submit a Lost Item report so our team
                can help locate it.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {foundItems.map((item) => {
                const statusInfo = ITEM_STATUS_BADGE[item.status];
                const myClaim = item.myClaim;
                const hasPendingClaim = myClaim?.status === "pending";

                return (
                  <div
                    key={item._id}
                    className="flex flex-col justify-between rounded-xl border border-neutral-200 bg-white p-4 shadow-sm"
                  >
                    <div>
                      <div className="relative h-48 w-full overflow-hidden rounded-lg bg-neutral-100">
                        {item.image?.url ? (
                          <img
                            src={item.image.url}
                            alt={item.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-neutral-400">
                            <Icon icon="hugeicons:package-search" className="text-4xl" />
                          </div>
                        )}
                      </div>

                      <div className="mt-3 flex items-start justify-between gap-2">
                        <h3 className="text-lg font-bold text-dark">{item.title}</h3>
                        <span
                          className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                            statusInfo?.cls || ""
                          }`}
                        >
                          {statusInfo?.label || item.status}
                        </span>
                      </div>

                      <p className="mt-2 line-clamp-3 text-sm text-neutral-600">
                        {item.description}
                      </p>

                      <div className="mt-3 flex flex-col gap-1.5 text-xs font-medium text-neutral-500">
                        <div className="flex items-center gap-1.5">
                          <Icon icon="material-symbols:location-on-outline-rounded" className="text-base" />
                          <span>{item.location || "Hotel Premises"}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Icon icon="lucide:calendar" className="text-sm" />
                          <span>Found {formatDate(item.dateReported).commaDateFormat}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 border-t border-gray-100 pt-3">
                      {hasPendingClaim ? (
                        <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-center text-xs font-semibold text-amber-800">
                          Your claim is pending review
                        </div>
                      ) : (
                        <>
                          {myClaim?.status === "rejected" && (
                            <p className="mb-2 text-xs text-rose-600">
                              Previous claim rejected
                              {myClaim.decisionNote ? `: ${myClaim.decisionNote}` : ""}
                            </p>
                          )}
                          <button
                            type="button"
                            onClick={() => setClaimTarget(item)}
                            className="btn-primary w-full rounded-lg py-2 text-sm font-medium"
                          >
                            This Is My Item
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* My Reports Tab */}
      {activeTab === "reports" && (
        <>
          {isItemsLoading ? (
            <div className="space-y-3">
              {[1, 2].map((n) => (
                <div key={n} className="h-24 animate-pulse rounded-xl bg-gray-100" />
              ))}
            </div>
          ) : myReports.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 p-12 text-center">
              <Icon icon="lucide:file-search" className="mb-3 text-4xl text-grey" />
              <p className="text-base font-semibold text-dark">No lost item reports yet</p>
              <p className="mt-1 text-sm text-grey">
                Use the Report Lost Item button above if you lost an item during your stay.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {myReports.map((report) => {
                const statusInfo = ITEM_STATUS_BADGE[report.status];
                return (
                  <div
                    key={report._id}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-neutral-200 bg-white p-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-4">
                      {report.image?.url ? (
                        <img
                          src={report.image.url}
                          alt={report.title}
                          className="h-16 w-16 shrink-0 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-400">
                          <Icon icon="hugeicons:package-search" className="text-2xl" />
                        </div>
                      )}
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold text-dark">{report.title}</h3>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                              statusInfo?.cls || ""
                            }`}
                          >
                            {statusInfo?.label || report.status}
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-sm text-neutral-600">
                          {report.description}
                        </p>
                        <p className="mt-1 text-xs text-neutral-500">
                          {report.location || "Hotel Premises"} • Reported{" "}
                          {formatDate(report.dateReported).commaDateFormat}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setInspectedReport(report)}
                      className="shrink-0 rounded-lg border border-gray-200 px-4 py-2 text-xs font-semibold text-dark hover:bg-gray-50"
                    >
                      View Details
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* My Claims Tab */}
      {activeTab === "claims" && (
        <>
          {isClaimsLoading ? (
            <div className="space-y-3">
              {[1, 2].map((n) => (
                <div key={n} className="h-24 animate-pulse rounded-xl bg-gray-100" />
              ))}
            </div>
          ) : isClaimsError ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50/50 p-10 text-center">
              <p className="font-semibold text-dark">Unable to load your claims</p>
              <button
                type="button"
                onClick={() => refetchClaims()}
                className="btn-primary mt-3 rounded-lg px-4 py-2 text-sm"
              >
                Retry
              </button>
            </div>
          ) : myClaims.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 p-12 text-center">
              <Icon icon="lucide:clipboard-check" className="mb-3 text-4xl text-grey" />
              <p className="text-base font-semibold text-dark">No ownership claims submitted</p>
              <p className="mt-1 text-sm text-grey">
                Browse Found Items to submit an ownership claim if you recognise a belonging.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {myClaims.map((claim) => {
                const badge = CLAIM_STATUS_BADGE[claim.status];
                return (
                  <div
                    key={claim._id}
                    className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-dark">
                          {claim.item?.title || "Found Item"}
                        </h3>
                        <p className="text-xs text-grey">
                          Claimed {formatDate(claim.createdAt).commaDateFormat}
                          {claim.item?.location ? ` • ${claim.item.location}` : ""}
                        </p>
                      </div>
                      <span
                        className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${
                          badge?.cls || ""
                        }`}
                      >
                        {badge?.label || claim.status}
                      </span>
                    </div>

                    <p className="mt-2 text-sm text-neutral-700">{claim.explanation}</p>

                    {claim.decisionNote && (
                      <div className="mt-3 rounded-lg border border-neutral-200 bg-neutral-50 p-3 text-xs text-neutral-700">
                        <span className="font-semibold">Hotel Decision Note:</span>{" "}
                        {claim.decisionNote}
                      </div>
                    )}

                    {claim.item?.status === "closed" && claim.item.closureReason && (
                      <p className="mt-2 text-xs text-neutral-500">
                        Case Closed: {claim.item.closureReason}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
