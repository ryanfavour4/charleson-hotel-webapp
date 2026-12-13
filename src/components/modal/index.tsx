import { useEffect } from "react";
import ReactDOM from "react-dom";

type props = {
  children: React.ReactNode;
  onClick?: (event: React.MouseEvent) => void;
  isModalClosed: boolean;
  closeModal: () => void;
  className?: string;
  parentClassName?: string;
};

const Modal = ({ children, isModalClosed, closeModal, className, parentClassName }: props) => {
  useEffect(() => {
    if (isModalClosed) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeModal();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isModalClosed, closeModal]);

  return ReactDOM.createPortal(
    <>
      <div
        onClick={closeModal}
        className={` ${parentClassName} fixed top-0 z-50 h-screen w-full overflow-y-scroll bg-dark/50 backdrop-blur-sm transition-all delay-75 ${
          isModalClosed && "invisible opacity-0"
        }`}
      >
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.stopPropagation()}
          className={`mx-auto ${className}`}
        >
          {children}
        </div>
      </div>
    </>,
    document.getElementById("portal") as HTMLElement,
  );
};

export default Modal;
