export interface ApiEnvelope<T> {
  success: boolean;
  status: number;
  data: T | null;
  message?: string;
}

export interface CustomerRow {
  id_customer: string;
  code: string;
  full_name: string;
  rtn_dni: string | null;
  phone: string;
  email: string | null;
  active_status: boolean;
  total_count: string;
}

export interface CustomerFull {
  id_customer: string;
  code: string;
  first_name: string;
  second_name: string | null;
  first_surname: string;
  second_surname: string | null;
  rtn_dni: string | null;
  phone: string;
  address: string;
  email: string | null;
  active_status: boolean;
  id_type_customer: string | null;
}

export interface CreateCustomerPayload {
  firstName: string;
  firstSurname: string;
  phone: string;
  address: string;
  secondName?: string;
  secondSurname?: string;
  email?: string;
  rtnDni?: string;
}

export interface CreateCustomerResult {
  o_id_customer: string;
  o_code: string;
}
