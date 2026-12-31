import { InstantCamera } from "@/components/anatomy/instant-camera/instant-camera";
import "@/components/templates/tenner/tenner.css";

const TITLE = "Nell used to do the books on Sunday night";
const STORY = [
  "Nell Okafor washes and clips 64 dogs a month from a converted garage in Whitby, at £45 each. Before Tenner that meant a cash tin, a paper diary and an evening a week working out who still owed for a spaniel.",
  "Now people tap on the way out, dog under one arm. Tenner cost Nell £43.20 last month.",
];
const WORDS = { quote: "It’s in the bank before I’ve fed my own dog.", name: "Nell Okafor", role: "Dog groomer, Whitby" };

export function Customer() {
  return (
    <section aria-labelledby="customer-title" className="tenner overflow-x-clip bg-(--tenner-soft)">
      <div className="mx-auto grid w-full max-w-[84rem] items-end gap-x-10 px-5 py-16 md:px-10 md:py-24 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
        <h2 id="customer-title" className="tenner-title max-w-[13em] lg:col-span-2">
          {TITLE}
        </h2>
        <div className="-mx-5 md:mx-auto md:w-full md:max-w-[46rem] lg:-ml-10 lg:max-w-none">
          <InstantCamera theme="light" accent="#0b4a37" brand="Tenner" {...WORDS} />
        </div>
        <div className="grid max-w-[34rem] gap-5 lg:pb-16">
          {STORY.map((text) => (
            <p key={text} className="text-pretty">
              {text}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
