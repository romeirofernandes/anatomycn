"use client";

import { BasketProvider } from "@/components/templates/corner/basket-provider";
import { CornerBasket } from "@/components/templates/corner/basket";
import { CornerBox } from "@/components/templates/corner/box";
import { CornerCoffees } from "@/components/templates/corner/coffees";
import { CornerDelivery } from "@/components/templates/corner/delivery";
import { CornerFooter } from "@/components/templates/corner/footer";
import { CornerHeader } from "@/components/templates/corner/header";
import { CornerHero } from "@/components/templates/corner/hero";
import { CornerQuestions } from "@/components/templates/corner/questions";
import { CornerVisit } from "@/components/templates/corner/visit";

export function Corner() {
  return (
    <BasketProvider>
      <CornerHeader />
      <main id="corner-main">
        <CornerHero />
        <CornerCoffees />
        <CornerBox />
        <CornerDelivery />
        <CornerBasket />
        <CornerVisit />
        <CornerQuestions />
      </main>
      <CornerFooter />
    </BasketProvider>
  );
}
