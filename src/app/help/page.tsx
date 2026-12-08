import { Plus } from "lucide-react";
import { InfoPage } from "@/components/layout/info-page";

export const metadata = { title: "Help / FAQ" };

const faqs = [
  {
    q: "How do I know an employer is verified?",
    a: "Only organizations whose verification review succeeded display a verified badge. Unverified employers are labelled as such.",
  },
  {
    q: "Will I be rejected automatically by the matching score?",
    a: "No. Scores are advisory explanations of alignment with listed criteria. Employers review all applicants.",
  },
  {
    q: "Who can see my CV?",
    a: "CVs are private by default. Access is granted only through an application or an explicit visibility choice you control.",
  },
  {
    q: "Is AI making hiring decisions?",
    a: "No. The assistant drafts and explains. A person must review and confirm every suggestion before it is used.",
  },
];

export default function HelpPage() {
  return (
    <InfoPage title="Help and FAQ" description="Answers to common questions about trust, matching, and privacy.">
      <div className="surface divide-y divide-beige overflow-hidden">
        {faqs.map((faq) => (
          <details key={faq.q} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 [&::-webkit-details-marker]:hidden">
              <span className="font-display text-base font-semibold text-coffee">{faq.q}</span>
              <Plus
                size={18}
                className="shrink-0 text-caramel transition-transform group-open:rotate-45"
                aria-hidden="true"
              />
            </summary>
            <p className="px-5 pb-5 text-sm leading-relaxed text-coffee/75">{faq.a}</p>
          </details>
        ))}
      </div>
    </InfoPage>
  );
}
