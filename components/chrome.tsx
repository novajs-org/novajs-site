import Image from "next/image";
import Link from "next/link";
import logo from "./logo.png";
import { CHEATSHEET, EXAMPLES, NPM, REPO } from "./links";

export function Header() {
  return (
    <header className="top">
      <Link className="brand" href="/" aria-label="NovaJS home">
        <Image src={logo} alt="" width={42} height={42} priority />
        <span>novaJS</span>
      </Link>
      <nav aria-label="Main">
        <Link href="/#live-code">Demos</Link>
        <Link href="/docs">Docs</Link>
        <a href={REPO}>GitHub</a>
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="foot day">
      <p>
        NovaJS is open source under the MIT license. Every live part of this site is a NovaJS component, inside a page
        built with Next.js.
      </p>
      <nav aria-label="Footer">
        <Link href="/docs">Docs</Link>
        <a href={CHEATSHEET}>Cheatsheet</a>
        <a href={EXAMPLES}>Examples</a>
        <a href={NPM}>npm</a>
        <a href={REPO}>GitHub</a>
      </nav>
    </footer>
  );
}
