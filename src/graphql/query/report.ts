import { gql } from "graphql-request";

export const GET_OPENROOMS = gql`
  query openRooms($organizationId: String!) {
    openRooms(organizationId: $organizationId) {
        id
        createdAt
        updatedAt
        organizationId
        userOpenId
        userCloseId
        openDateTime
        closeDateTime
        openValue
        status
    }
  }
`;