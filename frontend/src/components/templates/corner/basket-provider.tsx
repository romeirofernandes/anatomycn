"use client";

import * as React from "react";
import { SharedBasket, useOwnBasket } from "@/components/templates/corner/use-basket";

/** Put this round the sections that should fill the same basket. */
export function BasketProvider({ children }: { children: React.ReactNode }) {
  return <SharedBasket.Provider value={useOwnBasket()}>{children}</SharedBasket.Provider>;
}
