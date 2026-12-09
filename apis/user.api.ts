import { RoleName } from "@/constants/role";
import http from "@/lib/http";

export type UserRole = RoleName;

export type UserItem = {
  id: number;
  username: string;
  name: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
};

export type UserListResponse = {
  data: UserItem[];
  total: number;
};

export type CreateUserBodyType = {
  username: string;
  password: string;
  name: string;
  role: UserRole;
};

export type UpdateUserBodyType = {
  name?: string;
  role?: UserRole;
  password?: string;
};

const userApis = {
  list: (params?: { search?: string }) => {
    const query = new URLSearchParams();
    if (params?.search) query.set("search", params.search);
    const qs = query.toString();
    return http.get<UserListResponse>(`users${qs ? `?${qs}` : ""}`);
  },

  getById: (id: number) => http.get<UserItem>(`users/${id}`),

  create: (body: CreateUserBodyType) => http.post<UserItem>("users", body),

  update: (id: number, body: UpdateUserBodyType) =>
    http.put<UserItem>(`users/${id}`, body),

  delete: (id: number) => http.delete<{ message: string }>(`users/${id}`, {}),
};

export default userApis;
