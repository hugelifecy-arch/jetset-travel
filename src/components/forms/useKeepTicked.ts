import { useEffect, useState } from "react";

/**
 * Keeps the radio buttons that a visitor ticked before the page's scripts had
 * loaded. Text boxes and lists keep their answers by themselves, but
 * react-hook-form clears a ticked button when it takes over the group. The
 * choice is read before that and set again afterwards.
 */
export function useKeepTicked<Name extends string>(
  formId: string,
  names: readonly Name[],
  setValue: (name: Name, value: string) => void,
): void {
  const [ticked] = useState(() => {
    const form = typeof document === "undefined" ? null : document.getElementById(formId);
    return names.map((name) => form?.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`)?.value);
  });
  useEffect(() => {
    names.forEach((name, i) => {
      if (ticked[i]) setValue(name, ticked[i]);
    });
    // Once, right after the form was taken over.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
