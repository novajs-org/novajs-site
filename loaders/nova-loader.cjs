// Compiles NovaJS files inside the Next.js build.
// *.nova.tsx  a NovaJS component.
// *.demo.tsx  the same, plus a call at every line that runs, and the source as tokens.
//             The page shows that source, so the code on screen is the code running.
// *.snippet.txt  code that is only shown, as the same tokens.
const babel = require("@babel/core");
const { parse } = require("@babel/parser");

const PRAGMA = /^\/\*\* @jsxImportSource .*\*\/\n/;

function traceLines({ types: t }) {
  const ran = (line, body) =>
    t.callExpression(t.identifier("__ran"), [
      t.numericLiteral(line),
      ...(body ? [t.booleanLiteral(true)] : [])
    ]);
  const isRead = node => t.isCallExpression(node) || t.isMemberExpression(node) || t.isTemplateLiteral(node);

  return {
    visitor: {
      Program(path) {
        path.unshiftContainer(
          "body",
          t.importDeclaration(
            [t.importSpecifier(t.identifier("__ran"), t.identifier("ran"))],
            t.stringLiteral("../trace")
          )
        );
      },
      FunctionDeclaration(path) {
        path.get("body").unshiftContainer("body", t.expressionStatement(ran(path.node.loc.start.line, true)));
      },
      ArrowFunctionExpression(path) {
        const { body } = path.node;
        if (!body.loc) return;
        const call = ran(body.loc.start.line);
        if (t.isBlockStatement(body)) body.body.unshift(t.expressionStatement(call));
        else path.node.body = t.sequenceExpression([call, body]);
      },
      JSXExpressionContainer(path) {
        const { expression } = path.node;
        if (!expression.loc || !isRead(expression)) return;
        path.node.expression = t.sequenceExpression([ran(expression.loc.start.line), expression]);
      }
    }
  };
}

function kindOf(token) {
  if (token.type === "CommentLine" || token.type === "CommentBlock") return "quiet";
  const { label, keyword } = token.type;
  if (keyword) return "key";
  if (label === "string" || label === "num" || label === "jsxText") return "value";
  if (label === "name" || label === "jsxName") return "name";
  return "quiet";
}

const plain = source => source.split("\n").map(line => (line ? [["name", line]] : []));

function tokenize(source) {
  // Shell commands have no syntax worth marking.
  if (source.startsWith("npm ")) return plain(source);
  const { tokens } = parse(source, { sourceType: "module", plugins: ["jsx", "typescript"], tokens: true, errorRecovery: true });
  const lines = [[]];
  const push = (text, kind) =>
    text.split("\n").forEach((part, i) => {
      if (i) lines.push([]);
      if (part) lines.at(-1).push([kind, part]);
    });
  let at = 0;
  for (const token of tokens) {
    if (token.start < at || token.end === token.start) continue;
    push(source.slice(at, token.start), "quiet");
    push(source.slice(token.start, token.end), kindOf(token));
    at = token.end;
  }
  return lines;
}

module.exports = function novaLoader(input) {
  if (this.resourcePath.endsWith(".snippet.txt")) return `export const lines = ${JSON.stringify(tokenize(input.trimEnd()))};`;
  const done = this.async();
  const demo = this.resourcePath.endsWith(".demo.tsx");
  const source = demo ? input.replace(PRAGMA, "").trimEnd() : input;
  const options = {
    filename: this.resourcePath,
    babelrc: false,
    configFile: false,
    sourceMaps: !demo
  };

  (async () => {
    let code = source;
    if (demo) {
      const traced = await babel.transformAsync(source, {
        ...options,
        parserOpts: { plugins: ["jsx", "typescript"] },
        plugins: [traceLines]
      });
      code = traced.code;
    }
    const result = await babel.transformAsync(code, {
      ...options,
      presets: [[require.resolve("@babel/preset-typescript"), { onlyRemoveTypeImports: true }]],
      plugins: [require.resolve("@nova_js/babel-plugin")]
    });
    const lines = demo ? `\nexport const lines = ${JSON.stringify(tokenize(source))};` : "";
    done(null, result.code + lines, demo ? undefined : result.map);
  })().catch(done);
};
