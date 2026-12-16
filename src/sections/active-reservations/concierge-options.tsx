import { Icon } from "@iconify/react";
import hotelLogo from "/svg/logo.svg";
import Modal from "@/components/modal";
import { useNavigate, useParams } from "react-router";
import { useListMyConversations } from "@/api/hooks/useChat";

type ConciergeOptionsProps = {
  onClose: () => void;
};

const ConciergeOptions = ({ onClose }: ConciergeOptionsProps) => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { data } = useListMyConversations();

  const bookingConv = data?.conversations?.find((c) => {
    const convBookingId = typeof c.bookingId === "string" ? c.bookingId : c.bookingId?._id;
    return convBookingId === id;
  });

  const unreadCount = bookingConv?.unreadCount ?? 0;

  return (
    <Modal
      isModalClosed={false}
      closeModal={onClose}
      parentClassName="!py-6 md:!py-10 !items-center justify-center"
      className="!h-auto !w-11/12 md:!w-[28rem] lg:!w-[24rem]"
    >
      <div className="relative rounded-3xl bg-white pb-5 shadow-2xl">
        <div className="px-2">
          <div className="flex items-center justify-between border-b-[1.5px] border-b-neutral-200 px-3 pb-3 pt-4">
            <h2 className="text-lg font-semibold text-[#454C58]">Hotel Concierge</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="rounded-full p-1 text-grey hover:bg-neutral-100"
            >
              <Icon icon="lucide:x" className="size-5" />
            </button>
          </div>
          <div className="mt-3 flex flex-col gap-3 px-1">
            <button
              type="button"
              onClick={() => {
                onClose();
                navigate("my-stay");
              }}
              className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-neutral-100 p-3 text-left transition hover:bg-grey/10"
            >
              <div className="flex items-center gap-3">
                <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 p-2">
                  <img src={hotelLogo} alt="Charleson Concierge" className="size-8 object-contain" />
                </div>
                <div className="flex flex-col items-start">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-semibold text-[#454C58]">
                      Charleson Concierge Desk
                    </h3>
                    {unreadCount > 0 && (
                      <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-white">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-neutral-500">
                    {bookingConv?.isClosed
                      ? "Conversation closed (view history)"
                      : "24/7 shared hotel staff desk for your stay"}
                  </p>
                </div>
              </div>
              <Icon icon={"ic:round-chevron-right"} className="mr-1 size-6 text-grey" />
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default ConciergeOptions;
