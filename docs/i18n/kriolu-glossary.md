# Kriolu glossary (draft for Mom and Dad to check)

_Written 2026-11-24. **Every Kriolu word on this page is a proposal until Mom and Dad confirm it.** The site says so too: while Kriolu is chosen, a short note beside the language menu reads "Es Kriolu inda é un raskunhu: família sta ta kunfirma-l."_

- **Variety:** Santiago (Badiu), the Kriolu of Praia. São Vicente forms are listed where they differ, only for reference.
- **Spelling:** ALUPEC, the official alphabet (Decree-Law 8/2009): *k* for the "c/qu" sound (*kaza*), *s* and *z* as heard (*kasa*, *kaza*), *x* for "ch" (*baxu*), *tx* for "tch" (*txon*), *dj* (*odja*), *nh* (*kuzinha*), a final *n* for a nasal vowel (*jardin*). Accents follow the ALUPEC rule: an acute accent on a stressed open *é* or *ó* (*pórta*, *prujétu*), on a stressed syllable that isn't the usual one (*skritóriu*, *mobília*), and on a final stressed vowel (*mamá*). Please say if any accent looks wrong or unnatural.
- **Where the words live:** `src/i18n/locales/kea.json`. English is `src/i18n/locales/en.json`. A Kriolu word that is missing or left empty shows in English.
- **Confidence:** **High** means a dictionary or Cape Verdean-written source gives this word with this meaning. **Medium** means the parts are attested but the phrase is ours, or sources disagree on spelling. **Low** means no source was found, and it is a reasoned guess (usually Kriolu sounds applied to the Portuguese word used in Cabo Verde).

## How to correct a word

1. Find the English in the tables below, then change the Kriolu in `kea.json` (same key).
2. Run `npm test`. It checks that every English key has Kriolu, and that `{{name}}`-style blanks and `<n>` tags are kept as they are.
3. Change this page too, and mark the row **Confirmed** with the date.

Two things to keep when editing:

- **Numbers don't make the noun plural.** Kriolu says *3 kuartu*, not *3 kuartus*. Only a noun that is already known takes *-s* (*kes kuartus*). So `_one` and `_other` are the same in Kriolu, and both must stay.
- **Design summaries** (`designs.<id>.summary`) are translated from the English sentence in the design's spec, which is copied into `summarySource`. If the spec's English changes, the site shows the English until someone translates it again and updates `summarySource`. The test says when this happens.

## The 10 words we are least sure of

