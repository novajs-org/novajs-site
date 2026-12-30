import Image from "next/image";
import Link from "next/link";
import { Compare } from "../components/chart";
import { Footer, Header } from "../components/chrome";
import { Code } from "../components/code";
import { InstallCommand } from "../components/install-command";
import { Island } from "../components/island";
import { EXAMPLES, GAME, REPO, STACKBLITZ } from "../components/links";
import sizes from "../components/sizes.json";
import openingTall from "../scene/stills/opening-tall.webp";
import openingWide from "../scene/stills/opening-wide.webp";
import sunrise from "../scene/stills/sunrise.webp";
import * as asyncCode from "../snippets/async.snippet.txt";
import * as compile from "../snippets/compile.snippet.txt";
import * as compiler from "../snippets/compiler.snippet.txt";
import * as element from "../snippets/element.snippet.txt";
import * as install from "../snippets/install.snippet.txt";
import * as loop from "../snippets/loop.snippet.txt";
import * as router from "../snippets/router.snippet.txt";
import * as server from "../snippets/server.snippet.txt";
import * as state from "../snippets/state.snippet.txt";
import * as update from "../snippets/update.snippet.txt";
import * as write from "../snippets/write.snippet.txt";

const box = [
  {
    name: "State that finds its own readers",
    text: "Signals hold one value, memos work a value out from others, and stores hold whole objects and lists. Each remembers who reads it, so there are no dependency lists to keep.",
    from: "@nova_js/core",
    code: state
  },
  {
    name: "Async data",
    text: "Return a promise from any memo and read it like a normal value. Loading and Errored decide what people see while it is on its way or when it fails.",
    from: "@nova_js/core",
    code: asyncCode
  },
  {
    name: "A typed router",
    text: "Routes are plain objects. Links are ordinary anchors, and TypeScript checks every path you build.",
    from: "@nova_js/router",
    code: router
  },
  {
    name: "Server rendering and server functions",
    text: "Stream a page from the server and pick it up in the browser. Mark a function \"use server\" and call it like any other. Server functions are still marked experimental.",
    from: "@nova_js/vite-plugin",
    code: server
  },
  {
    name: "A compiler written in Rust",
    text: "It turns JSX into code that creates real elements. The Vite plugin runs it for you, and there is a Babel version for other build tools.",
    from: "@nova_js/compiler",
    code: compiler
  },
  {
    name: "Components that work anywhere",
    text: "Publish a component as a custom element and use it in plain HTML or in another framework.",
    from: "@nova_js/element",
    code: element
  }
];

const kb = (bytes: number) => (bytes / 1000).toFixed(1);

