Personal website project

Static site built with Astro. Content is Markdown in `src/content`.

- `npm run dev` to work locally, `npm run build` to build, `npm run deploy` to publish `dist` to GitHub Pages. The deploy script passes `--nojekyll`: without it GitHub Pages drops the `_astro` folder and the site loses its CSS and fonts.
- `figures/` holds the plot style (`atlas.mplstyle`) and the scripts that generate the illustrative figures and diagrams. Run them from the repo root. `figures/work_figures.py <research-studies dir>` redraws each paper's key figure into `src/assets/works/<work id>.svg`; the homepage feature is selected in `src/lib/catalog.ts`. A work without an SVG can show a screenshot instead: put it in `public/images/works/` and set `image` in its front matter. Extra buttons use the `resources` list described below. New work files and schema changes need a dev server restart with `.astro` cleared. After changing `src/lib/rehype-figures.mjs`, delete `.astro` and `node_modules/.astro` or the dev server keeps serving old post HTML.

## Publishing work

Research and Projects use the same Markdown collection in `src/content/works/`.
The filename determines the permanent `/works/<id>/` address. Leave it alone
when editing a title, topic or category. The original `/works/` address still
lists everything. Writing remains under `/blog/`. Both new indexes show the
complete relevant archive without JavaScript. With JavaScript enabled, readers
can filter Research by subject and Projects by category.

- Start from a similar Markdown file. Set the full `title`, reader-facing
  `short`, `summary`, ISO `date`, `venue`, `type` and `area`. The date controls
  chronology and numbering within each type. Use `url` or `pdfUrl` for the main
  link. Keep the public statement of findings consistent with the source.
- A `publication` needs `authors` as an ordered array of names and `status` set
  to `Preprint`, `Accepted` or `Peer-reviewed`. Add a bare `doi` where assigned.
  Check author order and date on the repository record. The build writes
  citation metadata and `/citations/<id>.bib` from these fields. The subject
  menu picks up each new research area automatically.
- A `patent` needs `inventors` and either `Published application` or
  `Granted patent` in `status`. Use the publication number as the venue.
- A `project` needs a concise `name` and an area from `projectAreas` in
  `src/lib/catalog.ts`. The order there defines section order. Empty categories
  stay hidden. Adding a paper to a software project only requires another
  resource link. If the paper has its own bibliographic record, give it a
  separate publication entry and link the records.
- Optional arrays `topics`, `methods`, `features` and `sample` describe the
  work. Use `tools` for a human-readable software stack. Use `resources` for
  an array of objects with `label` and `url` for papers, datasets, model weights
  or supporting code. `relatedWork` and `relatedWriting` take arrays of
  Markdown file IDs without the extension. The build checks these references.

## Curating the homepage

Edit `home.featured` and the ordered `home.projects` array in
`src/lib/catalog.ts`. The lead can be any work ID. Choose three distinct
projects for the second row. The homepage excludes the lead from the lists
and shows up to three recent papers and essays. A featured SVG takes precedence
over a screenshot. The pitching synergy chart embeds 101 aggregate values
per velocity band in the SVG. Its readout and plotted paths come from the
same series in `figures/work_figures.py`. Keep that export and the chart
coordinates in `src/components/FeaturedFigure.astro` in sync.

The thumbnail diagrams in `src/components/ProjectFigure.astro` use the F1,
hockey and blackjack snapshots at build time. Only the small previews are
sent to homepage visitors. For a new project, start with an `image` and
`figureCaption` or add a dedicated illustration. Run `npm run build` and
`npm run preview`. Check navigation and old links, try the subject and
category filters, open a citation, and test the chosen projects at phone size.

## Interactive work pages

The hockey, Laya and F1 pages use `demo: rink`, `demo: blackjack` and `demo: pitwall` in their work front matter. The components live in `src/components/demos/`. Their anchors are `/works/xg-puck-benchmark/#demo`, `/works/laya-blackjack/#demo` and `/works/f1-tire-degradation/#demo`.

A normal Astro build uses the checked-in snapshots under `src/data/`. The rink ships league totals with the page. Astro generates a small static JSON file for each team under `/data/rink/`. The browser loads a team on first selection and keeps it in memory. Use `npm run preview` after building to serve these assets locally.

### Refresh the snapshots

From the site root, with the source projects as sibling directories and their Python environments installed, run the relevant command.

```bash
../xg-puck-benchmark/.venv/bin/python figures/rink.py ../xg-puck-benchmark/artifacts/app/shots.parquet
HF_HUB_OFFLINE=1 ../laya-blackjack/.venv/bin/python figures/laya_replays.py ../laya-blackjack
python3 figures/pitwall.py ../f1-tire-degradation
```

- The shot map covers the 111,255 held-out regular-season shots from 2024–25. The exporter groups shots by shooting team, shot type and nearest point on a staggered four-foot grid inside the boards. Dot size uses a log scale relative to the busiest location in the current selection. Color represents mean predicted scoring probability. Expected goals sum those predictions. The site stores aggregated counts and probabilities. Source data comes from [MoneyPuck](https://moneypuck.com/data.htm).
- The replay exporter runs the released Laya Blackjack v1 model from `artifacts/checkpoints/released-v1` on five selected single-player deals. Each decision uses the simulator’s public observation. The exact next-hit risk accounts for the dealer’s blackjack check. A visitor’s pick is compared to the recorded action and the next state always follows Laya. The examples illustrate decisions and outcomes. The linked evaluation is the performance benchmark.
- The pit-strategy figure reads 200 posterior draws per circuit from the F1 repo's `explorer/posterior_payload.json`. The exporter keeps the slope, temperature, fresh-tire and weekend-drift draws plus each circuit's race distance, typical track temperature and pit-lane loss. The browser searches every legal one-stop and two-stop plan on posterior means, then compares the best of each across all draws. Stint limits match the paper's simulator. The paper PDF is built in the F1 repo with `paper/build.sh` and copied to `public/pdfs/f1-tire-degradation.pdf`.

If the season, shot categories, checkpoint or table rules change, update the corresponding labels and exporter together. The site never needs a Python service, inference API or model weights at runtime.
