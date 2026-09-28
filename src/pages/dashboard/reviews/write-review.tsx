// import Input from "@/components/input";
// import Modal from "@/components/modal"; // Utilizing your custom Modal component
// import { Icon } from "@iconify/react";
// import { useState } from "react";
// import toast from "react-hot-toast";

// // Assuming you have this hook in your useReviews.ts based on your file tree
// import { useCreateReview } from "@/api/hooks/useReviews";

// type Props = {
//   reviewModal: boolean;
//   onCancel: () => void;
//   // Passed down depending on where this modal is opened (Room details vs Service details)
//   roomTypeId?: string;
//   serviceId?: string;
// };

// const WriteReview = ({ reviewModal, onCancel, roomTypeId, serviceId }: Props) => {
//   // Your Input component seems to expect an object { value: string }
//   const [comment, setComment] = useState({ value: "" });
//   const [rating, setRating] = useState(0);
//   const [hover, setHover] = useState(0);

//   // Assumed React Query hook following your pattern
//   const { mutate: submitReview, isPending } = useCreateReview();

//   const handleClose = () => {
//     // Reset states on close
//     setComment({ value: "" });
//     setRating(0);
//     setHover(0);
//     onCancel();
//   };

//   const handleSubmit = (e: React.FormEvent) => {
//     e.preventDefault();

//     if (rating < 1) {
//       toast.error("Please select a rating before submitting.");
//       return;
//     }

//     if (!comment.value.trim()) {
//       toast.error("Please write a comment.");
//       return;
//     }

//     submitReview(
//       {
//         roomTypeId,
//         serviceId,
//         rating,
//         comment: comment.value,
//       },
//       {
//         onSuccess: () => {
//           handleClose();
//         },
//       },
//     );
//   };

//   return (
//     <Modal
//       isModalClosed={!reviewModal}
//       closeModal={handleClose}
//       className="mt-10 max-h-[90vh] w-[90%] max-w-lg overflow-y-auto rounded-xl bg-white px-6 py-8 shadow-2xl md:px-8"
//       parentClassName="flex items-start justify-center"
//     >
//       <div className="flex flex-col gap-2 pb-6 text-center">
//         <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
//           <Icon icon="solar:star-fall-bold-duotone" className="size-6" />
//         </div>
//         <h2 className="text-xl font-bold text-dark">Write a Review</h2>
//         <p className="text-sm text-neutral-500">
//           Share your experience with us. Your feedback helps us serve you better.
//         </p>
//       </div>

//       <form onSubmit={handleSubmit} className="flex flex-col gap-6">
//         {/* Interactive Star Rating */}
//         <div className="flex flex-col items-center gap-2">
//           <label className="text-sm font-medium text-dark">
//             How would you rate your experience?
//           </label>
//           <div className="flex items-center gap-2">
//             {[1, 2, 3, 4, 5].map((i) => {
//               const isActive = i <= (hover || rating);
//               return (
//                 <Icon
//                   key={i}
//                   icon={isActive ? "solar:star-bold" : "solar:star-line-duotone"}
//                   className={`size-10 cursor-pointer transition-colors ${
//                     isActive ? "text-amber-400" : "text-neutral-300"
//                   }`}
//                   onMouseEnter={() => setHover(i)}
//                   onMouseLeave={() => setHover(0)}
//                   onClick={() => setRating(i)}
//                 />
//               );
//             })}
//           </div>
//           {rating > 0 && (
//             <span className="text-xs font-semibold text-amber-500">
//               {rating === 1 && "Terrible"}
//               {rating === 2 && "Poor"}
//               {rating === 3 && "Average"}
//               {rating === 4 && "Very Good"}
//               {rating === 5 && "Excellent"}
//             </span>
//           )}
//         </div>

//         {/* Comment Input */}
//         <div className="flex flex-col gap-1">
//           <label htmlFor="comment" className="text-sm font-medium text-dark">
//             Your Review <span className="text-error">*</span>
//           </label>
//           <Input
//             type="text-area"
//             state={comment}
//             setState={setComment}
//             name="comment"
//             placeholder="Tell us what you liked or what we can improve..."
//             required
//           />
//         </div>

//         {/* Actions */}
//         <div className="mt-4 flex items-center justify-end gap-4">
//           <button
//             className="rounded-lg px-6 py-2.5 text-sm font-medium text-neutral-600 transition-colors hover:bg-neutral-100"
//             type="button"
//             onClick={handleClose}
//             disabled={isPending}
//           >
//             Cancel
//           </button>
//           <button
//             className="flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
//             type="submit"
//             disabled={isPending || rating === 0 || !comment.value.trim()}
//           >
//             {isPending ? (
//               <>
//                 <Icon icon="line-md:loading-loop" className="size-4" />
//                 Submitting...
//               </>
//             ) : (
//               "Submit Review"
//             )}
//           </button>
//         </div>
//       </form>
//     </Modal>
//   );
// };

