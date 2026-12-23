import { useState } from "react";
import toast from "react-hot-toast";
import FileUpload from "@/components/file-upload";
import { useSubmitLostFoundClaim } from "@/api/hooks/useLostFound";
import { GuestLostFoundItem } from "@/api/services/lost-found.service";

interface ClaimItemModalProps {
  item: GuestLostFoundItem | null;
  onClose: () => void;
}

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

export default function ClaimItemModal({ item, onClose }: ClaimItemModalProps) {
  const [explanation, setExplanation] = useState("");
  const [supportingDetails, setSupportingDetails] = useState("");
  const [evidenceFiles, setEvidenceFiles] = useState<File[]>([]);

  const { mutateAsync: submitClaim, isPending } = useSubmitLostFoundClaim();

  if (!item) return null;

  const handleClose = () => {
    if (isPending) return;
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const cleanExplanation = explanation.trim();
    if (cleanExplanation.length < 10) {
      toast.error("Please provide a detailed ownership explanation (at least 10 characters)");
      return;
    }

    const file = evidenceFiles[0] || null;
    if (file) {
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        toast.error("Only JPEG, PNG, and WebP images are supported");
        return;
      }
      if (file.size > MAX_IMAGE_SIZE) {
        toast.error("Evidence image must be 10MB or smaller");
        return;
      }
    }

    try {
      await submitClaim({
        itemId: item._id,
        explanation: cleanExplanation,
        supportingDetails: supportingDetails.trim() || undefined,
        evidenceFile: file,
      });
      setExplanation("");
      setSupportingDetails("");
      setEvidenceFiles([]);
      onClose();
    } catch {
      // Error toast handled by mutation hook; keep modal open
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 backdrop-blur-sm">
      <div className="mt-10 max-h-[90vh] w-[90%] max-w-lg overflow-y-auto rounded-xl bg-white px-6 py-7 shadow-2xl">
        <div className="space-y-1 border-b border-gray-100 pb-4">
          <h2 className="text-lg font-bold text-dark">Claim Found Item</h2>
          <p className="text-sm font-medium text-primary">{item.title}</p>
          <p className="text-xs text-neutral-500">
            Submitting a claim enters your request into our verification queue and does not
            automatically guarantee ownership approval.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="claimExplanation" className="mb-1 block text-sm font-medium text-dark">
              Ownership Explanation*
            </label>
            <textarea
              id="claimExplanation"
              rows={4}
              required
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="Describe unique identifying features, contents, serial numbers, or where you lost it..."
              className="w-full rounded-lg border border-neutral-300 p-3 text-sm text-dark outline-none focus:border-primary"
            />
          </div>

          <div>
            <label htmlFor="supportingDetails" className="mb-1 block text-sm font-medium text-dark">
              Supporting Information (Optional)
            </label>
            <input
              id="supportingDetails"
              type="text"
              value={supportingDetails}
              onChange={(e) => setSupportingDetails(e.target.value)}
              placeholder="e.g. Room number, stay dates, receipt reference"
              className="h-[44px] w-full rounded-lg border border-neutral-300 px-3 text-sm text-dark outline-none focus:border-primary"
            />
          </div>

          <div>
            <label htmlFor="evidenceUpload" className="mb-1 block text-sm font-medium text-dark">
              Supporting Photo / Receipt (Optional)
            </label>
            <FileUpload
              name="evidenceUpload"
              variant="dropzone"
              files={evidenceFiles}
              setFiles={setEvidenceFiles}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              disabled={isPending}
              className="btn border border-black/25 px-5"
            >
              Cancel
            </button>
            <button type="submit" disabled={isPending} className="btn-primary px-6">
              {isPending ? "Submitting..." : "Submit Claim"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