export default function Home() {
  return (
    <>
      <a className="skip" href="#what">
        Skip to content
      </a>
      <Header />
      <main>
        <section className="hero-track">
          <div className="hero" data-hero>
            <picture className="hero-still">
              <source media="(max-aspect-ratio: 1/1)" srcSet={openingTall.src} />
              <img src={openingWide.src} alt="" fetchPriority="high" />
            </picture>
            <div className="hero-copy">
              <h1>
                <span>Change one thing.</span> <span>Update one thing.</span>
              </h1>
              <p>NovaJS is a framework for building web interfaces. When something changes, it updates that part of the page and leaves the rest alone.</p>
              <div className="hero-actions">
                <a className="main-button" href={STACKBLITZ}>
                  Open in StackBlitz
                </a>
                <InstallCommand />
              </div>
            </div>
            <Island name="opening" className="opening" />
          </div>
        </section>

        <div className="night">
        <section className="section what" id="what">
          <h2>You write components. NovaJS works out what to touch.</h2>
          <ol className="steps">
            <li>
              <h3>Write a function</h3>
              <p>A component is a plain function that returns JSX. It runs once, to build its part of the page.</p>
              <Code lines={write.lines} />
            </li>
            <li>
              <h3>It becomes real elements</h3>
              <p>The compiler turns the JSX into elements, and ties each value to the exact spot that shows it.</p>
              <Code lines={compile.lines} />
            </li>
            <li>
              <h3>A change goes straight there</h3>
              <p>Set a value from anywhere. Only the spots that read it update, with no re-render and no comparing.</p>
              <Code lines={update.lines} />
            </li>
          </ol>
        </section>

        <section className="section" id="live-code">
          <div className="intro">
            <h2>Watch the code run.</h2>
            <p>
              Three small parts of the observatory&apos;s own app. Press a button: the lines that ran light up, and so does the text
              they changed. The code you see is the code that is running.
            </p>
          </div>
          <Island name="liveCode" className="live-island" />
        </section>

        <section className="section" id="compare">
          <div className="intro">
            <h2>The same sky, built twice.</h2>
            <p>
              Both charts have 96 stars, each its own component. One button changes the same star in both. Violet marks every
              star whose code had to run.
            </p>
          </div>
          <Compare />
          <p className="fine-print">
            This is real React {sizes.react.version}, written the plain way. React also changes only one star on the page. The
            difference is the work it does to find it. In React you can cut that work with <code>memo</code> or the React
            Compiler. In NovaJS there is nothing to cut.
          </p>
        </section>

        <section className="control" id="control">
          <div className="control-copy">
            <h2>Made for screens that never stop moving.</h2>
            <p>
              The 3D scene draws itself many times a second. The panel is NovaJS, and it does nothing until you touch it. That
              makes it a good fit for games, editors and dashboards.
            </p>
          </div>
          <Island name="control" className="control-island" />
        </section>

        <section className="section control-more">
          <div>
            <h3>The two meet at one function</h3>
            <p>A setter is a plain function, so a game loop or a socket can call it without knowing about components.</p>
            <p>
              <a href={GAME}>Play Gullstone Light</a>, a 3D lighthouse game with its menus and controls built in NovaJS.
            </p>
          </div>
          <Code lines={loop.lines} />
        </section>

        <section className="section" id="waiting">
          <div className="intro">
            <h2>Waiting, without the flicker.</h2>
            <p>
              This telescope is on a slow line. Point it somewhere else and the old picture stays until the new one is ready.
              Save it, then cut the line and see what happens.
            </p>
          </div>
          <Island name="telescope" className="telescope-island" />
        </section>

        </div>

        <div className="daybreak">
          <Image src={sunrise} alt="The observatory at sunrise" sizes="100vw" />
        </div>

        <div className="day">
          <section className="section" id="box">
            <div className="intro">
              <h2>What comes in the box.</h2>
              <p>Take only the parts you need. Everything is written in TypeScript and made to work together.</p>
            </div>
            <div className="box">
              {box.map((item, i) => (
                <details key={item.name} name="box" open={i === 0}>
                  <summary>
                    <h3>{item.name}</h3>
                    <code>{item.from}</code>
                    <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
                      <path d="M4 7.5l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </summary>
                  <div className="box-body">
                    <p>{item.text}</p>
                    <Code lines={item.code.lines} label={`Example: ${item.name}`} />
                  </div>
                </details>
              ))}
            </div>
          </section>

          <section className="section" id="size">
            <div className="intro">
              <h2>A small thing to carry.</h2>
              <p>One counter, built with each framework, bundled and compressed the same way. This is everything the browser downloads to run it.</p>
            </div>
            <div className="sizes">
              {[
                { name: "NovaJS", ...sizes.nova },
                { name: "React", ...sizes.react }
              ].map(item => (
                <div className="size" key={item.name}>
                  <p>
                    {item.name} {item.version}
                  </p>
                  <div className="size-dots" aria-hidden="true">
                    {Array.from({ length: Math.round(item.gzip / 500) }, (_, i) => (
                      <i key={i} />
                    ))}
                  </div>
                  <p>
                    <b>{kb(item.gzip)} kB</b> gzipped
                  </p>
                </div>
              ))}
            </div>
            <p className="fine-print">
              Each dot is half a kilobyte. Measured on {sizes.measured} with esbuild. Real apps add their own code on top, and size alone doesn&apos;t make a site fast.
            </p>
          </section>

          <section className="section fit" id="fit">
            <h2>Is it right for you?</h2>
            <div>
              <h3>A good fit</h3>
              <ul>
                <li>Pages where small things change often: dashboards, editors, live data.</li>
                <li>Interfaces on top of a game, a canvas or a 3D scene.</li>
                <li>People who know JSX and are tired of managing re-renders.</li>
                <li>Projects that care how much code they send.</li>
              </ul>
            </div>
            <div>
              <h3>Not yet</h3>
              <ul>
                <li>You need a large choice of ready-made components. NovaJS is new, and its ecosystem is small.</li>
                <li>You depend on React libraries. They don&apos;t run in NovaJS.</li>
                <li>You support old browsers. It targets the last two years of Chrome, Edge, Firefox and Safari.</li>
              </ul>
            </div>
          </section>

          <section className="section start" id="start">
            <div>
              <h2>Start today.</h2>
              <p>You need Node.js. The starter comes with signals, a store and async data already wired up.</p>
              <div className="hero-actions">
                <a className="main-button" href={STACKBLITZ}>
                  Open in StackBlitz
                </a>
                <Link className="plain-button" href="/docs">
                  Read the docs
                </Link>
              </div>
              <p className="start-links">
                Or look through the <a href={EXAMPLES}>example apps</a> and the <a href={REPO}>source</a>.
              </p>
            </div>
            <div className="start-scene">
              <Code lines={install.lines} label="Commands to start a project" />
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
