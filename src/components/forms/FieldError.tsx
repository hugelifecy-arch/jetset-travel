type Problem = { message?: string } | undefined;

/** The reason under a box. Give the box itself fieldAria() with the same id. */
export function FieldError({
  id,
  error,
  className = "mt-1.5 text-sm text-red-700",
}: {
  id: string;
  error: Problem;
  className?: string;
}) {
  if (!error) return null;
  return <p id={`${id}-error`} role="alert" className={className}>{error.message}</p>;
}

/** Tells screen readers that a box is wrong and which texts under it belong to it. */
export function fieldAria(id: string, error: Problem, helpId?: string) {
  return {
    "aria-invalid": error ? true : undefined,
    "aria-describedby": [helpId, error && `${id}-error`].filter(Boolean).join(" ") || undefined,
  };
}
