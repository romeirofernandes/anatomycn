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
  return (
    <div className="dayone-page">
      <Header />
      <main id="main">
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
