import { PaymentStatusEnums } from "@/api/hooks/types";
import { useGetMyPayments, useGetMyPaymentsSummary } from "@/api/hooks/usePayment";
import Input from "@/components/input";
import { IInputState } from "@/components/input/useInput";
import Select from "@/components/select";
import { ISelectState } from "@/components/select/useSelect";
import { formatDate } from "@/utils/format-date";
import { Icon } from "@iconify/react";
import { useState } from "react";

const statusConfig: Record<PaymentStatusEnums, { bg: string; text: string; dot: string }> = {
  successful: {
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    dot: "bg-emerald-500",
  },
  refunded: {
    bg: "bg-orange-50",
    text: "text-orange-600",
    dot: "bg-orange-400",
  },
  pending: {
    bg: "bg-primary/10",
    text: "text-primary",
    dot: "bg-primary",
  },
  failed: { bg: "bg-red-50", text: "text-red-600", dot: "bg-red-500" },
  cancelled: { bg: "bg-neutral-100", text: "text-accent", dot: "bg-grey" },
};

const statusOptions = ["All Status", "Paid", "Refunded", "Pending", "Failed"].map((s) => ({
  label: s,
  value: s,
}));

const TransactionIcon = ({
  status,
  isRefund,
}: {
  status: PaymentStatusEnums;
  isRefund?: boolean;
}) => {
  if (isRefund) {
    return (
      <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-orange-50 text-orange-500">
        <Icon icon="lucide:undo-2" className="h-4 w-4" />
      </div>
    );
  }
  if (status === "pending") {
    return (
      <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Icon icon="lucide:clock" className="h-4 w-4" />
      </div>
    );
  }
  if (status === "failed") {
    return (
      <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-red-50 text-red-500">
        <Icon icon="lucide:x" className="h-4 w-4" />
      </div>
    );
  }
  return (
    <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
      <Icon icon="mynaui:credit-card" className="h-4 w-4" />
    </div>
  );
};

const formatNaira = (amount: number) => `₦${amount.toLocaleString("en-NG")}`;

