import type { AuthenticatedUser } from "@finseed/shared-types";

// Types `@CurrentUser()` and `AuthenticationContext.user` across the whole app.
declare module "@nestjs/authentication" {
  interface AuthenticationTypes {
    user: AuthenticatedUser;
  }
}
