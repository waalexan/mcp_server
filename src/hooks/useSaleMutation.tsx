"use client";

import { NEW_SALE } from "@/graphql/mutation/sale";
import { graphQLClient } from "@/lib/graphql-client.ts";
import { useMutation } from "@tanstack/react-query";

export function useSaleMutation() {
  return useMutation({
    mutationFn: async (data: { payload: any }) => {
      return graphQLClient.request(NEW_SALE, data );
    },
  });
}
