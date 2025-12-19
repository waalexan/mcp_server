import { gql } from "graphql-request";

export const AUTH_TOKEN_USER = gql`
  mutation authTokenUser($code: String!) {
    authTokenUser(code: $code) {
      userId
      name
      username
      image
      org {
        id
        name
        email
        category
        logo
      }
    }
  }
`;
