import type { Metadata } from "next";
import Image from "next/image";
import type { ReactNode } from "react";
import { Footer, Header } from "../../components/chrome";
import { Code } from "../../components/code";
import { DocsNav } from "../../components/docs-nav";
import { CHEATSHEET, EXAMPLES, REPO, STACKBLITZ } from "../../components/links";
import morning from "../../scene/stills/sunrise.webp";
import * as actionCode from "../../snippets/action.snippet.txt";
import * as asyncCode from "../../snippets/async.snippet.txt";
import * as classes from "../../snippets/classes.snippet.txt";
import * as context from "../../snippets/context.snippet.txt";
import * as effect from "../../snippets/effect.snippet.txt";
import * as existing from "../../snippets/existing.snippet.txt";
import * as first from "../../snippets/first.snippet.txt";
import * as install from "../../snippets/install.snippet.txt";
import * as list from "../../snippets/list.snippet.txt";
import * as props from "../../snippets/props.snippet.txt";
import * as router from "../../snippets/router.snippet.txt";
import * as state from "../../snippets/state.snippet.txt";

export const metadata: Metadata = {
  title: "Get started with NovaJS",
  description:
    "Install NovaJS, write your first component, and learn signals, props, effects, lists, async data, saving and routing on one page."
};

type Section = { id: string; group: string; title: string; body: ReactNode; code: (typeof first)["lines"] };

const sections: Section[] = [
  {
    id: "new-app",
    group: "Set up",
    title: "Create an app",
    body: (
      <p>
        Run these in a terminal. To try it without installing anything, <a href={STACKBLITZ}>open the starter in StackBlitz</a>. The first load can take a minute or two.
      </p>
    ),
    code: install.lines
  },
  {
    id: "existing-app",
    group: "Set up",
    title: "Add it to a Vite project",
    body: (
      <p>
        Install the packages and add the plugin. In <code>tsconfig.json</code>, set <code>jsx</code> to <code>preserve</code> and <code>jsxImportSource</code> to <code>@nova_js/web</code>.
      </p>
    ),
    code: existing.lines
  },
  {
    id: "component",
    group: "The basics",
    title: "Write a component",
    body: (
      <p>
        A component is a function that runs once. <code>createSignal</code> gives you a function to read a value and a function to set it. Call the reader, <code>count()</code>, where the value should appear.
      </p>
    ),
    code: first.lines
  },
  {
    id: "props",
    group: "The basics",
    title: "Pass props",
    body: (
      <p>
        Pass values, and read them from <code>props</code> where you use them. Don&apos;t pull them apart at the top of the function: that reads each value once, so it never updates.
      </p>
    ),
    code: props.lines
  },
  {
    id: "state",
    group: "The basics",
    title: "Hold state",
    body: (
      <p>
        Use a signal for one value, a memo for a value worked out from others, and a store for objects and lists. A store&apos;s setter gives you a draft that you can change directly.
      </p>
    ),
    code: state.lines
  },
  {
    id: "effects",
    group: "The basics",
    title: "Do something when a value changes",
    body: (
      <p>
        <code>createEffect</code> takes two functions: one reads the values, the other does the work. For setup that runs once, use <code>onSettled</code> and return a function that cleans up.
      </p>
    ),
    code: effect.lines
  },
  {
    id: "lists",
    group: "The basics",
    title: "Show lists and conditions",
    body: (
      <p>
        <code>For</code> keeps each row&apos;s elements as the list changes. <code>Show</code> gives its child a function to read the value it checked.
      </p>
    ),
    code: list.lines
  },
  {
    id: "classes",
    group: "The basics",
    title: "Set classes and read inputs",
    body: (
      <p>
        Give <code>class</code> a list: plain names stay on, and an object turns names on and off. For a text field, keep what is being typed in its own signal and hand it over when the person is done.
      </p>
    ),
    code: classes.lines
  },
  {
    id: "async",
    group: "Data and pages",
    title: "Load data",
    body: (
      <p>
        Return a promise from a memo and read it as usual. <code>Loading</code> covers the first wait. After that, the old answer stays on screen until the new one arrives. <code>Errored</code> catches failures and hands you a way to retry.
      </p>
    ),
    code: asyncCode.lines
  },
  {
    id: "saving",
    group: "Data and pages",
    title: "Save changes",
    body: (
      <p>
        An <code>action</code> does work that takes time. Write the result you expect first and it shows at once. If the work fails, the page goes back to what it was.
      </p>
    ),
    code: actionCode.lines
  },
  {
    id: "context",
    group: "Data and pages",
    title: "Share state",
    body: (
      <p>
        Context hands a value to everything inside a component without passing it through each one. The context itself is the provider. Create the state inside a component, so a server-rendered app makes a fresh copy for each visitor.
      </p>
    ),
    code: context.lines
  },
  {
    id: "pages",
    group: "Data and pages",
    title: "Add pages",
    body: (
      <p>
        <code>@nova_js/router</code> takes routes as plain objects. <code>paths</code> builds every link for you, and TypeScript tells you when one is wrong.
      </p>
    ),
    code: router.lines
  }
];

