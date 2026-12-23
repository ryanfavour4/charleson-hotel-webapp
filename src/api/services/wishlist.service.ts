import axiosInstance from "@/config/axios";
import { IGetAllRoomsTypesResData } from "@/api/hooks/types";

export interface IWishlistResponse {
  message: string;
  wishlist: IGetAllRoomsTypesResData[];
  count: number;
}

export const getWishlist = async () => {
  return axiosInstance.get<IWishlistResponse>("/wishlist");
};

export const addToWishlist = async (roomTypeId: string) => {
  return axiosInstance.post<IWishlistResponse>(`/wishlist/${roomTypeId}`);
};

export const removeFromWishlist = async (roomTypeId: string) => {
  return axiosInstance.delete<IWishlistResponse>(`/wishlist/${roomTypeId}`);
};
