"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Shown inside the normal header and footer when a page breaks. It brings its
 * own two texts so that it does not depend on anything that may have failed.
 */
export default function PageError({ error, retry }: { error: unknown; retry: () => void }) {
  const ru = /^\/ru(\/|$)/.test(usePathname());

  useEffect(() => {
    window.scrollTo(0, 0);
    console.error(error);
  }, [error]);

  const secondary =
    "inline-flex min-h-[44px] items-center rounded-full border border-brand-navy/30 px-6 py-2.5 font-semibold text-brand-navy transition-colors hover:bg-brand-light";

  return (
    <section role="alert" className="mx-auto max-w-2xl px-4 py-24 text-center">
      <h1 className="font-display text-3xl font-bold text-brand-navy">
        {ru ? "Страница не загрузилась" : "This page did not load"}
      </h1>
      <p className="mt-4 text-brand-navy/80">
        {ru
          ? "Попробуйте ещё раз или напишите нам — мы ответим и поможем с поездкой."
          : "Please try again, or contact us directly and we will help with your trip."}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className="inline-flex min-h-[44px] items-center rounded-full bg-brand-navy px-6 py-2.5 font-semibold text-white transition-colors hover:bg-brand-navy/90"
        >
          {ru ? "Попробовать ещё раз" : "Try again"}
        </button>
        <a href="https://wa.me/35799478073" target="_blank" rel="noopener noreferrer" className={secondary}>
          WhatsApp
        </a>
        <a href="tel:+35799478073" className={secondary}>
          +357 99 478 073
        </a>
      </div>
    </section>
  );
}
