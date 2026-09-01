import { useAction, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api.js";
import { useState, useEffect, useCallback } from "react";

export type Entitlements = {
  customerId: string | null;
  unlimitedAudits: boolean;
  aiContent: boolean;
  multipleBusinesses: boolean;
  auditCount: number;
  isLoading: boolean;
  refresh: () => void;
};

/**
 * Fetches live entitlements from Hercules Commerce.
 * Always checks at runtime — never caches to DB.
 */
export function useEntitlements(): Entitlements {
  const getEntitlements = useAction(api.billing.getEntitlements);
  const currentUser = useQuery(api.users.getCurrentUser);

  const [data, setData] = useState<Omit<Entitlements, "isLoading" | "refresh">>({
    customerId: null,
    unlimitedAudits: false,
    aiContent: false,
    multipleBusinesses: false,
    auditCount: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  const fetch = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await getEntitlements({});
      setData(result);
    } catch {
      // silently fail — defaults to no access
    } finally {
      setIsLoading(false);
    }
  }, [getEntitlements]);

  // Run once user is loaded
  useEffect(() => {
    if (currentUser !== undefined) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      void fetch();
    }
  }, [currentUser, fetch]);

  return { ...data, isLoading, refresh: fetch };
}
