import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { postSubmitContactFormService, postSubmitIssuesService } from "../services/contact.service";

export const useSubmitContactForm = () => {
  return useMutation({
    mutationFn: postSubmitContactFormService,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onSuccess: (res: any) => {
      const message = res?.message || res?.data?.message || "Message sent successfully";
      toast.success(message);
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || "Something went wrong";
      toast.error(errorMessage);
    },
  });
};

export const useSubmitIssues = () => {
  return useMutation({
    mutationFn: postSubmitIssuesService,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onSuccess: (res: any) => {
      const message = res?.message || res?.data?.message || "Issue reported successfully";
      toast.success(message);
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || "Something went wrong";
      toast.error(errorMessage);
    },
  });
};