const fromReact: [react: string, nova: string, note: string][] = [
  ["useState", "createSignal", "Call the reader to get the value: count()."],
  ["useMemo", "createMemo", "No dependency list. It tracks what it reads."],
  ["useEffect", "createEffect, onSettled", "createEffect takes two functions. onSettled is for setup that runs once."],
  ["useRef", "ref={el => ...}", "A ref is a function that receives the element."],
  ["<Ctx.Provider value>", "<Ctx value>", "The context is its own provider."],
  ["<Suspense>", "<Loading>", "After the first load, old content stays while new data arrives."],
  ["Error boundary", "<Errored>", "Its fallback gets the error and a function to retry."],
  ["list.map() with key", "<For each>", "Rows are matched by the item itself."],
  ["className", "class", "Takes a string, a list or an object."],
  ["memo, useCallback", "Not needed", "Components run once, so there is nothing to skip."]
];

const mistakes: [wrong: string, right: string, why: string][] = [
  ["function Star({ name })", "function Star(props)", "Taking props apart reads each value once, so it never updates. Read props.name where you use it."],
  ["<Star size={size} />", "<Star size={size()} />", "Props are values. Call the reader when you pass one."],
  ["const n = count(); at the top", "{count()} in the JSX", "The component body runs once. Read values in JSX, a memo or an effect."],
  ["createEffect(() => { ... })", "createEffect(read, work)", "Effects take two functions: one reads the values, one does the work."],
  ["setCount(1); count() is 1", "setCount(1); flush(); count()", "A change shows after the current task. Call flush() when you need it now."],
  ["Setting a signal inside a memo", "Set it in a handler or onSettled", "Writes belong where something happened, not where values are worked out."],
  ["\"star \" + (on ? \"bright\" : \"\")", "[\"star\", { bright: on }]", "Let class put the names together."]
];

const groups = ["Set up", "The basics", "Data and pages"].map(name => ({
  name,
  items: sections.filter(section => section.group === name).map(({ id, title }) => ({ id, title }))
}));
groups.push({
  name: "Reference",
  items: [
    { id: "from-react", title: "Coming from React" },
    { id: "mistakes", title: "Common mistakes" },
    { id: "next", title: "Where to go next" }
  ]
});

export default function Docs() {
  return (
    <div className="docs">
      <a className="skip" href="#new-app">
        Skip to content
      </a>
      <Header />
      <div className="docs-banner">
        <Image src={morning} alt="" sizes="100vw" priority />
      </div>
      <main className="day docs-body">
        <DocsNav groups={groups} />
        <article>
          <h1>Get started</h1>
          <p className="docs-lead">Everything you need to build a first app, on one page.</p>
          {sections.map(section => (
            <section key={section.id} id={section.id}>
              <h2>{section.title}</h2>
              {section.body}
              <Code lines={section.code} label={section.title} copy />
            </section>
          ))}
          <section id="from-react">
            <h2>Coming from React</h2>
            <p>Most of what you know carries over. These are the names that change.</p>
            <table className="docs-table">
              <thead>
                <tr>
                  <th>In React</th>
                  <th>In NovaJS</th>
                  <th>What to know</th>
                </tr>
              </thead>
              <tbody>
                {fromReact.map(([react, nova, note]) => (
                  <tr key={react}>
                    <td>
                      <code>{react}</code>
                    </td>
                    <td>
                      <code>{nova}</code>
                    </td>
                    <td>{note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <section id="mistakes">
            <h2>Common mistakes</h2>
            <p>NovaJS warns about most of these while you develop. They are the ones people meet first.</p>
            <table className="docs-table">
              <thead>
                <tr>
                  <th>Instead of</th>
                  <th>Write</th>
                  <th>Why</th>
                </tr>
              </thead>
              <tbody>
                {mistakes.map(([wrong, right, why]) => (
                  <tr key={wrong}>
                    <td>
                      <code>{wrong}</code>
                    </td>
                    <td>
                      <code>{right}</code>
                    </td>
                    <td>{why}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <section id="next">
            <h2>Where to go next</h2>
            <p>
              The <a href={CHEATSHEET}>cheatsheet</a> covers the whole API. The <a href={EXAMPLES}>example apps</a> show it in use, and questions are welcome on <a href={`${REPO}/issues`}>GitHub</a>.
            </p>
          </section>
        </article>
      </main>
      <Footer />
    </div>
  );
}
