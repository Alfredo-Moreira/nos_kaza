// The logo spot: the brand's lockup (src/brand/Logo.tsx). Every place that shows the
// mark goes through here.
import { useTranslation } from "react-i18next";
import { Logo } from "../brand/Logo";

export function BrandMark({ className = "" }: { className?: string }) {
  const { t } = useTranslation();
  return (
    <span className={`brand-mark ${className}`.trim()}>
      <Logo title={t("app.title")} />
    </span>
  );
}
