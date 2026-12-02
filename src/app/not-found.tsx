import { ButtonLink } from "@/components/ui/button";
import { InfoPage } from "@/components/layout/info-page";

export default function NotFound() {
  return (
    <InfoPage title="Page not found" description="The page you requested does not exist or is no longer available.">
      <ButtonLink href="/">Return home</ButtonLink>
    </InfoPage>
  );
}
