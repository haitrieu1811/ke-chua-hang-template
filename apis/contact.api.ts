import http from "@/lib/http";

export type ContactRequestItem = {
  id: number;
  fullName: string;
  phone: string;
  email: string | null;
  interestedProducts: string[];
  note: string | null;
  imageUrl: string | null;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ContactListResponse = {
  data: ContactRequestItem[];
  total: number;
  unreadCount: number;
};

export type CreateContactBodyType = {
  fullName: string;
  phone: string;
  email?: string;
  interestedProducts: string[];
  note?: string;
  imageUrl?: string;
};

const contactApis = {
  create: (body: CreateContactBodyType) =>
    http.post<ContactRequestItem>("contacts", body),

  list: (params?: { isRead?: boolean; search?: string }) => {
    const query = new URLSearchParams();
    if (params?.isRead !== undefined) query.set("isRead", String(params.isRead));
    if (params?.search) query.set("search", params.search);
    const qs = query.toString();
    return http.get<ContactListResponse>(`contacts${qs ? `?${qs}` : ""}`);
  },

  updateReadStatus: (id: number, isRead: boolean) =>
    http.put<ContactRequestItem>(`contacts/${id}/read`, { isRead }),

  markAllRead: () => http.put<{ message: string }>("contacts/mark-all-read", {}),

  delete: (id: number) => http.delete<{ message: string }>(`contacts/${id}`, {}),
};

export default contactApis;
