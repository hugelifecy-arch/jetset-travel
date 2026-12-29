/**
 * The enquiry forms must survive a page translated by the browser.
 *
 * What this guards against: Chrome's translation puts every text node into
 * <font><font>…</font></font>. React still looks for its own text node in the
 * old place, so removing it fails ("The node to be removed is not a child of
 * this node") and the visitor sees an error page instead of the form or the
 * thank-you. The submit buttons did this when they changed from "Submit" to
 * "Submitting…".
 *
 * Text that comes and goes therefore needs an element of its own:
 * <span>{t("submit")}</span>. React then removes the span, with whatever the
 * browser made of the text inside. (When one text beside an icon replaces
 * another, nothing fails, but the visitor keeps seeing the old one.) One case is
 * safe without a span: a text that is the only child of its element, as in
 * <button>{busy ? "…" : "Send"}</button>, because React then replaces the whole
 * content of the element.
 *
 * There is no browser here, so the test reads the JSX of each form.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

/** JSX children without comments and line breaks. */
const childrenOf = (node) =>
  node.children.filter((child) =>
    ts.isJsxText(child) ? !child.containsOnlyTriviaWhiteSpaces : !ts.isJsxExpression(child) || child.expression,
  );

const isElement = (node) => ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node);
const LOGICAL = [ts.SyntaxKind.AmpersandAmpersandToken, ts.SyntaxKind.BarBarToken, ts.SyntaxKind.QuestionQuestionToken];
const NOTHING = [ts.SyntaxKind.NullKeyword, ts.SyntaxKind.FalseKeyword, ts.SyntaxKind.TrueKeyword];
const isNothing = (node) => NOTHING.includes(node.kind) || (ts.isIdentifier(node) && node.text === "undefined");

/** What a conditional expression can show; null when it is not a conditional. */
function branches(node) {
  if (ts.isParenthesizedExpression(node)) return branches(node.expression);
  const parts = ts.isConditionalExpression(node)
    ? [node.whenTrue, node.whenFalse]
    : ts.isBinaryExpression(node) && LOGICAL.includes(node.operatorToken.kind)
      ? [node.right]
      : null;
  return parts?.flatMap((part) => {
    while (ts.isParenthesizedExpression(part)) part = part.expression;
    return branches(part) ?? [part];
  });
}

/** Texts that React adds or removes on their own, as source code. */
function looseTexts(code, file = "form.tsx") {
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found = [];
  const report = (node) => found.push(node.getText(source).trim());

  const textsInFragment = (fragment) => {
    for (const child of childrenOf(fragment)) {
      if (ts.isJsxText(child)) report(child);
      else if (ts.isJsxFragment(child)) textsInFragment(child);
      else if (ts.isJsxExpression(child) && !branches(child.expression)) report(child.expression);
    }
  };

  const visit = (node) => {
    if (ts.isJsxElement(node) || ts.isJsxFragment(node)) {
      const children = childrenOf(node);
      const onlyChild = ts.isJsxElement(node) && children.length === 1;
      for (const child of children) {
        if (!ts.isJsxExpression(child)) continue;
        for (const branch of branches(child.expression) ?? []) {
          if (ts.isJsxFragment(branch)) textsInFragment(branch);
          else if (!isElement(branch) && !isNothing(branch) && !onlyChild) report(branch);
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

describe("the check itself", () => {
  const button = (content) => looseTexts(`const a = <button>${content}</button>;`);

  it("finds a text beside an icon that comes and goes", () => {
    assert.deepEqual(button('{busy ? t("busy") : <>{t("send")}<Icon /></>}'), ['t("send")']);
    assert.deepEqual(button('{busy ? <><Icon />{t("busy")}</> : t("send")}'), ['t("busy")']);
    assert.deepEqual(button("{busy ? <Icon /> : <>Send<Icon /></>}"), ["Send"]);
  });

  it("finds a changing text that is not the only child", () => {
    assert.deepEqual(button('<Icon />{busy ? t("busy") : t("send")}'), ['t("busy")', 't("send")']);
    assert.deepEqual(button('<Icon />{busy && t("busy")}'), ['t("busy")']);
    assert.deepEqual(button('{busy ? <>{t("busy")}</> : <Icon />}'), ['t("busy")']);
  });

  it("accepts a text in its own element or alone in its element", () => {
    assert.deepEqual(button('{busy ? <span>{t("busy")}</span> : <><span>{t("send")}</span><Icon /></>}'), []);
    assert.deepEqual(button('{busy ? t("busy") : t("send")}'), []);
    assert.deepEqual(button('{t("send")}<Icon />{error && <p>{error}</p>}'), []);
  });
});

describe("enquiry forms on a translated page", () => {
  const src = join(fileURLToPath(new URL(".", import.meta.url)), "..", "src");
  const forms = readdirSync(src, { recursive: true })
    .map(String)
    .filter((file) => file.endsWith(".tsx"))
    .map((file) => [file, readFileSync(join(src, file), "utf8")])
    .filter(([, code]) => /fetch\("\/api\/(contact|quote|cruise-enquiry|private-enquiry)"/.test(code));

  it("finds all eight forms", () => assert.equal(forms.length, 8, forms.map(([file]) => file).join(", ")));

  for (const [file, code] of forms) {
    it(`${file}: changing texts have an element of their own`, () => {
      assert.deepEqual(looseTexts(code, file), [], "put each of these texts in its own <span>");
    });
  }
});
