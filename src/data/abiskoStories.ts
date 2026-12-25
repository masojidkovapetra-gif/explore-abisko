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
