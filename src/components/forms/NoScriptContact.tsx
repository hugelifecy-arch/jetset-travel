import { useTranslations } from "next-intl";

/** Where a form is drawn by scripts only: how to reach the office without them. */
export default function NoScriptContact({ className }: { className?: string }) {
  const t = useTranslations("forms");
  return (
    <noscript>
      <p className={className}>
        {t.rich("noScript", {
          phone: (text) => <a href="tel:+35799478073" className="whitespace-nowrap underline">{text}</a>,
          whatsapp: (text) => (
            <a href="https://wa.me/35799478073" target="_blank" rel="noopener noreferrer" className="underline">
              {text}
            </a>
          ),
          email: (text) => <a href="mailto:info@jetset.com.cy" className="underline">{text}</a>,
        })}
      </p>
    </noscript>
  );
}
