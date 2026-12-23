import axiosInstance from "@/config/axios";

export type LostFoundStatus = "lost" | "found" | "claimed" | "approved" | "closed";
export type LostFoundClaimStatus = "pending" | "approved" | "rejected";

export interface LostFoundImageRef {
  _id: string;
  url: string;
  publicId?: string;
  resourceType?: string;
}

export interface GuestLostFoundClaim {
  _id: string;
  itemId: string;
  status: LostFoundClaimStatus;
  explanation: string;
  supportingDetails?: string | null;
  decisionNote?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
}

export interface GuestLostFoundItem {
  _id: string;
  hotelId?: string;
  title: string;
  description: string;
  image: LostFoundImageRef | null;
  location: string | null;
  dateReported: string;
  status: LostFoundStatus;
  closureReason?: string | null;
  closedAt?: string | null;
  isOwnReport?: boolean;
  myClaim?: GuestLostFoundClaim | null;
  approvedClaim?: {
    status: LostFoundClaimStatus;
    decisionNote?: string | null;
    reviewedAt?: string | null;
  } | null;
  createdAt: string;
  updatedAt: string;
}

export interface GuestClaimWithItem {
  _id: string;
  status: LostFoundClaimStatus;
  explanation: string;
  supportingDetails?: string | null;
  evidenceImage: LostFoundImageRef | null;
  decisionNote?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
  item: {
    _id: string;
    title: string;
    description: string;
    location: string | null;
    dateReported: string;
    status: LostFoundStatus;
    image: LostFoundImageRef | null;
    closureReason?: string | null;
    closedAt?: string | null;
  } | null;
}

export interface GetGuestLostFoundResponse {
  message: string;
  myReports: GuestLostFoundItem[];
  foundItems: GuestLostFoundItem[];
}

export interface GetMyClaimsResponse {
  message: string;
  claims: GuestClaimWithItem[];
}

export interface ReportLostItemInput {
  title: string;
  description: string;
  location: string;
  dateReported?: string;
  imageFile?: File | null;
}

export interface SubmitClaimInput {
  itemId: string;
  explanation: string;
  supportingDetails?: string;
  evidenceFile?: File | null;
}

export const uploadLostFoundImage = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append("files", file);
  formData.append("type", "lost-found-image");

  const res = await axiosInstance.post("/upload/files", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  const uploaded = res.data?.uploads?.[0] || res.data?.data?.[0];
  if (!uploaded?._id) {
    throw new Error("Image upload failed to return an upload ID");
  }
  return uploaded._id;
};

export const getGuestLostFoundItems = async () => {
  const res = await axiosInstance.get<GetGuestLostFoundResponse>("/lost-found");
  return res.data;
};

export const getMyLostFoundClaims = async () => {
  const res = await axiosInstance.get<GetMyClaimsResponse>("/lost-found/my-claims");
  return res.data;
};

export const reportLostItem = async (input: ReportLostItemInput) => {
  let imageId: string | undefined;
  if (input.imageFile) {
    imageId = await uploadLostFoundImage(input.imageFile);
  }

  const res = await axiosInstance.post<{ message: string; item: GuestLostFoundItem }>(
    "/lost-found",
    {
      title: input.title,
      description: input.description,
      location: input.location,
      dateReported: input.dateReported || undefined,
      imageId,
    },
  );
  return res.data;
};

export const submitLostFoundClaim = async (input: SubmitClaimInput) => {
  let evidenceImageId: string | undefined;
  if (input.evidenceFile) {
    evidenceImageId = await uploadLostFoundImage(input.evidenceFile);
  }

  const res = await axiosInstance.post<{ message: string; claim: GuestLostFoundClaim }>(
    `/lost-found/${input.itemId}/claim`,
    {
      explanation: input.explanation,
      supportingDetails: input.supportingDetails || undefined,
      evidenceImageId,
    },
  );
  return res.data;
};
