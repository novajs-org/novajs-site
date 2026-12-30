# NovaJS site

The NovaJS home page and docs. Next.js builds the pages; every live part is a real NovaJS component.

```sh
npm install
npm run dev        # http://localhost:3100
npm run build      # writes a static site to out/
npm run typecheck
```

![The opening screen](screenshots/home-desktop.webp)

## The idea

The site is one night at an observatory by a lake. It opens at dusk, runs through the night and ends at sunrise. Panels are framed by pictures of the same place, and the demos are parts of the observatory's own app.

**Violet means "this just changed".** The main button is the only exception. Code, icons and the scene stay out of violet.

**Demos are measured, not scripted.** The counters count bindings, component functions and browser mutation records as they happen.

## Where things are

| Path           | What                                                                                  |
| -------------- | ------------------------------------------------------------------------------------- |
| `app/`         | The pages and the stylesheet                                                          |
| `components/`  | React: header, footer, code blocks, the React half of the comparison                  |
| `nova/`        | NovaJS: the opening sky, live code, control room, telescope                           |
| `nova/demos/`  | The components shown in the live code section. Their source is what the page displays |
| `scene/`       | The 3D observatory (Three.js) and its still pictures                                  |
| `snippets/`    | Code that is only shown                                                               |
| `loaders/`     | Compiles NovaJS files inside the Next.js build                                        |

## Scripts

- `node scripts/stills.mjs [name]` retakes the still pictures after a change to the scene. It needs Google Chrome.
- `node scripts/size.mjs` measures the bundle sizes on the home page again.
- `node scripts/mark.mjs` turns the logo into points for the opening screen.

## Publishing

`out/` is a plain static site. Set `SITE_URL` to the final address so share images work, and `BASE=/NovaJS` to publish in a sub-folder.