// export default WriteReview;
import Input from "@/components/input";
import Modal from "@/components/modal";
import { Icon } from "@iconify/react";
import { useState } from "react";
import toast from "react-hot-toast";
import { useCreateReview } from "@/api/hooks/useReviews";
import Select from "@/components/select";
import { createSelectOptions } from "@/components/select/useSelect";
import { useGetAllRoomsTypes } from "@/api/hooks/useRoomTypes";

type Props = {
  reviewModal: boolean;
  onCancel: () => void;
  roomTypeId?: string;
  serviceId?: string;
};

const WriteReview = ({ reviewModal, onCancel, roomTypeId, serviceId }: Props) => {
  const { data: roomTypes } = useGetAllRoomsTypes();
  const [comment, setComment] = useState({ value: "" });
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);

  // New state to hold the manually selected room if roomTypeId prop is missing
  const [selectedRoom, setSelectedRoom] = useState({ value: "" });

  const { mutate: submitReview, isPending } = useCreateReview();

  const handleClose = () => {
    setComment({ value: "" });
    setRating(0);
    setHover(0);
    setSelectedRoom({ value: "" });
    onCancel();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Determine the final ID to send
    const finalRoomTypeId = roomTypeId || selectedRoom.value;

    // Frontend validation before hitting your backend
    if (!finalRoomTypeId && !serviceId) {
      toast.error("Please select a room to review.");
      return;
    }

    if (rating < 1) {
      toast.error("Please select a rating before submitting.");
      return;
    }

    if (!comment.value.trim()) {
      toast.error("Please write a comment.");
      return;
    }

    submitReview(
      {
        roomTypeId: finalRoomTypeId,
        serviceId,
        rating,
        comment: comment.value,
      },
      {
        onSuccess: () => {
          handleClose();
        },
      },
    );
  };

  // The submit button should be disabled if they haven't picked a room (when required)
  const isSubmitDisabled =
    isPending ||
    rating === 0 ||
    !comment.value.trim() ||
    (!roomTypeId && !serviceId && !selectedRoom);

  return (
    <Modal
      isModalClosed={!reviewModal}
      closeModal={handleClose}
      className="mt-10 max-h-[90vh] w-[90%] max-w-lg overflow-y-auto rounded-xl bg-white px-6 py-8 shadow-2xl md:px-8"
      parentClassName="flex items-start justify-center"
    >
      <div className="flex flex-col gap-2 pb-6 text-center">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Icon icon="solar:star-fall-bold-duotone" className="size-6" />
        </div>
        <h2 className="text-xl font-bold text-dark">Write a Review</h2>
        <p className="text-sm text-neutral-500">
          Share your experience with us. Your feedback helps us serve you better.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        {/* Interactive Star Rating */}
        <div className="flex flex-col items-center gap-2">
          <label className="text-sm font-medium text-dark">
            How would you rate your experience?
          </label>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((i) => {
              const isActive = i <= (hover || rating);
              return (
                <Icon
                  key={i}
                  icon={isActive ? "solar:star-bold" : "solar:star-line-duotone"}
                  className={`size-10 cursor-pointer transition-colors ${
                    isActive ? "text-amber-400" : "text-neutral-300"
                  }`}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(0)}
                  onClick={() => setRating(i)}
                />
              );
            })}
          </div>
          {rating > 0 && (
            <span className="text-xs font-semibold text-amber-500">
              {rating === 1 && "Terrible"}
              {rating === 2 && "Poor"}
              {rating === 3 && "Average"}
              {rating === 4 && "Very Good"}
              {rating === 5 && "Excellent"}
            </span>
          )}
        </div>

        {/* Room Selection Dropdown - ONLY shows if roomTypeId and serviceId are missing */}
        {!roomTypeId && (
          <div className="flex flex-col gap-1">
            <label htmlFor="roomType" className="text-sm font-medium text-dark">
              Which room did you stay in? <span className="text-error">*</span>
            </label>
            <Select
              name="room-type"
              state={selectedRoom}
              placeholder={`Choose room`}
              setState={setSelectedRoom}
              options={createSelectOptions(roomTypes?.data || [], "name", "_id")}
              className="border-[1.5px] border-neutral-300 py-[9.5px] pr-2"
            />
          </div>
        )}

        {/* Comment Input */}
        <div className="flex flex-col gap-1">
          <label htmlFor="comment" className="text-sm font-medium text-dark">
            Your Review <span className="text-error">*</span>
          </label>
          <Input
            type="text-area"
            state={comment}
            setState={setComment}
            name="comment"
            placeholder="Tell us what you liked or what we can improve..."
            required
          />
        </div>

        {/* Actions */}
        <div className="mt-4 flex items-center justify-end gap-4">
          <button
            className="rounded-lg px-6 py-2.5 text-sm font-medium text-neutral-600 transition-colors hover:bg-neutral-100"
            type="button"
            onClick={handleClose}
            disabled={isPending}
          >
            Cancel
          </button>
          <button
            className="flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
            type="submit"
            disabled={isSubmitDisabled}
          >
            {isPending ? (
              <>
                <Icon icon="line-md:loading-loop" className="size-4" />
                Submitting...
              </>
            ) : (
              "Submit Review"
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default WriteReview;
