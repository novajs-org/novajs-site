// Measures the same counter built with NovaJS and with React: node scripts/size.mjs
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import { brotliCompressSync, gzipSync } from "node:zlib";
import babel from "@babel/core";
import { build } from "esbuild";

const require = createRequire(import.meta.url);
const nova = babel.transformSync(
  `import { createSignal } from "@nova_js/core"; import { render } from "@nova_js/web";
   function Counter() { const [count, setCount] = createSignal(0); return <button onClick={() => setCount(n => n + 1)}>{count()}</button>; }
   render(() => <Counter />, document.body);`,
  { filename: "counter.jsx", babelrc: false, configFile: false, plugins: [require.resolve("@nova_js/babel-plugin")] }
).code;
const react = `import { useState, createElement } from "react"; import { createRoot } from "react-dom/client";
  function Counter() { const [count, setCount] = useState(0); return createElement("button", { onClick: () => setCount(n => n + 1) }, count); }
  createRoot(document.body).render(createElement(Counter));`;

const measure = async contents => {
  const { outputFiles } = await build({
    stdin: { contents, resolveDir: process.cwd() }, bundle: true, minify: true, write: false, format: "esm", target: "es2022",
    conditions: ["production", "browser"], define: { "process.env.NODE_ENV": '"production"' }
  });
  const code = outputFiles[0].contents;
  return { minified: code.length, gzip: gzipSync(code).length, brotli: brotliCompressSync(code).length };
};
const version = name => require(`${name}/package.json`).version;
const sizes = {
  measured: new Date().toISOString().slice(0, 10),
  nova: { version: version("@nova_js/core"), ...(await measure(nova)) },
  react: { version: version("react"), ...(await measure(react)) }
};
writeFileSync("components/sizes.json", JSON.stringify(sizes, null, 2) + "\n");
console.log(sizes);
