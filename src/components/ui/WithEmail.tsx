import { brand } from "@/lib/site";
import { TextLink } from "@/components/ui/TextLink";

/** A line of copy whose `{email}` is the company's address as a link (`brand.email`). `href` opens the message with words already in it. */
export function WithEmail({ text, href = `mailto:${brand.email}` }: { text: string; href?: string }) {
  const [before, after = ""] = text.split("{email}");
  return (
    <>
      {before}
      <TextLink href={href} className="[overflow-wrap:anywhere]">
        {brand.email}
      </TextLink>
      {after}
    </>
  );
}
