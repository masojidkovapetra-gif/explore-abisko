export interface StoryEntry {
  id: string;
  title: string;
  tag: string;
  body: string;
}

export interface StoryChapter {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  entries: StoryEntry[];
}

export const ABISKO_STORIES: StoryChapter[] = [
  {
    id: "aurora-science-stories",
    title: "Northern Lights — Science & Legends",
    subtitle: "Solar wind physics, Abisko's Blue Hole & Sámi folklore",
    image: "./images/activity-aurora-tour.jpg",
    entries: [
      {
        id: "aurora-science",
        title: "How Aurora Forms (100–300 km Above Us)",
        tag: "Physics",
        body: "Charged particles stream from the Sun as solar wind at 350–800 km/s. When the interplanetary magnetic field (Bz) points south, Earth's magnetosphere funnels electrons down toward the polar ovals (~68° N — right over Abisko). Collisions with oxygen at ~100 km glow emerald green; higher-altitude oxygen above 200 km glows rare crimson, while fast storms excite nitrogen into dancing pink and violet lower fringes.",
      },
      {
        id: "aurora-blue-hole",
        title: "Why Abisko's 'Blue Hole' Is Famous",
        tag: "Microclimate",
        body: "Moist Atlantic air sweeps east from Norway and is forced upward over the 1,500 m Scandes peaks, dumping heavy snow on Riksgränsen (>1,000 mm/yr). As that air descends over Abisko and Lake Torneträsk, it warms and dries — leaving Sweden's lowest annual precipitation (~300 mm/yr) and a recurring oval of clear dark sky even when surrounding valleys are overcast.",
      },
      {
        id: "aurora-sami-legends",
        title: "Guovssahasat — Sámi Stories & Respect",
        tag: "Sámi Folklore",
        body: "In Northern Sámi, the aurora is called Guovssahasat — 'the light you can hear'. Traditional Sámi stories hold that the lights carry the energy of departed souls and demand quiet respect. Elders warned never to whistle, shout, or wave white cloth at the aurora, lest it swoop down and carry you away. In Old Norse myth, the shimmering arcs were seen as the Bifröst rainbow bridge or reflections off the Valkyries' shields.",
      },
    ],
  },
  {
    id: "geology-geomorphology",
    title: "Geology & Geomorphology",
    subtitle: "400M-year mountain building, glaciers, canyons & permafrost",
    image: "./images/nature-canyon.jpg",
    entries: [
      {
        id: "geo-caledonian",
        title: "Caledonian Overthrust & Dolomite Marble",
        tag: "~400M yrs ago",
        body: "When ancient continents Laurentia and Baltica collided, immense tectonic nappes (sheets of ancient seafloor shale, schist, and lime-rich dolomite marble) were pushed hundreds of kilometers eastward over hard Precambrian granite. That calcium-rich bedrock — clearly visible at Marmorbrottet (Marble Quarry) — is why Abisko hosts over 400 alpine plant species and rare Arctic orchids.",
      },
      {
        id: "geo-glaciers",
        title: "Ice Age Glaciers, Lapporten & Torneträsk",
        tag: "Glacial Landforms",
        body: "During repeated Ice Ages, ice sheets over 2 km thick flowed across the Scandes, carving textbook U-shaped glacial troughs like Lapporten (Čuonjávággi) and scouring out the 70 km-long, 168 m-deep tectonic-glacial basin of Lake Torneträsk. Moraine ridges, erratic boulders, and raised shoreline terraces from ice-dammed glacial lakes still trace the retreat of the last ice sheet ~9,500 years ago.",
      },
      {
        id: "geo-canyon-karkevagge",
        title: "Abiskojåkka Canyon & Kärkevagge Boulders",
        tag: "Geomorphology",
        body: "Once the glacier melted, raging meltwater sliced the 20 m-deep Abiskojåkka Canyon straight down through layered slate and marble, building a wide braided delta into Torneträsk. West of Abisko, Kärkevagge ('Valley of Stones', leading to Trollsjön) is one of Europe's classic geomorphology sites — famous for post-glacial rockslides, freeze-thaw solifluction lobes, and chemical rock weathering.",
      },
      {
        id: "geo-permafrost",
        title: "Stordalen Permafrost & Palsa Mires",
        tag: "Climate Record",
        body: "10 km east of Abisko Östra lies the Stordalen palsa mire — peat mounds lifted by perennial ice lenses (discontinuous permafrost). Monitored continuously for over a century by the Abisko Scientific Research Station (ANS), its gradual thawing has made Abisko one of the world's most studied sub-Arctic climate laboratories.",
      },
    ],
  },
  {
    id: "locals-village-life",
    title: "Locals & Life at 68.35° N",
    subtitle: "A tiny village of ~150 people built along the Iron Ore Line",
    image: "./images/place-abisko-village.jpg",
    entries: [
      {
        id: "locals-community",
        title: "A Village of ~150 Year-Round Residents",
        tag: "Abisko Östra",
        body: "Abisko is not a resort town — it's a tiny, tight-knit Arctic community of roughly 140–160 year-round locals. Residents include railway technicians, mountain guides, lodge families, supermarket staff, Sámi herders from Gabna and Laevas communities, and climate scientists working at the Research Station.",
      },
      {
        id: "locals-railway",
        title: "Born from the Iron Ore Railway (1902)",
        tag: "Malmbanan",
        body: "Abisko village began as a rough camp for 'rallare' (railway navvies) blasting the Malmbanan railway from Kiruna's iron mines over the mountains to Norway's ice-free port of Narvik. The historic Rallarvägen ('Navvy Road') beside the tracks is still walked today — and the heavy electric ore trains still rumble quietly past Lake Torneträsk every day.",
      },
      {
        id: "locals-research",
        title: "Abisko Scientific Research Station (ANS)",
        tag: "Since 1903",
        body: "Sitting between Abisko Östra and Turiststation, ANS has recorded Abisko's daily temperature, lake-ice breakup, snow depth, and alpine botany since the early 1900s. Researchers from dozens of countries live and work alongside locals here year-round.",
      },
      {
        id: "locals-rhythm",
        title: "Living by Light & Seasons",
        tag: "Arctic Rhythm",
        body: "Daily life revolves around the sun and snow: cozy winter routines and aurora guiding during Polar Night, joyous outdoor skiing and ice fishing during bright 'vårvinter' (spring-winter), a peaceful quiet spell during May snowmelt, bustling Kungsleden hikers under the Midnight Sun, and cloudberry picking in golden September.",
      },
    ],
  },
  {
    id: "tourism-and-stf",
    title: "Tourism & STF Heritage",
    subtitle: "How STF pioneered Swedish mountain travel in Abisko in 1902",
    image: "./images/stay-stf.jpg",
    entries: [
      {
        id: "stf-origins",
        title: "STF Abisko Turiststation (Est. 1902)",
        tag: "Svenska Turistföreningen",
        body: "Founded in 1885 under the motto 'Känn ditt land' (Know Your Country), the non-profit Swedish Tourist Association (STF) bought a wooden railway engineer's house in 1902 and turned it into Abisko Turiststation — transforming a remote rail stop into Sweden's gateway to the Arctic mountains.",
      },
      {
        id: "stf-kungsleden-park",
        title: "Blazing Kungsleden & Europe's First National Parks",
        tag: "1909",
        body: "Early STF pioneers and scientists pushed for Abisko National Park to be established in 1909 — among the very first national parks in Europe — to protect its alpine valley and rare flora. At the same time, STF built the famous network of mountain huts along the 440 km Kungsleden trail starting right behind the station.",
      },
      {
        id: "stf-responsible",
        title: "Traveling Thoughtfully in Abisko Today",
        tag: "Responsible Tourism",
        body: "Tourism sustains year-round jobs in Abisko, but the Arctic tundra is fragile. Arrive by train on Malmbanan if you can, book small local operators and restaurants ahead, keep your distance from reindeer and wildlife, pack out every scrap of waste, and respect National Park rules so Abisko stays wild for the next century.",
      },
    ],
  },
];
