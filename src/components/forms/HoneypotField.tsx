import type { Ref } from "react";

/**
 * Hidden box for robots, the same in every enquiry form. People and screen
 * readers never meet it. Its name means nothing to a browser's address book,
 * and the data attributes ask password managers to leave it empty. The label
 * is for Chrome: without one it takes the text of the whole form as the label,
 * finds "Email" in it and puts the visitor's saved address into this box. The
 * server gets the value as `website` (see runAntiSpamChecks).
 */
export default function HoneypotField({ ref }: { ref: Ref<HTMLInputElement> }) {
  return (
    <div className="absolute -left-[9999px] h-0 overflow-hidden opacity-0" aria-hidden="true">
      <input
        ref={ref}
        type="text"
        name="hp_field_7"
        aria-label="Leave this box empty"
        tabIndex={-1}
        autoComplete="off"
        data-1p-ignore=""
        data-lpignore="true"
        data-bwignore=""
        data-form-type="other"
        data-protonpass-ignore=""
      />
    </div>
  );
}
