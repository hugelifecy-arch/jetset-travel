/* ------------------------------------------------------------------ */
/*  Client-side reCAPTCHA v3 helper                                    */
/* ------------------------------------------------------------------ */

declare global {
  interface Window {
    grecaptcha?: {
      ready: (cb: () => void) => void;
      execute: (siteKey: string, opts: { action: string }) => Promise<string>;
    };
  }
}

/**
 * www.recaptcha.net is Google's own address for networks where www.google.com
 * does not open: https://developers.google.com/recaptcha/docs/faq
 */
const HOSTS = ["https://www.google.com", "https://www.recaptcha.net"];
const NEXT_HOST_AFTER_MS = 3_000;
/**
 * Longest wait for a token after the visitor pressed Send. Without one the
 * enquiry is normally still delivered, with a mark for the office (see
 * runAntiSpamChecks).
 */
const TOKEN_TIMEOUT_MS = 6_000;

function siteKey(): string | null {
  const key = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
  if (!key || key === "your_recaptcha_site_key") return null;
  return key;
}

let loading: Promise<boolean> | null = null;

/**
 * Load Google's reCAPTCHA v3 script once, on demand.
 *
 * The script used to load on every page and cost ~2 s of main-thread time on
 * a mid-range phone. It now loads when a visitor starts using a form (see
 * RecaptchaOnFormFocus) or, at the latest, when a form is submitted. The
 * second address is asked when the first one fails or stays silent.
 * Resolves true when `window.grecaptcha` is available.
 */
export function loadRecaptcha(): Promise<boolean> {
  const key = siteKey();
  if (!key || typeof document === "undefined") return Promise.resolve(false);
  if (window.grecaptcha) return Promise.resolve(true);
  if (loading) return loading;

  loading = new Promise<boolean>((resolve) => {
    const ask = (index: number) => {
      const script = document.createElement("script");
      let finished = false;

      const finish = () => {
        // Also when this address answers after the next one was asked.
        if (window.grecaptcha) resolve(true);
        if (finished) return;
        finished = true;
        window.clearTimeout(timer);
        if (window.grecaptcha) return;
        script.remove();
        if (index + 1 < HOSTS.length) {
          ask(index + 1);
          return;
        }
        // Allow a later attempt (e.g. at submit) if the network blipped.
        loading = null;
        resolve(false);
      };

      const timer = window.setTimeout(finish, NEXT_HOST_AFTER_MS);
      script.src = `${HOSTS[index]}/recaptcha/api.js?render=${encodeURIComponent(key)}`;
      script.async = true;
      script.onload = finish;
      script.onerror = finish;
      document.head.appendChild(script);
    };
    ask(0);
  });
  return loading;
}

async function requestToken(key: string, action: string): Promise<string | null> {
  if (!window.grecaptcha && !(await loadRecaptcha())) return null;
  return new Promise<string | null>((resolve) => {
    window.grecaptcha!.ready(() => {
      window.grecaptcha!.execute(key, { action }).then(resolve, () => resolve(null));
    });
  });
}

/**
 * Get a reCAPTCHA v3 token for the given action.
 * Returns null when reCAPTCHA is not configured, is blocked, or does not
 * answer in time.
 */
export async function getRecaptchaToken(
  action: string = "submit",
): Promise<string | null> {
  const key = siteKey();
  if (!key) return null;

  return Promise.race([
    requestToken(key, action).catch(() => null),
    new Promise<null>((resolve) => window.setTimeout(() => resolve(null), TOKEN_TIMEOUT_MS)),
  ]);
}
