import type { Metadata } from "next";
import { Container, Notice } from "@/components/ui";
import { isDemo, site } from "@/lib/config";

export const metadata: Metadata = { title: "Privacy" };

export default function Privacy() {
  const sections: [string, string][] = [
    ["What we collect", "Your name, email address and phone number, plus the trip or journey details you give us. We don’t ask for passport numbers, card details or medical records on this site."],
    ["Why we collect it", "To reply to you, prepare a quote and carry out your booking. We don’t sell your details or use them for unrelated marketing."],
    ["Who sees it", `${site.owner}, and the suppliers needed to arrange your trip once you’ve agreed to go ahead. The website and its database are run by hosting providers acting on our instructions.`],
    ["How long we keep it", "For as long as we need it to deal with your enquiry or booking, and to meet our legal and accounting duties."],
    ["Your rights", `You can ask to see, correct or delete your information by emailing ${site.email}. You can also complain to the Information Commissioner’s Office at ico.org.uk.`],
    ["Cookies", "This website doesn’t use advertising or tracking cookies. Your answers are kept in this browser tab while you fill in a form, so you don’t lose them."],
  ];
  return (
    <Container className="max-w-3xl py-16 sm:py-24">
      <h1 className="display text-[clamp(2.75rem,6vw,4rem)] text-navy-900">Privacy</h1>
      {isDemo && (
        <Notice className="mt-6">This is a draft to be checked and completed before launch. In this demonstration, anything you enter is stored only in your own browser.</Notice>
      )}
      {sections.map(([name, text]) => (
        <section key={name} className="mt-9">
          <h2 className="title text-2xl text-navy-900">{name}</h2>
          <p className="mt-2">{text}</p>
        </section>
      ))}
    </Container>
  );
}
