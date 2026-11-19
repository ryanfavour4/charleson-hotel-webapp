import { useQuery } from "@tanstack/react-query";
import { getAllActiveServices, getActiveServiceBySlug } from "../services/services.service";
import type { T_ApiResponse } from "@/api/hooks/types";

export interface IServiceImageData {
  _id?: string;
  url?: string;
  secure_url?: string;
  publicId?: string;
}

export interface IServiceItemData {
  _id: string;
  name: string;
  description?: string;
  price?: number;
  isActive: boolean;
  image?: IServiceImageData | string;
}

export interface IServiceData {
  _id: string;
  name: string;
  slug: string;
  description: string;
  category?: string;
  coverImage?: IServiceImageData | string;
  images?: (IServiceImageData | string)[];
  amenities?: string[];
  items?: IServiceItemData[];
  status: "active" | "draft" | "inactive";
  bookingMode: "item_selection" | "direct_booking" | "fixed_booking";
  pricingMode: "fixed" | "per_item" | "enquiry";
  price?: number;
  priceUnit?: string;
  rating?: {
    average: number;
    totalReviews: number;
  };
}

export interface IGetAllServicesRes {
  services: IServiceData[];
  data: IServiceData[];
  message: string;
}

export interface IGetServiceBySlugRes {
  service?: IServiceData;
  data?: IServiceData;
  message: string;
}

export const useGetAllActiveServices = () => {
  const query = useQuery<T_ApiResponse<IGetAllServicesRes>>({
    queryKey: ["getAllActiveServices"],
    queryFn: () => getAllActiveServices(),
  });

  return { ...query, data: query.data?.data };
};

export const useGetActiveServiceBySlug = (slug?: string) => {
  const query = useQuery<T_ApiResponse<IGetServiceBySlugRes>>({
    queryKey: ["getActiveServiceBySlug", slug],
    queryFn: () => getActiveServiceBySlug(slug!),
    enabled: Boolean(slug),
  });

  return { ...query, data: query.data?.data };
};
