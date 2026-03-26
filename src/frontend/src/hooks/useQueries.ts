import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  type CustomerActivity,
  type LocalOrder,
  type LocalProduct,
  type StoredUser,
  getCustomerActivities,
  getOrders,
  getProducts,
  getUsers,
  addProduct as lsAddProduct,
  createOrder as lsCreateOrder,
  deleteCustomerActivity as lsDeleteCustomerActivity,
  deleteOrder as lsDeleteOrder,
  deleteProduct as lsDeleteProduct,
  deleteUser as lsDeleteUser,
  updateOrder as lsUpdateOrder,
  updateOrderStatus as lsUpdateOrderStatus,
  updateProduct as lsUpdateProduct,
} from "../utils/localStore";

export type ProductWithId = LocalProduct;
export type OrderType = LocalOrder;
export type UserType = StoredUser;
export type CustomerActivityType = CustomerActivity;

// ----- Products -----
export function useProducts() {
  return useQuery<ProductWithId[]>({
    queryKey: ["products"],
    queryFn: getProducts,
    staleTime: 5_000,
  });
}

export function useAddProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (product: Omit<LocalProduct, "id">) => {
      return lsAddProduct(product);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}

export function useUpdateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      product,
    }: { id: number; product: Omit<LocalProduct, "id"> }) => {
      lsUpdateProduct(id, product);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      lsDeleteProduct(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}

// ----- Orders -----
export function useOrders() {
  return useQuery<OrderType[]>({
    queryKey: ["orders"],
    queryFn: getOrders,
    staleTime: 5_000,
  });
}

export interface CreateOrderInput {
  customerName: string;
  customerMobile: string;
  customerEmail: string;
  address: string;
  city: string;
  pincode: string;
  items: { productId: number; name: string; price: number; quantity: number }[];
  totalAmount: number;
  paymentMethod: "cod" | "upi";
  specialInstructions?: string;
  transactionId?: string;
}

export function useCreateOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateOrderInput) => {
      return lsCreateOrder(input);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["orders"] }),
  });
}

export function useUpdateOrderStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      lsUpdateOrderStatus(id, status);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["orders"] }),
  });
}

export function useUpdateOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      updates,
    }: {
      id: string;
      updates: Partial<Omit<LocalOrder, "id" | "createdAt">>;
    }) => {
      lsUpdateOrder(id, updates);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["orders"] }),
  });
}

export function useDeleteOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      lsDeleteOrder(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["orders"] }),
  });
}

// ----- Users -----
export function useUsers() {
  return useQuery<UserType[]>({
    queryKey: ["users"],
    queryFn: getUsers,
    staleTime: 5_000,
  });
}

export function useDeleteUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (mobile: string) => {
      lsDeleteUser(mobile);
      lsDeleteCustomerActivity(mobile);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["users"] });
      qc.invalidateQueries({ queryKey: ["customerActivities"] });
    },
  });
}

// ----- Customer Activity -----
export function useCustomerActivities() {
  return useQuery<CustomerActivityType[]>({
    queryKey: ["customerActivities"],
    queryFn: getCustomerActivities,
    staleTime: 5_000,
  });
}

// Legacy export for compatibility
export { getProducts as FALLBACK_PRODUCTS };

// Stub for Home.tsx compatibility
export function useInitSampleData() {
  return { data: null };
}
