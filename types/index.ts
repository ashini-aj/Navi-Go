export type UserRole = "passenger" | "driver" | "owner" | "admin";

export interface JWTPayload {
  userId: string;
  email: string;
  role: UserRole;
  displayName?: string | null;
}

export interface UserProfile {
  id: string;
  email: string;
  display_name: string | null;
  phone: string | null;
  photo_url: string | null;
  role: UserRole;
  created_at?: string;
}

export interface Route {
  id: string;
  start_city: string;
  end_city: string;
  fare: number;
  stops: string[];
  created_at?: string;
}

export interface Bus {
  id: string;
  route_id: string | null;
  driver_id: string | null;
  owner_id: string | null;
  seats: number;
  license_info: string | null;
  image_url: string | null;
  created_at?: string;
  // Joins
  route_start?: string;
  route_end?: string;
  driver_name?: string;
  owner_name?: string;
}

export interface Booking {
  id: string;
  user_id: string;
  bus_id: string;
  seats: number[];
  travel_date: string;
  fare: number;
  status: "confirmed" | "cancelled";
  passenger_name: string | null;
  phone: string | null;
  created_at?: string;
  // Joins returned by API
  start_city?: string;
  end_city?: string;
  route_start?: string;
  route_end?: string;
  bus_seats?: number;
  passenger_display_name?: string;
}

export interface Feedback {
  id: string;
  user_id: string | null;
  email: string;
  category: "complaint" | "feedback" | "support";
  message: string;
  created_at?: string;
}

export interface Alert {
  id: string;
  from_driver_id: string;
  message: string;
  resolved: boolean;
  created_at?: string;
  driver_name?: string;
}

export interface OwnerEarning {
  id: string;
  owner_id: string;
  bus_id: string;
  booking_id: string;
  route: string | null;
  travel_date: string | null;
  seat_count: number;
  gross_fare: number;
  percentage: number;
  amount: number;
  created_at?: string;
}

// API response helpers
export interface ApiResponse<T = unknown> {
  data?: T;
  error?: string;
  message?: string;
}