| # | English | Proposed | Why unsure | Other options |
|---|---|---|---|---|
| 1 | Ground floor | **rés-di-txon** | No Kriolu source found. It is Portuguese *rés-do-chão* (used in Praia's planning rules as "R/ch") said the Kriolu way (*txon* = ground). | *andar di baxu*, *andar di txon* |
| 2 | Basement | **kavi** | No source. Portuguese *cave* with Santiago's final *-i*. | *subsolu*, *kave* |
| 3 | Roof (the flat service roof) | **terasu** | The dictionary gives *tétu* for roof, but *tétu* is also "ceiling". A flat roof you walk on is a *terraço* in Portuguese. | *tétu*, *riba di kaza*, *plaka* |
| 4 | BBQ | **xurasku** | No written Kriolu source. Portuguese *churrasco* with ALUPEC *x* for "ch". Some may say it with "tch". | *txurasku*, *grelha*, *grelhada*, keep *BBQ* |
| 5 | Sunset (light setting) | **fin di tardi** | No source for "sunset". *Tardi* = afternoon is attested; "end of the afternoon" is our phrase. | *pôr-di-sol*, *bóka noti* (twilight) |
| 6 | Build it (the button that raises the house floor by floor) | **labanta kaza** | *Labanta* = lift, raise is attested; using it for "build" is our choice. | *fazi kaza*, *monta kaza*, *kunstrui* |
| 7 | Review mode | **kuza pa disidi** ("things to decide") | Our own plain wording, not a known term. | *rivizon*, *mostra propósta* |
| 8 | Hobby room | **kuartu di pasatenpu** | Portuguese *passatempo* in ALUPEC; not found written. | *kuartu di trabadju di mon* |
| 9 | Flex room | **kuartu livri** ("free room") | Our wording for "a room left open on purpose". | *kuartu pa tudu uzu*, *kuartu extra* |
| 10 | Store (small room for cleaning things and linen) | **kuartinhu di guarda kuza** ("little room to keep things") | Our phrase; the usual word may be different. | *arekadason*, *armariu* |

Also worth a look: *lingua* (or *linga*, which the Kriolu MediaWiki uses), *rola* for "scroll", *kanteru* for "planter", *WC a más* for "extra toilets", *Sala ku kuzinha* (drops "dining"), and *kasa di banhu* versus *kaza di banhu*.

## Floors

| English | Kriolu (proposed) | Alternatives / variants | Confidence | Sources |
|---|---|---|---|---|
| Floor, storey | andar | *pizu* | High | PC |
| Level 2 (generic) | Andar 2 | | High | PC |
| Cistern (level) | Sistérna | *tanki* | Medium | PC |
| Basement | Kavi | *subsolu* | Low | none found |
| Ground floor | Rés-di-txon | *andar di baxu* | Low | PC (*txon*), project research (R/ch) |
| Main floor | Andar prinsipal | | High | PC, MW (*prinsipal*) |
| First floor | Primeru andar | | High | PC |
| Upper floor | Andar di riba | | High | PC (*riba* = above) |
| Second floor | Sugundu andar | | High | PC |
| Roof | Terasu | *tétu*, *riba di kaza* | Low | PC |
| Roof terrace (Design 3, level 2; draft) | Terasu di riba | *terasu*, *plaka di riba* | Medium | PC (*terasu*, *riba*) |
| Garage (design 1, level −1) | Garaji | | High | PC |
| Ground · Mom & Dad | Rés-di-txon · Mamá ku Papá | *Mai ku Pai* | Medium | PC (*mai*, *pai*, *papá*) |
| First · brother + BBQ | Primeru andar · irmon + xurasku | *armun* (sibling) | Medium | PC |
| Second · my home | Sugundu andar · nha kaza | | High | PC, Wikt |
| Ground · brother (Design 5; draft) | Rés-di-txon · irmon | | Medium | as Design 1's level labels |
| First · my home (Design 5; draft) | Primeru andar · nha kaza | | High | as Design 1's level labels |

## Rooms

| English | Kriolu (proposed) | Alternatives / variants | Confidence | Sources |
|---|---|---|---|---|
| House, home | kaza | Santiago also said *kasa*; SV *kaza* | High | Wikt, WP-SC, PC |
| Room / bedroom | kuartu | *kuartu di kama*, *kuartu di durmi* | High | PC |
| Main bedroom | Kuartu prinsipal | | High | PC, MW |
| Bedroom 2, 3, 4 | Kuartu 2, 3, 4 | | High | PC |
| Guest suite | Kuartu di vizita | *kuartu pa vizita* | Medium | PC (*sala di vizita* = living room for visitors) |
| Suite entry | Entrada di vizita | | Medium | PC |
| Bath (bathroom) | kasa di banhu | *kaza di banhu*, *kuartu banhu*; SV *kaza de boin* (as PC writes it) | High | PC, PC-T, owner |
| Main bath | Kasa di banhu prinsipal | | High | PC |
| Bath 2 | Kasa di banhu 2 | | High | PC |
| Shared bath | Kasa di banhu kumun | | High | PC (*kumun*) |
| Suite bath | Kasa di banhu di vizita | | Medium | PC |
| Guest WC | WC di vizita | *kasa di banhu di vizita* | Medium | PC (*vizita*); *WC* as on Portuguese signs |
| BBQ WC | WC di xurasku | | Low | see BBQ |
| WC (basement) | WC | | High | |
| Kitchen | kuzinha | | High | PC |
| Living · kitchen · dining | Sala ku kuzinha | *Sala · kuzinha · sala di djanta* | Medium | PC (*sala*, *kuzinha*) |
| Office | Skritóriu | *eskritóriu* | High | PC |
| Office 1, 2 | Skritóriu 1, 2 | | High | PC |
| Hobby room | Kuartu di pasatenpu | | Low | none found |
| Laundry | Lavandaria | *kuartu di laba ropa* (Santiago *laba* = wash) | Medium | PC (*laba*) |
| Utility room | Kuartu di sirbisu | *kuartu di sirvisu* | Medium | MW (*sirbisu*) |
| Walk-in closet | Kuartu di ropa | *guarda-ropa*, *kloset* | Medium | PC (*ropa*) |
| Wardrobe | Guarda-ropa | *roperu* | High | PC |
| Linen | Ropa di kama | *lensol* (bed sheet) | Medium | PC |
| Hall, aisle, corridor | Koridor | | High | PC |
| Aisle (under the garden) | Koridor (dibaxu di jardin) | | High | PC, MW |
| Foyer | Entrada | | High | PC |
| Brother's entry (into his bedroom) | Entrada di irmon | | Medium | PC (*entrada*, as Foyer) |
| Walkway | Pasaji | *kaminhu* | Medium | PC (*kaminhu* = path) |
| Stair | Skada | | High | PC |
| Shared stair | Skada kumun | | High | PC |
| Guest stair | Skada di vizita | | Medium | PC |
| Stair-top room (roof) | Kuartu di skada | *kaxa di skada* | Medium | PC |
| Ramp landing (flat) | Patamar di ranpa (planu) | | Medium | PC (*planu* = flat) |
| Open to below | Abertu pa baxu | | High | PC |
| Storage | Armazen | *dispensa* | High | PC |
| Store | Kuartinhu di guarda kuza | | Low | none found |
| Pantry | Dispensa | *duspensa* | High | PC |
| BBQ terrace | Terasu di xurasku | | Low | PC (*terasu*); see BBQ |
| BBQ storage | Armazen di xurasku | | Low | see BBQ |
| BBQ pantry | Dispensa di xurasku | | Low | see BBQ |
| BBQ lounge | Spasu di xurasku | *sala di xurasku* | Low | see BBQ |
| Entertainment room | Sala di divirtimentu | *sala di TV*, *sala di filmi* | Medium | PC (*divirti*) |
| Flex room | Kuartu livri | | Low | none found |
| Pump room | Kuartu di bomba | | High | PC |
| Battery room | Kuartu di bateria | *bataria* | Medium | PC (*bataria*) |
| Cistern | Sistérna | *tanki* | Medium | PC |
| Parking 1, 2, 3 | Lugar di karu 1, 2, 3 | *paraji*, *stasionamentu* | Medium | PC (*lugar*, *karu*, *paraji*) |
| Bikes | Biskleta | | High | PC |
| Living · dining (Design 3; draft) | Sala | *sala ku mesa di kumi* | High | PC (*sala*) |
| Kitchen (Design 3; draft) | Kuzinha | | High | PC |
| Kintal (courtyard) (Design 3; draft) | Kintal | *kintalinhu*, *pátiu* | Medium | Portuguese *quintal* in ALUPEC; also the design's proposed name |
| Owner's bedroom (Design 3; draft) | Kuartu di donu | *kuartu di dónu*, *nha kuartu* | Low | Portuguese *dono* said the Kriolu way; not found written |
| Owner's office (Designs 3 and 6; draft) | Skritóriu di donu | | Low | PC (*skritóriu*); see *donu* |
| Owner's bath (Design 3; draft) | Kasa di banhu di donu | | Low | PC; see *donu* |
| Brother's bedroom (Design 3; draft) | Kuartu di irmon | *kuartu di armun* | Medium | PC (*irmon*, as in Design 1's level label) |
| Brother's walk-in closet (Design 3; draft) | Kuartu di ropa di irmon | | Medium | PC |
| Brother's bath (Design 3; draft) | Kasa di banhu di irmon | | Medium | PC |
| Brother's office (Designs 3 and 6; draft) | Skritóriu di irmon | | Medium | PC |
| Lounge WC (Design 3; draft) | WC di terasu | *WC di xurasku* | Medium | PC (*terasu*) |
| Sun terrace (Design 3; draft) | Terasu di sol | *terasu abertu* | Medium | PC (*sol*, *terasu*) |
| Sloping roof (living room) (Design 3; draft) | Tétu inklinadu (sala) | *tétu di rampa* | Low | PC (*tétu*); *inklinadu* from Portuguese *inclinado*, not found written |
| Living room (Design 4; draft) | Sala | | High | PC (*sala*) |
| Dining room (Design 4; draft) | Sala di kumi | *sala di jantar* | Low | PC (*sala*, *kumi*); the phrase is ours |
| Shower room (basement) (Design 4; draft) | Kasa di banhu di kavi | | Low | PC; see *kavi* |
| Cellar (Design 4; draft) | Adéga | *kuartinhu di bebida* | Low | Portuguese *adega* in ALUPEC; not found written |
| Owner's dressing room (Design 4; draft) | Kuartu di ropa di donu | | Low | as the brother's walk-in closet; see *donu* |
| Lounge store (Design 4; draft) | Dispensa di terasu | | Low | as *dispensa di xurasku* |
| Roof garden (Design 4; draft) | Jardin di terasu | | Low | PC (*jardin*, *terasu*) |
| Family room (owner) (Design 7; draft) | Sala di donu | *sala di familia di donu* | Low | PC (*sala*); see *donu* |
| Entry (owner) (Design 7; draft) | Entrada di donu | | Low | PC (*entrada*, as Foyer); see *donu* |
| Kids' room (Designs 5, 6 and 7; draft) | Kuartu di mininu | *kuartu di mininus* (only if the kids are already known), *kuartu di kriansa* | Medium | PC (*mininu* = child); no -s after a general noun. One name for every design (the key is shared) |
| Barbecue corner (Design 7; draft) | Kantu di xurasku | *spasu di xurasku* | Low | PC (*kantu* = corner); see BBQ |
| Brother's WC (Design 7; draft) | WC di irmon | *kasa di banhu di irmon* | Medium | PC (*irmon*); *WC* as on Portuguese signs |
| Djuntu (Design 7's proposed name: "together"; kept for the 2026-11-26 shared house) | Djuntu | *Txon ku Séu* ("ground and sky"), *Tres Andar* ("three floors"), *Kaza Djuntu* | Medium | Portuguese *junto* in ALUPEC (*dj*); name for Mom and Dad to confirm. *Txon ku Séu* and *Tres Andar* are our phrases (Low) |
| Design 7 summary (redesigned 2026-11-26): "One shared house on three floors over a basement: living on the garden, bedrooms upstairs, both offices on top beside a roof terrace under the solar panels, and two cars one behind the other in a closed garage" | Un kaza djuntu di tres andar riba di un kavi: sala ki ta abri pa jardin, kuartu na andar di riba, dôs skritóriu na últimu andar na ladu di un terasu dibaxu di painel solar, i dôs karu un tras di otu na un garaji fitxadu | | Low | "living on the garden" is *sala ki ta abri pa jardin* (a living room that opens onto the garden); "on top" is *na últimu andar* (on the last floor); "one behind the other" is *un tras di otu*; "closed garage" is *garaji fitxadu*; *fitxadu* and *últimu* not found written. Replaces "Two homes around one yard…"; "over a basement" is *riba di un kavi* (see *kavi*; 2026-11-26) |
| Offices · roof terrace (Design 7, level 2; draft) | Skritóriu · terasu di riba | *Skritóriu ku terasu* | Medium | PC (*skritóriu*); *terasu di riba* as Roof terrace |
| Shower room (Design 5; draft) | Kasa di duxi | *kasa di banhu 2*, *kasa di banhu pikenu* | Low | Portuguese *duche* in ALUPEC; not found written |
| Owner's wing entry (Design 6 until 2026-11-26; no design uses it now) | Entrada di donu | | Low | as the brother's entry; see *donu* |
| Front vault (bedrooms) (Design 6; draft) | Tétu altu di frenti (kuartu) | *tétu inklinadu di frenti* | Low | PC (*tétu*, *altu*, *frenti*); "vaulted" rendered as *tétu altu*, as in Morabeza's summary |
| Back vault (living room and offices) (Design 6; draft) | Tétu altu di tras (sala i skritóriu) | *tétu inklinadu di tras* | Low | PC (*tétu*, *tras*, *skritóriu*); as above |

## The landing page's tabs (2026-11-25)

| English | Kriolu | Confidence | Note |
|---|---|---|---|
| Who the house is for (tab list, for screen readers) | Pa kenha ki kaza é | Medium | PC (*pa kenha*) |
| The whole family | Tudu família | High | |
| Me and broski | Mi ku nha irmon | Low | "broski" is English slang; *mi ku nha irmon* is "me and my brother". The family may prefer a nickname |
| One house for all of us on our lot in Cidadela, Praia… | Un kaza pa nos tudu na nos tirénu na Cidadela, Praia… | Low | *tirénu* (Portuguese *terreno*, a plot) not found written |
| Another option: a smaller house just for the two brothers… | Otu ideia: un kaza más pikenu só pa kes dôs irmon… | Low | *más ô ménus* (about), *atxa* (find), *féria* (vacation) |

## The family name

| English | Kriolu | Confidence | Note |
|---|---|---|---|
| The Ramos Moreira family (under the logo) | Família Ramos Moreira | High | *família* is the same in Portuguese and Kriolu; the name stays as it is |

## On the plans

| English | Kriolu (proposed) | Alternatives / variants | Confidence | Sources |
|---|---|---|---|---|
| Plan (floor plan) | Planta | *planu* (= a plan, an idea) | Medium | PC |
| Street | Rua | | High | PC |
| Garden side | Banda di jardin | *ladu di jardin* | High | PC |
| Up / Down (stairs) | Subi / Dixi | SV *sbi* (PC writes *s'bi*) | High | PC |
| Balcony | Varanda | *baranda* | High | PC |
| Wall | Paredi | SV *pared* | High | PC |
| Glass | Vidru | | High | PC |
| Door | Pórta | | High | PC |
| Front door | Pórta prinsipal | *pórta di frenti* | Medium | PC |
| Deck, balcony or terrace | Varanda o terasu | | High | PC |
| Still proposed | Inda ka disididu ("not decided yet") | | Medium | PC (*inda*, *disidi*), MW (*inda ka*) |
| Parapet / walls | Muru / paredi | *parapeitu* | Medium | PC |
| Solar panel | Painel solar | | Medium | none found (Portuguese *painel solar*) |
| Water tank | Tanki di agu | | High | PC |
| Position not decided | Lugar inda ka disididu | | Medium | PC |
| 3 tanks × 2000 L | 3 tanki × 2000 L | | High | decimal comma and no -s after a number |
| + 3 AC units, louvre screen | + 3 AC, ku grelha | | Medium | PC (*grelha*) |
| Starlink × 3 (one per apartment) | Starlink × 3 (un pa kada apartamentu) | | High | PC |
| Sizes in metres | métru, written 3,45 × 2,70 | | High | PC (*métru*); CLDR (decimal comma) |
| Boundary wall (plan legend) | Muru di kintal | muru (wall); kintal = the yard it encloses | low: draft, needs Mom & Dad | Portuguese *muro*; Kriolu *kintal* (yard) |
| Gate | Portãu | purtãu | low: draft | Portuguese *portão* |

## Buttons and menus

| English | Kriolu (proposed) | Alternatives / variants | Confidence | Sources |
|---|---|---|---|---|
| All designs | Tudu prujétu | *tudu dizenhu* | Medium | MW (*prujétu*, *tudu pájina*) |
| Design (one house design) | prujétu | *dizenhu* (= drawing) | Medium | MW, PC |
| Whole house | Kaza interu | *tudu kaza* (could read "every house") | Medium | none found for *interu* |
| Floors (menu name for screen readers) | Andar di kaza | | Medium | PC |
| View (3D / Plan) | Vista | | High | PC |
| Light | Lus | | High | PC |
| Noon | Meiu-dia | | High | PC |
| Sunset | Fin di tardi | *pôr-di-sol* | Low | PC (*tardi*) |
| Build it | Labanta kaza | *fazi kaza* | Low | PC (*labanta* = lift) |
| Furniture | Mobília | | Medium | none found (Portuguese *mobília*) |
| Review mode | Kuza pa disidi | | Low | PC (*kuza*, *disidi*) |
| Language | Lingua | *linga* (MW), *língua* | Medium | MW |
| Close | Fitxa | SV *ftxá* (PC writes *f'tchá*) | High | PC, MW |
| Open {{name}} | Abri {{name}} | | High | PC, MW |
| Drag to turn · scroll to zoom · pick a floor to look inside | Rasta pa bira · rola pa txiga pértu · skodji un andar pa odja dentu | SV *vrá* (turn), *oiá* (look), *skolhe* (choose), respelled from PC's *v'rá*, *oyá*, *escolhe* | Medium | PC (*rasta*, *bira*, *pértu*, *skodji*, *odja*, *dentu*) |
| Building the house… (loading) | Sta ta labanta kaza… | | Medium | PC |
| The language menu: English, Kriolu | English, Kriolu | *Kabuverdianu* | High | WP-CVC, CLDR (*kabuverdianu*) |
| Draft note | Es Kriolu inda é un raskunhu: família sta ta kunfirma-l. | | Medium | PC (*raskunhu* = rough draft, *kunfirma*) |

## Landing page, sentence by sentence

| English | Kriolu (proposed) | Confidence |
|---|---|---|
| Here are the designs for our house | Es é kes prujétu pa nôs kaza | Medium |
| Nôs Kaza means "our house" in Cape Verdean Creole. We are planning it for our lot in Cidadela, Praia. Open a design to walk around it in 3D, or to read its floor plans one floor at a time. | Nôs Kaza é kaza ki nu kre fazi na nôs lóti na Cidadela, Praia. Abri un prujétu pa odja kaza na 3D, di tudu ladu, o pa le si planta, andar pa andar. _(The "means our house" sentence is dropped: in Kriolu it explains itself.)_ | Medium |
| In 3D and floor by floor | Na 3D i andar pa andar | High |
| Floor plans | Planta di kada andar | Medium |
| Its floor plans are ready to look at. The 3D model comes later. | Si planta dja sta prontu pa odja. Modelu 3D ta ben dipôs. | Medium |
| Being designed | Inda nu sta ta dizenha-l | Medium |
| Still being designed, so it can't be opened yet. | Inda nu sta ta dizenha-l, purisu inda ka ta abri. | Medium |
| Untitled design (id) | Prujétu sen nómi (id) | High |
| Seen from above. The street is at the bottom. | Odjadu di riba. Rua sta na parti di baxu. | Medium |
| Drawing the plan… | Sta ta dizenha planta… | High |
| This plan could not be drawn. | Ka foi pusívi dizenha es planta. | High (MW wording) |
| 5 levels · 7 bedrooms · 7 bathrooms · 3 extra toilets | 5 andar · 7 kuartu · 7 kasa di banhu · 3 WC a más | Medium |
| There is no design called "x". Here are all the designs. | Ka ten prujétu ku nómi "x". Li sta tudu prujétu. | Medium |
| x could not be loaded. Check the connection and open it again. | Ka foi pusívi karega x. Odja si internet sta ligadu i abri-l otu bes. | Medium |
| Every drawing here is made from the family's written description of the house, so it changes whenever a decision changes. | Tudu dizenhu li é fetu ku bazi na diskrison ki família skrebi di kaza; purisu el ta muda senpri ki un disison muda. | Medium |
| Kada Un: Warm modern house with one apartment per floor off a shared stair, a garage underneath and a garden at the back | Kaza modérnu i sabi, ku un apartamentu pa kada andar, tudu ligadu pa un skada kumun, garaji na baxu i jardin na tras | Medium ("warm" is rendered *sabi*, pleasant) |
| Morabeza: One shared family house: parking along the side, bedrooms upstairs, vaulted living spaces and a BBQ lounge | Un kaza pa tudu família djuntu: lugar di karu na ladu, kuartu na andar di riba, sala ku tétu altu i un spasu di xurasku | Medium ("vaulted" is rendered *ku tétu altu*, with a high ceiling) |
| Kintal (Design 3; draft): A family house around a garden courtyard: a step-free main floor, a lockable owner's wing and a rooftop lounge under a solar canopy | Un kaza di família na volta di un kintal: andar prinsipal sen degrau, un parti di donu ki ta fitxa ku txabi i un spasu di xurasku na terasu, dibaxu di painel solar | Low ("step-free" is rendered *sen degrau*, without a step; "owner's wing that locks with a key" is *parti di donu ki ta fitxa ku txabi*; *degrau* not found written) |
| Ribera (Design 4; draft): Kintal's plan without the courtyard, over a finished basement: one big living, kitchen and dining space, a full-width garden and the roof given over to terraces | Planta di Kintal sen kintal, riba di un kavi kompletu: un sala grandi ku kuzinha i sala di kumi djuntu, jardin na tudu largura di kaza i terasu pa spasu di fésta | Low ("Kintal's plan without the courtyard" is *planta di Kintal sen kintal*; "one big living, kitchen and dining space" is *un sala grandi ku kuzinha i sala di kumi djuntu*, a big room with the kitchen and the dining room together; "the roof given over to terraces" is *terasu pa spasu di fésta*, terraces as party space) |
| Riba ku Baxu (Design 5; draft): Two homes stacked off one shared stair: my brother's below with the garden, my lock-up holiday home above, a two-car garage underground and a roof terrace under the solar panels | Dôs kaza, un riba di otu, ku un skada kumun: kel di nha irmon na baxu ku jardin, nha kaza di féria ki ta fitxa na riba, garaji pa dôs karu dibaxu di txon i un terasu dibaxu di painel solar | Low ("stacked" is *un riba di otu*, one on top of the other; "lock-up" is *ki ta fitxa*, that locks, as for Kintal; "underground" is *dibaxu di txon*, under the ground) |
| Dôs Aza (Design 6; draft; new summary 2026-11-26): One shared house under two vaulted roofs: a tall living room and two offices on the garden, vaulted bedrooms on the street, a basement for the services, and two cars in front | Un kaza djuntu dibaxu di dôs tétu altu: un sala altu i dôs skritóriu ki ta odja jardin, kuartu ku tétu altu ki ta odja rua, un kavi pa servisu, i dôs karu na frenti | Low ("on the garden" is rendered *ki ta odja jardin*, that looks at the garden, and "on the street" *ki ta odja rua*, that looks at the street; *skritóriu* as Office); "a basement for the services" is *un kavi pa servisu* (see *kavi*) |

The design names *Kada Un*, *Morabeza*, *Kintal* and *Ribera* are already Kriolu (the last two are drafts) and stay as they are. Place names keep their official spelling (*Cidadela*, *Praia*).
The design names *Kada Un*, *Morabeza*, *Kintal*, *Ribera* and *Riba ku Baxu* ("above and below") are already Kriolu (the last three are drafts) and stay as they are. Place names keep their official spelling (*Cidadela*, *Praia*).
The design names *Kada Un*, *Morabeza*, *Kintal*, *Ribera* and *Dôs Aza* are already Kriolu (the last three are drafts) and stay as they are. *Dôs Aza* means "two wings" (Portuguese *duas asas*); *aza* for a wing is our ALUPEC spelling and is not confirmed (Low). Place names keep their official spelling (*Cidadela*, *Praia*).

## How the text addresses the reader

The site avoids "you" (*bu*, or the respectful *nhu* / *nha*), because the same words are read by the parents and by their children. Buttons use the bare verb, as Cape Verdean translators do in the Kriolu MediaWiki interface (*Abri*, *Fitxa*, *Mustra*). Sentences speak as the family (*nu* = we, *nôs* = our). Please say if any line sounds too direct, or not respectful enough.

## Sources

- **PC:** Peace Corps Cabo Verde, *English to Kriolu Dictionary* (Badiu, with São Vicente "Sanpajudu" forms in brackets). <https://www.livelingua.com/peace-corps/Kriolu/English-Kriolu%20Dictionary.pdf>
- **PC-T:** Peace Corps, *Useful Communication Tools in Kriolu* (*kuartu banhu*). <https://www.livelingua.com/peace-corps/Kriolu/Communication%20Tools%20in%20Kriolu.pdf>
- **MW:** MediaWiki's interface in Kabuverdianu, written by Cape Verdean volunteer translators on translatewiki.net. This is the best example found of Kriolu UI text: bare-verb buttons, *Ka foi pusívi*, *inda ka*, *otu bes*, *más*, *prujétu*, *linga*, and *$1 pájina* with no *-s* after a number. <https://github.com/wikimedia/mediawiki/blob/master/languages/i18n/kea.json>
- **CLDR:** the Unicode locale data for Kabuverdianu (`kea`): *kabuverdianu*, *Kabu Verdi*, *Sistema di midida*, decimal comma, and plural rules with only the "other" form (also confirmed in Node and Chrome). <https://github.com/unicode-org/cldr/blob/main/common/main/kea.xml>
- **WP-ALUPEC:** Wikipedia on ALUPEC (letters, accents, legal status). <https://en.wikipedia.org/wiki/ALUPEC> and <https://pt.wikipedia.org/wiki/ALUPEC>
- **WP-CVC:** Wikipedia, *Cape Verdean Creole* (plural marking, Santiago and São Vicente word pairs, the names *kriolu* and *kabuverdianu*). <https://en.wikipedia.org/wiki/Cape_Verdean_Creole>
- **WP-SC:** Wikipedia, *Santiago Creole* (some speakers say *kása* as *kássa*). <https://en.wikipedia.org/wiki/Santiago_Creole>
- **Wikt:** Wiktionary, *kaza* (Kabuverdianu: house, home). <https://en.wiktionary.org/wiki/kaza>
- **Project research:** `docs/research/cape-verde-building.md` (Praia's planning rules write the ground floor as "R/ch", *rés-do-chão*).
- **Owner:** the brief named *kaza, kuartu, kuzinha, sala, kasa di banhu* as the target spelling.

Searched for without finding a usable source: *rés-di-txon*, *kavi*, *txurasku* / *xurasku*, *pôr di sol* or other words for sunset, and *plaka* for a flat roof. The Santiago dictionaries by Lang (2002) and Veiga (2012) are not online. A paid dictionary (learnkabuverdianu.com) was not consulted.
