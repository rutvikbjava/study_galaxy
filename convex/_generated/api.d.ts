/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";
import type * as achievements from "../achievements.js";
import type * as auth from "../auth.js";
import type * as challenges from "../challenges.js";
import type * as http from "../http.js";
import type * as notes from "../notes.js";
import type * as router from "../router.js";
import type * as studySessions from "../studySessions.js";
import type * as tests from "../tests.js";
import type * as tutor from "../tutor.js";
import type * as users from "../users.js";

/**
 * A utility for referencing Convex functions in your app's API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
declare const fullApi: ApiFromModules<{
  achievements: typeof achievements;
  auth: typeof auth;
  challenges: typeof challenges;
  http: typeof http;
  notes: typeof notes;
  router: typeof router;
  studySessions: typeof studySessions;
  tests: typeof tests;
  tutor: typeof tutor;
  users: typeof users;
}>;
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;
