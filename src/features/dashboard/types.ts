export interface DashboardStats {
  booked_appointments: number;
  rescheduled_appointments: number;
  confirmed_appointments?: number;
  cancelled_appointments: number;
  inbound_calls: number;
  outbound_calls: number;
  admin_scheduled_calls: number;
  agent_scheduled_calls: number;
  missed_calls: number;
  no_response_calls?: number;
  red_flag_calls?: number;
}
