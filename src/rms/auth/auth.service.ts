import { isAxiosError } from "axios";
import { apiClient } from "@/core/http/apiClient";
import type { ApiEnvelope, LoginResult } from "./auth.types";

export async function login(nickName: string, password: string): Promise<LoginResult> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<LoginResult>>(
      "/security/auth/login",
      { nickName, password },
    );

    if (!data.data) {
      throw new Error(data.message ?? "No se pudo iniciar sesión.");
    }

    return data.data;
  } catch (err) {
    if (isAxiosError<ApiEnvelope<LoginResult>>(err)) {
      throw new Error(
        err.response?.data?.message ?? "Usuario o contraseña incorrectos.",
      );
    }
    throw err;
  }
}
