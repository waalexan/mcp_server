import { gql } from "graphql-request";

export const GET_STOCK = gql`
  query Stock($organizationId: String!) {
    stock(organizationId: $organizationId) {
      id
      name
      image
      quantity
      barcode
      category
      unit
      unitsPerBox
      prices {
        id
        quantity
        price
      }
    }
  }
`;