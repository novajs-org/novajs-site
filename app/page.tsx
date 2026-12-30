import Image from "next/image";
import Link from "next/link";
import { Compare } from "../components/chart";
import { Footer, Header } from "../components/chrome";
import { Code } from "../components/code";
import { Dissolve } from "../components/dissolve";
import { InstallCommand } from "../components/install-command";
import { Island } from "../components/island";
import { Motion } from "../components/motion";
import { JOURNAL, SIZE_CHECKS, boards, caps, measured } from "../components/speed";
import { Words } from "../components/words";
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
          <h2 data-enter><Words>You write components. NovaJS works out what to touch.</Words></h2>
          <ol className="steps" data-scroll="0.46">
            <li style={{ "--i": 0 } as React.CSSProperties}>
              <h3>Write a function</h3>
              <p>A component is a plain function that returns JSX. It runs once, to build its part of the page.</p>
              <Code lines={write.lines} />
            </li>
            <li style={{ "--i": 1 } as React.CSSProperties}>
              <h3>It becomes real elements</h3>
              <p>The compiler turns the JSX into elements, and ties each value to the exact spot that shows it.</p>
              <Code lines={compile.lines} />
            </li>
            <li style={{ "--i": 2 } as React.CSSProperties}>
              <h3>A change goes straight there</h3>
              <p>Set a value from anywhere. Only the spots that read it update, with no re-render and no comparing.</p>
              <Code lines={update.lines} />
            </li>
          </ol>
        </section>

        <section className="section" id="live-code">
          <div className="intro">
            <h2 data-enter><Words>Watch the code run.</Words></h2>
            <p>
              Three small parts of the observatory&apos;s own app. Press a button: the lines that ran light up, and so does the text
              they changed. The code you see is the code that is running.
            </p>
          </div>
          <div className="shutter" data-enter>
            <Island name="liveCode" className="live-island" />
          </div>
        </section>

        <section className="section" id="compare">
          <div className="intro">
            <h2 data-enter><Words>The same sky, built twice.</Words></h2>
            <p>
              Both charts have 96 stars, each its own component. One button changes the same star in both. Violet marks every
              star whose code had to run.
            </p>
          </div>
          <div className="meet" data-scroll="0.6">
            <Compare />
          </div>
          <p className="fine-print">
            This is real React {sizes.react.version}, written the plain way. React also changes only one star on the page. The
            difference is the work it does to find it. In React you can cut that work with <code>memo</code> or the React
            Compiler. In NovaJS there is nothing to cut.
          </p>
        </section>

        <section className="control" id="control" data-scroll="0.7">
          <div className="control-copy">
            <h2 data-enter><Words>Made for screens that never stop moving.</Words></h2>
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
            <h2 data-enter><Words>Waiting, without the flicker.</Words></h2>
            <p>
              This telescope is on a slow line. Point it somewhere else and the old picture stays until the new one is ready.
              Save it, then cut the line and see what happens.
            </p>
          </div>
          <div className="focus" data-enter>
            <Island name="telescope" className="telescope-island" />
          </div>
        </section>

        </div>

        <div className="daybreak" data-scroll="1.1">
          <Dissolve />
          <div className="daybreak-picture">
            <Image src={sunrise} alt="The observatory at sunrise" sizes="(min-width: 1400px) 1280px, 100vw" />
          </div>
        </div>

        <div className="day">
          <section className="section" id="box">
            <div className="intro">
              <h2 data-enter><Words>What comes in the box.</Words></h2>
              <p>Take only the parts you need. Everything is written in TypeScript and made to work together.</p>
            </div>
            <div className="box" data-enter>
              {box.map((item, i) => (
                <details key={item.name} name="box" open={i === 0} style={{ "--i": i } as React.CSSProperties}>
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

          <section className="section" id="speed">
            <div className="intro">
              <h2 data-enter><Words>How fast is it?</Words></h2>
              <p>
                NovaJS is timed against Octane and Vue Vapor, two frameworks built for speed, on the same set of benchmarks.
                Each line shows the time taken, so shorter is better.
              </p>
            </div>
            <div className="boards">
              {boards.map(board => (
                <div className="board" key={board.against} data-enter>
                  <h3>
                    Against {board.against} <span>{board.version}</span>
                  </h3>
                  <div className="lanes" style={{ "--to": board.ratio } as React.CSSProperties}>
                    <p>NovaJS</p>
                    <div className="lane nova-lane" aria-hidden="true">
                      <i />
                    </div>
                    <p>
                      <b data-count={board.ratio.toFixed(2)}>
                        {board.ratio.toFixed(2)}
                      </b>
                    </p>
                    <p>{board.against}</p>
                    <div className="lane" aria-hidden="true">
                      <i />
                    </div>
                    <p>
                      <b data-count="1.00">1.00</b>
                    </p>
                  </div>
                  <p className="board-note">
                    NovaJS took {board.ratio.toFixed(2)} of {board.against}&apos;s time, averaged over {board.suites} benchmarks.
                  </p>
                  <h4>Where NovaJS is still slower</h4>
                  <ul className="slower">
                    {board.slower.map(([name, ratio], i) => (
                      <li key={name} style={{ "--i": i, "--over": (ratio - 1) / 0.63 } as React.CSSProperties}>
                        <code>{name}</code>
                        <i aria-hidden="true" />
                        <span>{ratio.toFixed(2)}×</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <p className="fine-print">
              One run on {measured}, on Octane&apos;s benchmark suite, from the project&apos;s{" "}
              <a href={JOURNAL}>performance journal</a>. The average is a geometric mean. These are small test apps, and your
              app will behave differently.
            </p>
          </section>

          <section className="section" id="size">
            <div className="intro">
              <h2 data-enter><Words>A small thing to carry.</Words></h2>
              <p>One counter, built with each framework, bundled and compressed the same way. This is everything the browser downloads to run it.</p>
            </div>
            <div className="sizes" data-enter>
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
                      <i key={i} style={{ "--i": i } as React.CSSProperties} />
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
            <div className="caps" data-enter>
              <h3>The build fails if these grow</h3>
              <dl>
                {caps.map((cap, i) => (
                  <div key={cap.what} style={{ "--i": i } as React.CSSProperties}>
                    <dt>
                      {cap.size} <span>KB</span>
                    </dt>
                    <dd>{cap.what}</dd>
                  </div>
                ))}
              </dl>
              <p className="fine-print">
                Compressed with Brotli and checked on every change by the project&apos;s own <a href={SIZE_CHECKS}>size checks</a>.
                They use a different build from the test above, so the numbers don&apos;t line up exactly.
              </p>
            </div>
          </section>

          <section className="section fit" id="fit">
            <h2 data-enter><Words>Is it right for you?</Words></h2>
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
              <h2 data-enter><Words>Start today.</Words></h2>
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
            <div className="start-scene" data-enter>
              <Code lines={install.lines} label="Commands to start a project" />
            </div>
          </section>
        </div>
      </main>
      <Footer />
      <Motion />
    </>
  );
}
