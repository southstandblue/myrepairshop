import { DrizzleQueryError } from "drizzle-orm/errors";
import { createSafeActionClient } from "next-safe-action";
import { z } from "zod";

export const actionClient = createSafeActionClient({
  defineMetadataSchema() {
    return z.object({
      actionName: z.string(),
    });
  },
  handleServerError(e) {
    // console.log(e.constructor.name);
    // Sentry.captureException(e, (scope) => {
    //     scope.clear()
    //     scope.setContext('serverError', { message: e.message })
    //     scope.setContext('metadata', { actionName: metadata?.actionName })
    //     scope.setContext('clientInput', { clientInput })
    //     return scope
    // })

    if (e.constructor.name === "DrizzleQueryError") {
      const { cause } = e as DrizzleQueryError;
      if (cause?.message.startsWith("duplicate")) {
        // feedback displayed for user
        // not reported to Sentry
        return `Unique entry required. ${cause?.message}`;
      }
    }

    if (
      e.constructor.name === "NeonDbError" ||
      e.constructor.name === "DrizzleQueryError"
    ) {
      return "Database Error: Your data did not save. Support will be notified.";
    }
    return e.message;
  },
});
