# Hypothesis Explorer

Biotic resistance is a hypothesis from invasion biology: the more species live in a place, the harder it is for newcomers to invade. Three freshwater studies test it, each in its own way. This page shows which of their differences change what the hypothesis means, and which are only differences in measurement.

**Open it:** https://pulkitt01.github.io/hypothesis-explorer/

<img src="screenshots/map.png" width="720" alt="The map. Three colored lines, one per study, run together at the core claim and split at who invades, who resists and how resistance works.">

**Map:** each study is a line. The lines run together where the studies agree and split where they differ. Click a point to open its row in the table.

<img src="screenshots/table.png" width="720" alt="The table. The row Who invades is open and shows the reason for its label, and for each study the page and a phrase to search for.">

**Table:** open a row to see my reason and where to look in the papers: the page, the section and a phrase to search for. The last four rows compare context and evidence: place, other conditions, my verdicts and the authors' conclusions.

## The three studies

| | Beisner 2006 | Capers 2007 | Yamanishi 2012 |
|---|---|---|---|
| **Hypothesis** | More species keep out a *native* newcomer, through competition | More native species mean fewer *non-native* ones, through competition | More species, native *or introduced*, mean fewer non-native snails, through *predation* |
| **Operationalization** | Experiment: 120 pools with 2, 4, 6 or 7 species, then the invader is added | Survey: native and invasive plant species counted in plots, lakes and counties | Survey: animal species and snails counted at 31 sites, plus a one-day tethering experiment |
| **Context** | Containers as artificial rock pools, Jamaica | 103 lakes and ponds, Connecticut, USA | Small, polluted rivers and canals, western Japan |
| **Evidence** (my verdicts) | Supported for the proportion of pools invaded, undecided for invader density, questioned for how dominant the invader is | Questioned at every scale: in plots, lakes and counties | Supported for snail abundance, questioned for predation pressure |

Three differences change the **meaning**: who invades, who resists and how resistance works. Four are only **measurement**: how invasion success and species richness are measured, the design and the scale. Capers and Yamanishi mostly point in opposite directions, but they differ in who resists and how resistance works. So one result doesn't refute the other.

## Method

1. **Hypothesis:** I chose biotic resistance from the [Hi-Knowledge network](https://v2020.hi-knowledge.org/invasion-biology/) of invasion hypotheses.
2. **Papers:** the Hi-Knowledge spreadsheet for this hypothesis has 14 papers set only in freshwater. I had the full text of nine and left out the two rated Undecided. The other seven measure resistance in three ways, and I kept one paper for each: Capers counts invasive species and also tests native plant density, Beisner looks at establishment success in an experiment that sets the number of species, and Yamanishi measures the invader's abundance and also tests propagule pressure. The three also study different organisms and don't all reach the same result.
3. **Extraction:** each paper is split into hypothesis, operationalization, context and evidence. That makes 60 statements and 21 tests, each with a page and a search phrase. I checked each one against the PDF. A test is one analysis in a paper, for example one measure at one scale. The test numbers in the data files are mine, not the papers'.
4. **Verdicts:** each test is Supported, Questioned, Undecided, or Neutral if it isn't about the number of species (9 of the 21). The verdicts are mine, not the authors'. The Hi-Knowledge labels are in the table too.
5. **Meaning or measurement:** a difference is one in meaning if it changes what the hypothesis says, and one in measurement if it only changes how it's tested. The split follows [Heger et al. (2024)](https://doi.org/10.1007/978-3-031-63536-6_1). Some cases are arguable, so every row gives my reason.

Three papers can show how the studies differ, but not that this is why their results differ.

## Extracted data

- [`data/studies/`](data/studies): one file per paper, with every statement, test, verdict and source
- [`data/topics.json`](data/topics.json): the rows of the table, with their labels and reasons
- [`schema/paper.schema.json`](schema/paper.schema.json): the format of the study files, exported from [`scripts/models.py`](scripts/models.py)

The PDFs aren't included, for copyright reasons.

## Run it locally

There's no build step. Start a server in this folder and open http://localhost:8000:

```bash
python3 -m http.server 8000
```

The tests check the data and need [uv](https://docs.astral.sh/uv/):

```bash
uv run pytest
```

GitHub runs them on every push and publishes `main` if they pass.

## AI tools

I used Claude (the app and Claude Code):

- **Papers:** Claude made a first draft of the extracted information. I checked it thoroughly against the PDFs, found several mistakes and corrected them myself.
- **Website:** I planned the design. Claude wrote most of the code and the illustrations, and helped with the wording, also in this README.

## References

- Beisner BE, Hovius J, Hayward A, Kolasa J, Romanuk TN (2006). Environmental productivity and biodiversity effects on invertebrate community invasibility. *Biological Invasions* 8(4), 655–664. https://doi.org/10.1007/s10530-005-2061-8
- Capers RS, Selsky R, Bugbee GJ, White JC (2007). Aquatic plant community invasibility and scale-dependent patterns in native and invasive species richness. *Ecology* 88(12), 3135–3143. https://doi.org/10.1890/06-1911.1
- Yamanishi Y, Yoshida K, Fujimori N, Yusa Y (2012). Predator-driven biotic resistance and propagule pressure regulate the invasive apple snail *Pomacea canaliculata* in Japan. *Biological Invasions* 14(7), 1343–1352. https://doi.org/10.1007/s10530-011-0158-9

## License

[MIT](LICENSE). The font, Bricolage Grotesque, has its own [license](site/fonts/OFL.txt).
