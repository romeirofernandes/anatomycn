import { PlusSignIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import "@/components/templates/tenner/tenner.css";

const TITLE = "Before you order";
const QUESTIONS = [
  {
    question: "Do I need a business bank account?",
    answer: "No. Any UK current account in your own name works, or your company’s if you have one. You can change it in the app, and the next morning’s payout goes to the new one.",
  },
  {
    question: "What if there’s no signal at the job?",
    answer: "The reader takes the card anyway and sends the payment when it finds a connection. It does this for payments up to £100, for up to 24 hours. Above that, send an invoice from the drive.",
  },
  {
    question: "Which cards does it take?",
    answer: "Every debit and credit card issued in the UK, plus phones and watches that tap. Cards from abroad work too, at the same 1.5%.",
  },
  {
    question: "Can a customer pay an invoice by bank transfer?",
    answer: "Yes. The invoice shows your account details as well as the button. Tenner spots the money arriving and marks it paid. We only charge our 1.5% on payments made through the button.",
  },
  {
    question: "What happens if somebody disputes a payment?",
    answer: "We write to you the same day and ask for the invoice or a photo of the work. We handle the bank from there, and there’s no charge for it whichever way it goes.",
  },
  {
    question: "Does it do my tax return?",
    answer: "It gets it ready. In April you can download one page with what you took, what you paid us and the VAT, and send it to your accountant or copy the numbers across.",
  },
];

export function Faq() {
  return (
    <section id="questions" aria-labelledby="questions-title" className="tenner bg-(--tenner-page)">
      <div className="mx-auto w-full max-w-[60rem] px-5 py-20 md:px-10 md:py-32">
        <h2 id="questions-title" className="tenner-title">
          {TITLE}
        </h2>
        <div className="tenner-faq mt-8 md:mt-12">
          {QUESTIONS.map((row, i) => (
            <details key={row.question} open={i === 0} className="border-b border-(--tenner-line)">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-xl leading-snug font-semibold tracking-[-0.015em] md:py-6 md:text-2xl">
                <span className="text-balance">{row.question}</span>
                <HugeiconsIcon icon={PlusSignIcon} size={26} strokeWidth={2} className="shrink-0 text-(--tenner-green)" />
              </summary>
              <p className="max-w-[40rem] pb-8 text-pretty text-(--tenner-quiet)">{row.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