export default function PaymentHistory() {
  const [page, setPage] = useState<number>(1);
  const { data } = useGetMyPayments(page);
  const {
    data: summary,
    isLoading: isSummaryLoading,
    isError: isSummaryError,
  } = useGetMyPaymentsSummary();
  const [search, setSearch] = useState<IInputState>({ value: "" });
  const [statusFilter, setStatusFilter] = useState<ISelectState>({ value: "All Status" });

  const payments = data?.data || [];

  const summaryUnavailable = isSummaryError || !summary;

  const statCards = [
    {
      label: "Total Spent",
      value: isSummaryLoading
        ? "..."
        : summaryUnavailable
          ? "—"
          : formatNaira(summary.totalSpent),
      sub: isSummaryLoading
        ? "Loading..."
        : summaryUnavailable
          ? "Unable to load total"
          : "All time",
      iconBg: "bg-emerald-50 text-emerald-600",
      icon: "lucide:circle-dollar-sign",
    },
    {
      label: "Successful Payments",
      value: isSummaryLoading
        ? "..."
        : summaryUnavailable
          ? "—"
          : `${summary.successfulCount}`,
      sub: isSummaryLoading
        ? "Loading..."
        : summaryUnavailable
          ? "Unable to load total"
          : `${summary.successfulCount} completed ${summary.successfulCount === 1 ? "booking" : "bookings"}`,
      iconBg: "bg-primary/10 text-primary",
      icon: "lucide:check-circle-2",
    },
    {
      label: "Refunded",
      value: isSummaryLoading
        ? "..."
        : summaryUnavailable
          ? "—"
          : formatNaira(summary.refundedAmount),
      sub: isSummaryLoading
        ? "Loading..."
        : summaryUnavailable
          ? "Unable to load total"
          : `From ${summary.refundedCount} ${summary.refundedCount === 1 ? "booking" : "bookings"}`,
      iconBg: "bg-orange-50 text-orange-500",
      icon: "lucide:undo-2",
    },
    {
      label: "Pending",
      value: isSummaryLoading
        ? "..."
        : summaryUnavailable
          ? "—"
          : formatNaira(summary.pendingAmount),
      sub: isSummaryLoading
        ? "Loading..."
        : summaryUnavailable
          ? "Unable to load total"
          : `${summary.pendingCount} ${summary.pendingCount === 1 ? "transaction" : "transactions"}`,
      iconBg: "bg-neutral-100 text-accent",
      icon: "lucide:clock",
    },
  ];

  const searchTerm = search.value.trim().toLowerCase();
  const activeStatus = statusFilter.value || "All Status";

  const filteredData = payments.filter((txn) => {
    const matchesSearch =
      !searchTerm ||
      txn._id?.toLowerCase().includes(searchTerm) ||
      txn.reference?.toLowerCase().includes(searchTerm) ||
      txn?.hotelId?.name?.toLowerCase().includes(searchTerm);
    const matchesStatus =
      activeStatus === "All Status" ||
      (activeStatus === "Paid" && txn.status === "successful") ||
      txn.status.toLowerCase() === activeStatus.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-text">Payment History</h1>
          <p className="text-grey">
            View and track your booking transactions, receipts, and payment status
          </p>
        </div>
        {filteredData.length > 0 && (
          <button
            type="button"
            className="btn w-auto self-start whitespace-nowrap rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm font-medium text-text shadow-sm hover:border-primary/40 hover:bg-neutral-50 sm:self-auto"
          >
            <Icon icon="lucide:download" className="h-4 w-4" />
            Download Statement
          </button>
        )}
      </div>

      {/* Stat Cards */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {statCards.map((card, i) => (
          <div
            key={i}
            className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm sm:p-5"
          >
            <div className="mb-3 flex items-center justify-between">
              <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${card.iconBg}`}>
                <Icon icon={card.icon} className="h-5 w-5" />
              </div>
            </div>
            <p className="mb-1 text-[11px] font-medium uppercase tracking-wide text-grey sm:text-xs">
              {card.label}
            </p>
            <p className="text-lg font-bold leading-tight text-text sm:text-xl">{card.value}</p>
            <p className="mt-0.5 text-[11px] text-grey">{card.sub}</p>
          </div>
        ))}
      </div>

      {/* Table Card */}
      <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
        {/* Filters */}
        <div className="flex flex-col gap-3 border-b border-neutral-200 p-4 sm:flex-row sm:items-center sm:p-5">
          {/* Search */}
          <div className="flex-1">
            <Input
              type="text"
              name="paymentSearch"
              state={search}
              setState={setSearch}
              placeholder="Search by booking ID or hotel"
              className="pr-10 text-sm"
              icon={<Icon icon="iconamoon:search-thin" className="text-xl text-grey" />}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap sm:gap-3">
            {/* Date range */}
            <div className="flex h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-md border-[1.5px] border-text/20 bg-transparent px-3 text-sm text-accent transition-colors hover:border-primary/50">
              <Icon icon="lucide:calendar" className="h-4 w-4 text-grey" />
              <span className="hidden sm:inline">May 1, 2024 – May 17, 2025</span>
              <span className="sm:hidden">Date</span>
              <Icon icon="lucide:chevron-down" className="h-3.5 w-3.5 text-grey" />
            </div>

            {/* Status filter */}
            <div className="w-36">
              <Select
                name="statusFilter"
                placeholder="All Status"
                options={statusOptions}
                state={statusFilter}
                setState={setStatusFilter}
                className="!h-11 border-[1.5px] border-text/20 py-2 text-sm text-text"
              />
            </div>

            {/* Filter btn */}
            <button
              type="button"
              className="flex h-11 items-center gap-2 whitespace-nowrap rounded-md border border-primary/40 bg-primary/10 px-3 text-sm font-medium text-primary transition-colors hover:bg-primary/15 sm:px-4"
            >
              <Icon icon="lucide:filter" className="h-4 w-4" />
              <span className="hidden sm:inline">Filter</span>
            </button>
          </div>
        </div>

        {/* Content Section */}
        {filteredData.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-neutral-100 text-grey">
              <Icon icon="mynaui:credit-card" className="h-8 w-8" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-text">No payment records found</h3>
            <p className="mt-1 text-sm text-grey">
              Transactions and receipts for your reservations will appear here once bookings are
              placed.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-neutral-200">
                    {["Transaction", "Booking / Hotel", "Date", "Amount", "Status", "Action"].map(
                      (h) => (
                        <th
                          key={h}
                          className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-widest text-grey"
                        >
                          {h}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {filteredData.map((txn) => {
                    const sc = statusConfig[txn.status];
                    return (
                      <tr key={txn._id} className="group transition-colors hover:bg-neutral-50/70">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <TransactionIcon
                              status={txn.status}
                              isRefund={txn.status === "refunded"}
                            />
                            <div>
                              <p className="text-sm font-medium capitalize text-text">
                                {txn.method}
                              </p>
                              <p className="font-mono text-xs text-grey">{txn.reference}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-mono text-sm font-medium text-accent">{txn._id}</p>
                          <p className="text-xs text-grey">{txn?.hotelId?.name}</p>
                        </td>
                        <td className="px-5 py-4">
                          <p className="text-sm text-text">
                            {formatDate(txn.createdAt).commaDateFormat}
                          </p>
                          <p className="text-xs text-grey">
                            {new Date(txn.createdAt).toLocaleTimeString("en-US", {
                              hour: "numeric",
                              minute: "2-digit",
                            })}
                          </p>
                        </td>
                        <td className="px-5 py-4">
                          <p
                            className={`font-mono text-sm font-semibold ${txn.status === "refunded" ? "text-orange-500" : "text-text"}`}
                          >
                            {txn.status === "refunded" ? "- " : ""}
                            {formatNaira(txn.amount)}
                          </p>
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${sc?.bg} ${sc?.text}`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${sc?.dot}`} />
                            {txn.status}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2 opacity-0 transition-opacity group-hover:opacity-100">
                            {txn.status !== "pending" && txn.status !== "failed" ? (
                              <>
                                <button
                                  type="button"
                                  aria-label="Download receipt"
                                  className="rounded-lg p-1.5 text-accent transition-colors hover:bg-neutral-100"
                                >
                                  <Icon icon="lucide:download" className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  aria-label="View statement"
                                  className="rounded-lg p-1.5 text-accent transition-colors hover:bg-neutral-100"
                                >
                                  <Icon icon="lucide:file-text" className="h-4 w-4" />
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                aria-label="More options"
                                className="rounded-lg p-1.5 text-accent transition-colors hover:bg-neutral-100"
                              >
                                <Icon icon="lucide:more-horizontal" className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="divide-y divide-neutral-200 md:hidden">
              {filteredData.map((txn) => {
                const sc = statusConfig[txn.status];
                return (
                  <div key={txn._id} className="p-4 transition-colors hover:bg-neutral-50/70">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <TransactionIcon status={txn.status} isRefund={txn.status === "refunded"} />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium capitalize text-text">
                            {txn.method}
                          </p>
                          <p className="font-mono text-xs text-grey">{txn.reference}</p>
                          <div className="mt-1.5 flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-medium text-accent">
                              {txn._id}
                            </span>
                            <span className="text-neutral-300">·</span>
                            <span className="truncate text-xs text-grey">
                              {txn?.hotelId?.name}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex-shrink-0 text-right">
                        <p
                          className={`font-mono text-sm font-semibold ${txn.status === "refunded" ? "text-orange-500" : "text-text"}`}
                        >
                          {txn.status === "refunded" ? "- " : ""}
                          {formatNaira(txn.amount)}
                        </p>
                        <span
                          className={`mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${sc?.bg} ${sc?.text}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${sc?.dot}`} />
                          {txn.status}
                        </span>
                      </div>
                    </div>
                    <p className="ml-12 mt-2 text-xs text-grey">
                      {formatDate(txn.createdAt).commaDateFormat} ·{" "}
                      {new Date(txn.createdAt).toLocaleTimeString("en-US", {
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            <div className="flex flex-col items-center justify-between gap-3 border-t border-neutral-200 px-4 py-4 sm:flex-row sm:px-5">
              <p className="text-xs text-grey">
                Showing 1 to {filteredData.length} of{" "}
                {data?.pagination?.totalDbRecord || filteredData.length} transactions
              </p>
              {data?.pagination && data.pagination.totalPages > 1 && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Previous page"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 text-accent transition-all hover:border-primary/50 hover:bg-neutral-50 disabled:opacity-50"
                  >
                    <Icon icon="lucide:chevron-left" className="h-3.5 w-3.5" />
                  </button>
                  {Array.from({ length: data.pagination.totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPage(p)}
                      className={`flex h-8 w-8 items-center justify-center rounded-lg text-sm font-medium transition-all ${
                        page === p
                          ? "border border-primary bg-primary text-white shadow-sm"
                          : "border border-neutral-200 text-accent hover:border-primary/50 hover:bg-neutral-50"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                  <button
                    type="button"
                    aria-label="Next page"
                    onClick={() => setPage((p) => Math.min(data.pagination.totalPages, p + 1))}
                    disabled={page === data.pagination.totalPages}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 text-accent transition-all hover:border-primary/50 hover:bg-neutral-50 disabled:opacity-50"
                  >
                    <Icon icon="lucide:chevron-right" className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
