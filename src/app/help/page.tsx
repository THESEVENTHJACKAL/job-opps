import { InfoPage } from "@/components/layout/info-page";
import { Card } from "@/components/ui/card";

export const metadata = { title: "Help / FAQ" };

const faqs = [
  { q: "How do I know an employer is verified?", a: "Only organizations whose verification review succeeded display a verified badge. Unverified employers are labelled as such." },
  { q: "Will I be rejected automatically by the matching score?", a: "No. Scores are advisory explanations of alignment with listed criteria. Employers review all applicants." },
  { q: "Who can see my CV?", a: "CVs are private by default. Access is granted only through an application or an explicit visibility choice you control." },
  { q: "Is AI making hiring decisions?", a: "No. The assistant drafts and explains. A person must review and confirm every suggestion before it is used." },
];

export default function HelpPage() {
  return (
    <InfoPage eyebrow="Support" title="Help / FAQ" description="Answers to common questions about trust, matching, and privacy.">
      {faqs.map((faq) => (
        <Card key={faq.q}>
          <h2 className="text-base font-semibold">{faq.q}</h2>
          <p className="mt-2 text-sm text-coffee/75">{faq.a}</p>
        </Card>
      ))}
    </InfoPage>
  );
}
