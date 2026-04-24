
import { type JSX} from "react";
import { Icon } from "@iconify/react";

type props = {
  link?: string;
  title: string;
  description: string;
  buttonText?: string;
  icon?: JSX.Element;
  variant?: "default" | "success" | "error" | "warning" | "info";
  buttonFunction?: () => void;
  closeModal: () => void;
};

export default function AlertBanner({
  title,
  description,
  icon,
  buttonFunction,
  closeModal,
  // variant,
  buttonText,
}: props) {
  // const [variantLabelStyle, setVariantLabelStyle] = useState<string>("");
  // const [variantButtonStyle, setVariantButtonStyle] = useState<string>("");

  // useEffect(() => {
  //   switch (variant) {
  //     case "default":
  //       setVariantLabelStyle("bg-primary text-white border-accent");
  //       setVariantButtonStyle("bg-white text-black/75");
  //       break;
  //     case "success":
  //       setVariantLabelStyle("bg-green-100 text-green-600 border-green-300");
  //       setVariantButtonStyle("bg-green-600 text-white");
  //       break;
  //     case "error":
  //       setVariantLabelStyle("bg-[#FFD3E266] text-red-950 border-red-950");
  //       setVariantButtonStyle("bg-red-950 text-white");
  //       break;
  //     case "warning":
  //       setVariantLabelStyle("bg-yellow-100 text-yellow-600 border-yellow-300");
  //       setVariantButtonStyle("bg-yellow-600 text-white");
  //       break;
  //     case "info":
  //       setVariantLabelStyle("bg-blue-100 text-blue-600 border-blue-300");
  //       setVariantButtonStyle("bg-blue-600 text-white");
  //       break;
  //     default:
  //       setVariantLabelStyle("bg-primary text-white border-accent");
  //       setVariantButtonStyle("bg-white text-black/75");
  //   }
  // }, [variant]);

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
        <div className="relative flex w-full max-w-sm mx-4 lg:mx-auto flex-col items-center gap-6 rounded-2xl bg-white p-6 shadow-lg">
          <Icon icon={"ic:sharp-close"} fontSize={20} className="absolute right-5 cursor-pointer" onClick={closeModal} />
          <div className="flex items-center justify-center">{icon}</div>
          <h2 className="text-xl font-bold">{title}</h2>
          <p className="text-center text-gray-600">{description}</p>
          <button className="btn btn-primary" onClick={buttonFunction}>
            {" "}
            {buttonText}
          </button>
        </div>
      </div>
    </>
  );
}
