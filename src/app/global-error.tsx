"use client";

/**
 * Last resort: the layout itself failed, so there is no header, no stylesheet
 * and no way to know the visitor's language. Both languages, inline styles.
 */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  const link = { color: "#1B2A4A", display: "inline-block", padding: 12 };
  return (
    <html lang="en">
      <body
        style={{
          fontFamily: "system-ui, sans-serif",
          lineHeight: 1.5,
          textAlign: "center",
          margin: 0,
          padding: "15vh 24px",
          color: "#1B2A4A",
          background: "#fff",
        }}
      >
        <title>JetSet Travel Cyprus</title>
        <h1>JetSet Travel Cyprus</h1>
        <p>This page did not load. Please try again, or call or message us on WhatsApp.</p>
        <p lang="ru">Страница не загрузилась. Попробуйте ещё раз, позвоните или напишите нам в WhatsApp.</p>
        <p>
          <button type="button" onClick={() => retry()} style={{ font: "inherit", padding: "12px 24px" }}>
            Try again / <span lang="ru">Попробовать ещё раз</span>
          </button>
        </p>
        <p>
          <a href="tel:+35799478073" style={link}>
            +357 99 478 073
          </a>
          <a href="https://wa.me/35799478073" target="_blank" rel="noopener noreferrer" style={link}>
            WhatsApp
          </a>
        </p>
      </body>
    </html>
  );
}
