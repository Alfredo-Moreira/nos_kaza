// The logo spot: the brand's lockup (src/brand/Logo.tsx). Every place that shows the
// mark goes through here. `ground` adds the baseline clip the landing intro needs.
import { useTranslation } from "react-i18next";
import { Logo } from "../brand/Logo";

export function BrandMark({ className = "", ground = false }: { className?: string; ground?: boolean }) {
  const { t } = useTranslation();
  return (
    <span className={`brand-mark ${className}`.trim()}>
      <Logo title={t("app.title")} ground={ground} />
    </span>
  );
}
