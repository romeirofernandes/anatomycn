"use client";

import * as React from "react";
import { motion } from "motion/react";
import { ground, useDaylight } from "@/components/templates/dayone/daylight";
import { Footer } from "@/components/templates/dayone/footer";
import { GettingThere } from "@/components/templates/dayone/getting-there";
import { Header } from "@/components/templates/dayone/header";
import { Hero } from "@/components/templates/dayone/hero";
import { Questions } from "@/components/templates/dayone/questions";
import { Register } from "@/components/templates/dayone/register";
import { Speakers } from "@/components/templates/dayone/speakers";
import { Tickets } from "@/components/templates/dayone/tickets";
import { Timetable } from "@/components/templates/dayone/timetable";
import "@/components/templates/dayone/dayone.css";

export function DayOne() {
  const main = React.useRef<HTMLElement>(null);
  useDaylight(main);
  return (
    <div className="dayone-page">
      <motion.div className="dayone-light" style={{ backgroundColor: ground }} aria-hidden />
      <Header />
      <main id="main" ref={main}>
        <Hero />
        <Timetable />
        <Speakers />
        <Tickets />
        <Register />
        <GettingThere />
        <Questions />
      </main>
      <Footer />
    </div>
  );
}
