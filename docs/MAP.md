# CBSE 087 map practice: coverage and source notes

## Checklist

The source of scope and item names is the [CBSE Social Science Class X 2026–27 curriculum PDF, pp. 7–8](https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart1/SocialScience_SecP1X_2026-27.pdf#page=7), linked from the [2026–27 curriculum index](https://cbseacademic.nic.in/curriculum_2027.html). Its cover is 2026–27; its internal map-work heading still reads “CLASS X (2025–26).” This app follows the map list actually embedded in the 2026–27 curriculum file. Check for any later CBSE correction.

| Chapter | Category | Drill count | Format |
| --- | --- | ---: | --- |
| Nationalism in India | Three Congress sessions, three Satyagrahas, Jallianwala Bagh, Dandi March | 8 | Locate, identify |
| Resources and Development | Six major soil types | 6 | Identify representative examples |
| Water Resources | Eight dams | 8 | Locate, identify |
| Agriculture | Two food grain belts, six named crop categories illustrated with producer states | 8 | Identify representative examples |
| Minerals and Energy Resources | Five iron ore entries, four coal entries, six oil/gas fields | 15 | Identify |
| Minerals and Energy Resources | Three thermal and four nuclear power stations | 7 | Locate, identify |
| Manufacturing Industries | Five textile centres, six steel plants, eight software parks | 19 | Locate |
| Lifelines of National Economy | Ten ports and six airports | 16 | Locate, identify |
| **Total** | **Every individually named item plus region-category examples** | **87** | |

Each row's individual item identifiers, map practice types, locations and answer notes are in [data/map.json](../data/map.json). Locate/label items otherwise support identification because of the note on p. 8; manufacturing retains locate only because its chapter row explicitly marks locating/labeling only. Text study references map categories without enlarging the board-theory scope of Lifelines.

Some features have both modern and historical spellings. Notes preserve the match when CBSE uses another name (e.g., Hirakund/Hirakud, Marmagao/Mormugao, Bassien/Bassein). A repeated city in distinct chapters/categories has a distinct ID: a city-centre textile marker, an airport marker and a seaport marker are not the same prompt. For Champaran the primary marker is Motihari; Bettiah is another acceptable approximate spot for this district-scale historical event.

## Region and marker conventions

- This lightweight asset is a **blank national outline**, not a full state-boundary map or terrain layer. Representative dots are used for soil and crop identification practice, and are **not** exhaustive geographic distribution polygons. The 14 area/state items should not be presented as authentic CBSE shaded-region questions. A point for a producer-state drill represents the named state, not an individual farm or an annually updated production ranking. Compare shaded regions in the assigned textbook separately. Rice and wheat are not mutually exclusive in the real world.
- For city-labelled industrial centres, coordinates represent the city or a more specific site where useful (e.g. Toranagallu for Vijayanagar steel, Dalli-Rajhara for Durg iron ore). Offshore fields are intentionally in the water.
- The 640 × 660 SVG uses longitude/latitude linearly projected by `x=(longitude−67.0)×20.5` and `y=(37.3−latitude)×20.5`, with coordinates rounded to 0.01 SVG units. Positions represent approximations for national-scale practice, not survey coordinates.
- Grading uses the listed tolerance in SVG units (normally 9; 7 for offshore/closely grouped oil fields), against any accepted target. Those units do not change on zoom, pan, resize or device pixel density. This is an app training threshold, **not** a published CBSE marking tolerance. Some nationally close features are only visibly separated after zooming.
- [Printable blank SVG](../public/india.svg): open the file and print it without marks. It contains no answers, third-party scripts or external fetches.

## Rights, boundary and validation

- **Asset:** [India composite country boundary](https://github.com/datameet/maps/blob/master/Country/india-composite.geojson), [DataMeet Country dataset notes](https://github.com/datameet/maps/blob/master/Country/README.md). The upstream identifies this particular file (not all DataMeet files) as **CC0** and documents the inclusion of India-claimed disputed territory in accordance with the official Indian depiction. This app simplifies and projects those data; it does not redistribute Survey of India downloads, claim official endorsement or imply that contested territory is uncontested. Compare the [Survey of India outline index](https://surveyofindia.gov.in/pages/outline-maps-of-india) for official maps. DataMeet credit is embedded in the SVG and included here.
- **Check sources (read-only references, not redistributed assets):** [CBSE map list](https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart1/SocialScience_SecP1X_2026-27.pdf#page=7); [KVS classroom Social Science support](https://cdnbbsr.s3waas.gov.in/s3kv02f926dcde363631abc512c9db187c/uploads/2025/09/2025090342-1.pdf) for historical-map rehearsal and geographic context; [CBSE formative assessment soil map](https://cbseacademic.nic.in/web_material/publication/archive/FINAL%20FA%20SOCIAL%20SCIENCE%20X%20REDU_10sept2010.pdf#page=112); [KVS crop-state training map](https://cdnbbsr.s3waas.gov.in/s3kv04cd98ba4de94f9810771edec709b0/uploads/2024/07/2024070496.pdf#page=57); [NITI Aayog dam list](https://www.niti.gov.in/node/328); [DGH Mumbai Offshore Basin](https://www.ndrdgh.gov.in/NDR/?page_id=651) and [Cambay Basin](https://www.ndrdgh.gov.in/NDR/?page_id=629); [India's nuclear plant locations](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2158391&lang=2&reg=48); [Ports Ministry annual report map](https://shipmin.gov.in/sites/default/files/Annual%20Report%202024-25%20-%20English.pdf#page=33); and [Airports Authority international airport list](https://www.aai.aero/en/content/how-many-international-airports-are-india-and-which-are-they).
- **Validation:** Compared group item names and mode labels with the two CBSE pages visually; checked unique IDs, all projected points within viewBox, and rasterized outline and highlighted coastal-placement sampling. All points landed on or adjacent to the appropriate national land mass, except the two intentional offshore cases. No independent educator/cartographer has certified the pins. Pinch, resizing, zoom and pan are UI tests, separate from this asset/data check.
