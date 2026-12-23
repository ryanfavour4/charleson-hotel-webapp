import { useState } from "react";
import toast from "react-hot-toast";
import FileUpload from "@/components/file-upload";
import Input from "@/components/input";
import { useReportLostItem } from "@/api/hooks/useLostFound";

type Props = {
  reportModal: boolean;
  onCancel: () => void;
};

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

const ReportLostItem = ({ reportModal, onCancel }: Props) => {
  const [itemName, setItemName] = useState({ value: "" });
  const [description, setDescription] = useState({ value: "" });
  const [location, setLocation] = useState({ value: "" });
  const [dateLost, setDateLost] = useState(new Date().toISOString().split("T")[0]);
  const [images, setImages] = useState<File[]>([]);

  const { mutateAsync: submitReport, isPending } = useReportLostItem();

  const resetForm = () => {
    setItemName({ value: "" });
    setDescription({ value: "" });
    setLocation({ value: "" });
    setDateLost(new Date().toISOString().split("T")[0]);
    setImages([]);
  };

  const handleClose = () => {
    if (isPending) return;
    onCancel();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const title = itemName.value.trim();
    const desc = description.value.trim();
    const loc = location.value.trim();

    if (title.length < 2) {
      toast.error("Please enter an item name (at least 2 characters)");
      return;
    }
    if (desc.length < 5) {
      toast.error("Please provide a description (at least 5 characters)");
      return;
    }
    if (loc.length < 2) {
      toast.error("Please enter the last known location");
      return;
    }

    const selectedImage = images[0] || null;
    if (selectedImage) {
      if (!ALLOWED_IMAGE_TYPES.includes(selectedImage.type)) {
        toast.error("Only JPEG, PNG, and WebP images are supported");
        return;
      }
      if (selectedImage.size > MAX_IMAGE_SIZE) {
        toast.error("Image must be 10MB or smaller");
        return;
      }
    }

    try {
      await submitReport({
        title,
        description: desc,
        location: loc,
        dateReported: dateLost || undefined,
        imageFile: selectedImage,
      });
      resetForm();
      onCancel();
    } catch {
      // Error toast handled by mutation hook; keep modal open so user can retry
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-start justify-center bg-black/40 backdrop-blur-sm transition-all ${
        reportModal ? "visible opacity-100" : "invisible opacity-0"
      }`}
    >
      <div className="mt-10 max-h-[90vh] w-[90%] max-w-lg overflow-y-auto rounded-xl bg-white px-6 py-8 shadow-2xl">
        <div className="flex flex-col gap-1 pb-3">
          <h2 className="text-lg font-bold text-dark">Report a Lost Item</h2>
          <p className="text-xs text-neutral-500">
            Provide details of the item you lost on hotel premises so our front desk team can assist.
          </p>
        </div>

        <form className="pb-2" onSubmit={handleSubmit}>
          <div className="flex flex-col gap-1 pt-4">
            <label htmlFor="itemName" className="text-sm font-medium text-dark">
              Item Name*
            </label>
            <Input
              type="text"
              state={itemName}
              setState={setItemName}
              name="itemName"
              placeholder="e.g. Leather Wallet, iPhone 11"
              required
            />
          </div>

          <div className="flex flex-col gap-1 pt-4">
            <label htmlFor="description" className="text-sm font-medium text-dark">
              Description*
            </label>
            <Input
              type="text-area"
              state={description}
              setState={setDescription}
              name="description"
              placeholder="Color, brand, identifying marks, contents..."
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 pt-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <label htmlFor="location" className="text-sm font-medium text-dark">
                Last Known Location*
              </label>
              <Input
                type="text"
                state={location}
                setState={setLocation}
                name="location"
                placeholder="e.g. Reception, Poolside"
                required
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="dateLost" className="text-sm font-medium text-dark">
                Approximate Date Lost
              </label>
              <input
                id="dateLost"
                type="date"
                max={new Date().toISOString().split("T")[0]}
                value={dateLost}
                onChange={(e) => setDateLost(e.target.value)}
                className="h-[46px] w-full rounded-lg border border-neutral-300 px-3 text-sm text-dark outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1 pt-4">
            <label htmlFor="lostImages" className="text-sm font-medium text-dark">
              Optional Photograph
            </label>
            <FileUpload name="lostImages" variant="dropzone" files={images} setFiles={setImages} />
          </div>

          <div className="flex items-center justify-end gap-3 pt-6">
            <button
              className="btn border border-black/25 px-5"
              type="button"
              onClick={handleClose}
              disabled={isPending}
            >
              Cancel
            </button>
            <button className="btn-primary px-6" type="submit" disabled={isPending}>
              {isPending ? "Submitting..." : "Submit Report"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReportLostItem;
