import { InfoPage } from "@/components/layout/info-page";

export const metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <InfoPage title="Contact the platform team" description="Support channels are not staffed in this scaffold.">
      <div className="surface p-6">
        <p className="eyebrow">Before launch</p>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-coffee/75">
          Publish monitored support email addresses, a report-a-job path, and an appeal process for moderation
          decisions. Do not publish an address nobody is assigned to monitor.
        </p>
      </div>
    </InfoPage>
  );
}
