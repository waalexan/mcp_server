import { redirect } from "@tanstack/react-router";
import Cookies from "js-cookie";

export const requireAuth = async () => {
  const storedUser = Cookies.get("user");

  if (!storedUser) {
    throw redirect({ to: "/auth/login" });
  }
};