import type { Metadata } from "next";
import Image from "next/image";
import type { ReactNode } from "react";
import { Footer, Header } from "../../components/chrome";
import { Code } from "../../components/code";
import { CHEATSHEET, EXAMPLES, REPO, STACKBLITZ } from "../../components/links";
import morning from "../../scene/stills/sunrise.webp";
import * as asyncCode from "../../snippets/async.snippet.txt";
import * as effect from "../../snippets/effect.snippet.txt";
import * as existing from "../../snippets/existing.snippet.txt";
import * as first from "../../snippets/first.snippet.txt";
import * as install from "../../snippets/install.snippet.txt";
import * as list from "../../snippets/list.snippet.txt";
import * as props from "../../snippets/props.snippet.txt";
import * as state from "../../snippets/state.snippet.txt";

export const metadata: Metadata = {
  title: "Get started with NovaJS",
  description: "Install NovaJS, write your first component, and learn signals, props, effects, lists and async data on one page."
};

const sections: { id: string; title: string; body: ReactNode; code: (typeof first)["lines"] }[] = [
  {
    id: "new-app",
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
    title: "Show lists and conditions",
    body: (
      <p>
        <code>For</code> keeps each row&apos;s elements as the list changes. <code>Show</code> gives its child a function to read the value it checked.
      </p>
    ),
    code: list.lines
  },
  {
    id: "async",
    title: "Load data",
    body: (
      <p>
        Return a promise from a memo and read it as usual. <code>Loading</code> covers the first wait. After that, the old answer stays on screen until the new one arrives. <code>Errored</code> catches failures and hands you a way to retry.
      </p>
    ),
    code: asyncCode.lines
  }
];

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
        <nav aria-label="On this page">
          <ul>
            {sections.map(section => (
              <li key={section.id}>
                <a href={`#${section.id}`}>{section.title}</a>
              </li>
            ))}
          </ul>
        </nav>
        <article>
          <h1>Get started</h1>
          <p className="docs-lead">Everything you need to build a first app, on one page.</p>
          {sections.map(section => (
            <section key={section.id} id={section.id}>
              <h2>{section.title}</h2>
              {section.body}
              <Code lines={section.code} label={section.title} />
            </section>
          ))}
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
