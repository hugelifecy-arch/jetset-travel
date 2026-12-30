/**
 * Answer to a form that was sent before the page's scripts had loaded, or with
 * scripts blocked: the form tags post here until React takes over. It says that
 * nothing was sent. The posted text is not read, stored or passed on.
 */
const TEXT = {
  en: {
    title: "Your enquiry has not been sent",
    body: "The page had not finished loading. Go back, wait a few seconds and press the button again. Or contact us directly:",
    back: "Go back to the form",
    call: "Call +357 99 478 073",
    email: "Email info@jetset.com.cy",
  },
  ru: {
    title: "Ваш запрос не отправлен",
    body: "Страница не успела загрузиться полностью. Вернитесь назад, подождите несколько секунд и нажмите кнопку ещё раз. Или свяжитесь с нами напрямую:",
    back: "Вернуться к форме",
    call: "Позвонить: +357 99 478 073",
    email: "Написать: info@jetset.com.cy",
  },
};

const STYLE =
  "body{font:18px/1.5 system-ui,sans-serif;color:#0b1d3a;max-width:34rem;margin:0 auto;padding:2rem 1rem;overflow-wrap:anywhere}" +
  "h1{font-size:1.6rem;line-height:1.25}" +
  "a{display:block;margin:.75rem 0;padding:.8rem 1rem;border:1px solid #0b1d3a;border-radius:.75rem;color:inherit;text-decoration:none;font-weight:600}" +
  "a:first-of-type{background:#0b1d3a;color:#fff}";

function notSent(request: Request): Response {
  const lang = new URL(request.url).searchParams.get("lang") === "ru" ? "ru" : "en";
  const t = TEXT[lang];
  const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${t.title}</title><style>${STYLE}</style></head><body><main><h1>${t.title}</h1><p>${t.body}</p><a href="/${lang}/contact" onclick="history.back();return false">${t.back}</a><a href="https://wa.me/35799478073">WhatsApp</a><a href="tel:+35799478073">${t.call}</a><a href="mailto:info@jetset.com.cy">${t.email}</a></main></body></html>`;
  return new Response(html, {
    status: 503,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}

export { notSent as GET, notSent as POST };
