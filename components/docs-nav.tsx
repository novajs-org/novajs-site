"use client";

import { useEffect, useState } from "react";

type Group = { name: string; items: { id: string; title: string }[] };

/** The list of sections beside the docs. It marks the section you are reading. */
export function DocsNav({ groups }: { groups: Group[] }) {
  const [current, setCurrent] = useState(groups[0].items[0].id);

  useEffect(() => {
    const sections = groups.flatMap(group => group.items).map(item => document.getElementById(item.id)!);
    const find = () => {
      // The last section whose heading has passed the top third of the screen.
      let now = sections[0];
      for (const section of sections) if (section.getBoundingClientRect().top < innerHeight * 0.34) now = section;
      setCurrent(now.id);
    };
    find();
    addEventListener("scroll", find, { passive: true });
    return () => removeEventListener("scroll", find);
  }, [groups]);

  return (
    <nav aria-label="On this page">
      <div>
        {groups.map(group => (
          <section key={group.name}>
            <h2>{group.name}</h2>
            <ul>
              {group.items.map(item => (
                <li key={item.id}>
                  <a href={`#${item.id}`} aria-current={current === item.id ? "location" : undefined}>
                    {item.title}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </nav>
  );
}
