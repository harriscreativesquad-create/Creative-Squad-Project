/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as aiActions from "../aiActions.js";
import type * as auditAction from "../auditAction.js";
import type * as audits from "../audits.js";
import type * as billing from "../billing.js";
import type * as businesses from "../businesses.js";
import type * as competitors from "../competitors.js";
import type * as contentAction from "../contentAction.js";
import type * as generatedContent from "../generatedContent.js";
import type * as gscAction from "../gscAction.js";
import type * as integrations from "../integrations.js";
import type * as keywords from "../keywords.js";
import type * as reviews from "../reviews.js";
import type * as users from "../users.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  aiActions: typeof aiActions;
  auditAction: typeof auditAction;
  audits: typeof audits;
  billing: typeof billing;
  businesses: typeof businesses;
  competitors: typeof competitors;
  contentAction: typeof contentAction;
  generatedContent: typeof generatedContent;
  gscAction: typeof gscAction;
  integrations: typeof integrations;
  keywords: typeof keywords;
  reviews: typeof reviews;
  users: typeof users;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
