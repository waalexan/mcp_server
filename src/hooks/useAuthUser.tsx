"use client";

import { AUTH_TOKEN_USER } from "@/graphql/mutation/user";
import { graphQLClient } from "@/lib/graphql-client.ts";
import { useMutation } from "@tanstack/react-query";

export function useAuthUser() {
  return useMutation({
    mutationFn: async (data: { code: string }) => {
      return graphQLClient.request(AUTH_TOKEN_USER, data );
    },
  });
}
