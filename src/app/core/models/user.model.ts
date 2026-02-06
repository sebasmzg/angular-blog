import { Team } from "./team.model";

export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  team: Team;
  date_joined: string;
  is_superuser: boolean;
  is_staff: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface RegisterRequest {
  email: string;
  password: string;
  confirmPassword?: string;
  first_name?: string;
  last_name?: string;
}
