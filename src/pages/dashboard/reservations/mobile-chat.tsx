import PortalRoot from "@/layout/portal-root";
import Messenger from "@/sections/active-reservations/messenger";
import { Icon } from "@iconify/react";
import { Link, useParams } from "react-router";

const ChatPage = () => {
  const { id } = useParams();

  return (
    <PortalRoot>
      <main className="fixed inset-0 z-20 flex h-dvh flex-col bg-light">
        <div className="flex items-center border-b border-neutral-200 px-3 py-3">
          <Link
            to={
              id
                ? `/dashboard/reservations/details/${id}/my-stay`
                : "/dashboard/reservations"
            }
            className="flex items-center text-sm font-medium text-primary hover:underline"
          >
            <Icon icon="material-symbols-light:chevron-left-rounded" className="size-7" />
            <span>Back to My Stay</span>
          </Link>
        </div>
        <div className="min-h-0 flex-1">
          <Messenger bookingId={id} className="!rounded-none !shadow-none" />
        </div>
      </main>
    </PortalRoot>
  );
};

export default ChatPage;
