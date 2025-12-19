import { gql } from "graphql-request";

export const NEW_SALE = gql`
    mutation NewSale($payload: NewSaleInput!) {
        newSale(payload: $payload) {
            id
            client
        }
    }
`;