import type {
  CategoryMeta,
  ProductFinish,
  ProductMediaSpec,
  ProductRecord,
  StudioPalette,
} from "./types";

export const CATEGORIES: CategoryMeta[] = [
  {
    id: "iphone",
    label: "iPhone",
    navLabel: "iPhone",
    heroWord: "iPhone",
    heroProductSlug: "iphone-18-pro",
    shortDescription:
      "iPhone 18 Pro с переменной диафрагмой, iPhone 18 Pro Max и iPhone 17.",
  },
  {
    id: "mac",
    label: "Mac",
    navLabel: "Mac",
    heroWord: "Mac",
    heroProductSlug: "macbook-pro-14-m5",
    shortDescription:
      "Ноутбуки на чипах M5, M5 Pro и M5 Max для работы, графики и дороги.",
  },
  {
    id: "ipad",
    label: "iPad",
    navLabel: "iPad",
    heroWord: "iPad",
    heroProductSlug: "ipad-pro-13-m5",
    shortDescription:
      "Тонкий iPad Pro 13″ с экраном Tandem OLED и лёгкий iPad Air 11″ на M4.",
  },
  {
    id: "watch",
    label: "Watch",
    navLabel: "Watch",
    heroWord: "Watch",
    heroProductSlug: "apple-watch-series-12",
    shortDescription:
      "Apple Watch Series 12 с новой системой датчиков и титановые Ultra 4.",
  },
  {
    id: "airpods",
    label: "AirPods",
    navLabel: "AirPods",
    heroWord: "AirPods",
    heroProductSlug: "airpods-pro-3",
    shortDescription:
      "AirPods Pro 3 с датчиком пульса и открытые AirPods 5 с шумоподавлением.",
  },
  {
    id: "accessories",
    label: "Аксессуары",
    navLabel: "Аксессуары",
    heroWord: "MagSafe",
    heroProductSlug: "magsafe-charger-25w",
    shortDescription:
      "Зарядка MagSafe 25 Вт, чехлы TechWoven для iPhone 18 Pro и Apple Pencil Pro.",
  },
];

// --- Studio CHROMA palettes (one family per finish: deep edge, saturated mid, metallic highlight) ---

const PALETTE_BURGUNDY: StudioPalette = {
  bgDeep: "#25060E",
  bgMid: "#5D1023",
  bgGlow: "#8F1E39",
  rimHighlight: "#E9A2B3",
  fgText: "#FAFAFA",
  fgMuted: "rgba(250, 245, 246, 0.78)",
  wordColor: "rgba(255, 250, 251, 0.96)",
  ctaBg: "#FFFFFF",
  ctaText: "#140409",
  editorialAccent: "#6E1329",
  editorialTint: "#FBF5F6",
};

const PALETTE_GLACIER: StudioPalette = {
  bgDeep: "#142736",
  bgMid: "#2B516D",
  bgGlow: "#4E7F9F",
  rimHighlight: "#C6E3F5",
  fgText: "#F8FBFE",
  fgMuted: "rgba(240, 248, 255, 0.78)",
  wordColor: "rgba(248, 252, 255, 0.96)",
  ctaBg: "#FFFFFF",
  ctaText: "#0E1D28",
  editorialAccent: "#2E5B7B",
  editorialTint: "#F4F8FB",
};

const PALETTE_SILVER: StudioPalette = {
  bgDeep: "#26282C",
  bgMid: "#4F545D",
  bgGlow: "#7B828E",
  rimHighlight: "#ECEFF4",
  fgText: "#FFFFFF",
  fgMuted: "rgba(248, 249, 251, 0.78)",
  wordColor: "rgba(255, 255, 255, 0.95)",
  ctaBg: "#FFFFFF",
  ctaText: "#141619",
  editorialAccent: "#4E545E",
  editorialTint: "#F6F7F8",
};

const PALETTE_BLACK: StudioPalette = {
  bgDeep: "#090A0D",
  bgMid: "#1B1D23",
  bgGlow: "#363A46",
  rimHighlight: "#A8B0C0",
  fgText: "#F7F8FA",
  fgMuted: "rgba(240, 242, 246, 0.75)",
  wordColor: "rgba(250, 251, 253, 0.94)",
  ctaBg: "#FFFFFF",
  ctaText: "#0B0C0F",
  editorialAccent: "#1F2229",
  editorialTint: "#F5F6F7",
};

const PALETTE_SKY_BLUE: StudioPalette = {
  bgDeep: "#182D42",
  bgMid: "#345C82",
  bgGlow: "#5B8DB8",
  rimHighlight: "#D2E8FA",
  fgText: "#F8FBFF",
  fgMuted: "rgba(242, 248, 255, 0.78)",
  wordColor: "rgba(250, 253, 255, 0.95)",
  ctaBg: "#FFFFFF",
  ctaText: "#102030",
  editorialAccent: "#345C82",
  editorialTint: "#F4F8FC",
};

const PALETTE_STARLIGHT: StudioPalette = {
  bgDeep: "#363028",
  bgMid: "#665B4B",
  bgGlow: "#94856F",
  rimHighlight: "#EFE4D3",
  fgText: "#FCFBF8",
  fgMuted: "rgba(252, 249, 242, 0.78)",
  wordColor: "rgba(255, 252, 247, 0.95)",
  ctaBg: "#FFFFFF",
  ctaText: "#1F1B16",
  editorialAccent: "#6E614E",
  editorialTint: "#FAF8F4",
};

const PALETTE_DARK_BRONZE: StudioPalette = {
  bgDeep: "#221610",
  bgMid: "#513324",
  bgGlow: "#82543B",
  rimHighlight: "#DFB89F",
  fgText: "#FDF9F6",
  fgMuted: "rgba(253, 247, 242, 0.78)",
  wordColor: "rgba(255, 250, 246, 0.95)",
  ctaBg: "#FFFFFF",
  ctaText: "#1C110B",
  editorialAccent: "#643F2C",
  editorialTint: "#FAF6F3",
};

const PALETTE_TITANIUM: StudioPalette = {
  bgDeep: "#24221F",
  bgMid: "#4E4942",
  bgGlow: "#7B746A",
  rimHighlight: "#E4DDD3",
  fgText: "#FAF9F7",
  fgMuted: "rgba(250, 248, 244, 0.78)",
  wordColor: "rgba(255, 253, 250, 0.95)",
  ctaBg: "#FFFFFF",
  ctaText: "#191714",
  editorialAccent: "#59534B",
  editorialTint: "#F8F7F5",
};

const PALETTE_SAGE: StudioPalette = {
  bgDeep: "#18251E",
  bgMid: "#365041",
  bgGlow: "#5B7D69",
  rimHighlight: "#CBE0D2",
  fgText: "#F7FBF8",
  fgMuted: "rgba(244, 250, 246, 0.78)",
  wordColor: "rgba(250, 253, 251, 0.95)",
  ctaBg: "#FFFFFF",
  ctaText: "#121D17",
  editorialAccent: "#3B5948",
  editorialTint: "#F4F8F5",
};

const PALETTE_LAVENDER: StudioPalette = {
  bgDeep: "#251E35",
  bgMid: "#4D3E6B",
  bgGlow: "#76629E",
  rimHighlight: "#DDD2F2",
  fgText: "#FAF8FD",
  fgMuted: "rgba(248, 244, 253, 0.78)",
  wordColor: "rgba(253, 250, 255, 0.95)",
  ctaBg: "#FFFFFF",
  ctaText: "#181324",
  editorialAccent: "#564578",
  editorialTint: "#F7F5FB",
};

const PALETTE_PEARL_WHITE: StudioPalette = {
  bgDeep: "#272A30",
  bgMid: "#4C535E",
  bgGlow: "#788291",
  rimHighlight: "#F4F6FA",
  fgText: "#FFFFFF",
  fgMuted: "rgba(248, 250, 253, 0.8)",
  wordColor: "rgba(255, 255, 255, 0.96)",
  ctaBg: "#FFFFFF",
  ctaText: "#16191F",
  editorialAccent: "#47505E",
  editorialTint: "#F6F7F9",
};

const PALETTE_OLIVE: StudioPalette = {
  bgDeep: "#1E2216",
  bgMid: "#424B30",
  bgGlow: "#6A764F",
  rimHighlight: "#D2DBBE",
  fgText: "#FAFBF7",
  fgMuted: "rgba(247, 250, 242, 0.78)",
  wordColor: "rgba(252, 253, 249, 0.95)",
  ctaBg: "#FFFFFF",
  ctaText: "#161A10",
  editorialAccent: "#495435",
  editorialTint: "#F6F8F3",
};

const IPHONE_18_PRO_FINISHES: ProductFinish[] = [
  {
    id: "burgundy",
    name: "Burgundy",
    nameRu: "Бордовый",
    swatchHex: "#6D152B",
    swatchRingHex: "#E8A0B2",
    materialNote: "Анодированный цельный алюминий и заднее стекло Ceramic Shield",
    palette: PALETTE_BURGUNDY,
  },
  {
    id: "glacier",
    name: "Glacier",
    nameRu: "Ледяной голубой",
    swatchHex: "#5B84A0",
    swatchRingHex: "#C9E4F6",
    materialNote: "Анодированный цельный алюминий и заднее стекло Ceramic Shield",
    palette: PALETTE_GLACIER,
  },
  {
    id: "silver",
    name: "Silver",
    nameRu: "Серебристый",
    swatchHex: "#C9CDD4",
    swatchRingHex: "#FFFFFF",
    materialNote: "Анодированный цельный алюминий и заднее стекло Ceramic Shield",
    palette: PALETTE_SILVER,
  },
  {
    id: "black",
    name: "Black",
    nameRu: "Чёрный",
    swatchHex: "#1C1E22",
    swatchRingHex: "#AEB5C2",
    materialNote: "Анодированный цельный алюминий и заднее стекло Ceramic Shield",
    palette: PALETTE_BLACK,
  },
];

function makeMediaSpec(
  slug: string,
  meta: { firstFrameNote: string; lastFrameNote: string; motionDirection: string }
): ProductMediaSpec {
  const base = `/studio/${slug}`;
  return {
    heroCutoutDesktop: (finishId: string) =>
      `${base}/hero-desktop-${finishId}.png`,
    heroCutoutMobile: (finishId: string) =>
      `${base}/hero-mobile-${finishId}.png`,
    revealVideoPath: `${base}/reveal.mp4`,
    firstFramePoster: `${base}/first-frame.png`,
    lastFramePoster: `${base}/last-frame.png`,
    mobilePoster: `${base}/mobile-poster.png`,
    macroImage: (finishId: string) => `${base}/macro-${finishId}.png`,
    studioView: (finishId: string) => `${base}/studio-${finishId}.png`,
    profileView: (finishId: string) => `${base}/profile-${finishId}.png`,
    frontView: (finishId: string) => `${base}/front-${finishId}.png`,
    ...meta,
  };
}

export const PRODUCTS: ProductRecord[] = [
  // =========================================================================
  // 1. iPhone 18 Pro (Hero Category #1 — Burgundy)
  // =========================================================================
  {
    slug: "iphone-18-pro",
    category: "iphone",
    officialName: "iPhone 18 Pro",
    shortName: "iPhone 18 Pro",
    generation: "Поколение 18 Pro (A20 Pro)",
    releaseYear: 2026,
    region: "Global / Unlocked (eSIM)",
    verifiedAt: "2026-12-18",
    isCategoryHero: true,
    factualLead:
      "Цельный алюминиевый корпус, экран 6,3 дюйма с ProMotion 120 Гц и основная камера 48 МП с переменной диафрагмой.",
    detailHighlight: {
      title: "Переменная диафрагма от ƒ/1.48 до ƒ/4.0",
      body: "Основная камера Fusion 48 МП физически меняет раскрытие лепестков: на ƒ/1.48 собирает больше света вечером, а на ƒ/4.0 держит резкими передний и задний планы без цифровой обрезки.",
      metricLabel: "Диапазон диафрагмы",
      metricValue: "ƒ/1.48 — ƒ/4.0",
    },
    dimensionsMm: { width: 71.9, height: 150.0, depth: 8.75 },
    weightGrams: 211,
    compareMetrics: {
      display: "6,3″ Super Retina XDR, 120 Гц",
      chip: "Apple A20 Pro",
      weight: "211 г",
      storageOrBattery: "256 ГБ – 2 ТБ · до 34 ч видео",
      keyFeature: "Камера 48 МП с переменной диафрагмой и зум 8x",
    },
    finishes: IPHONE_18_PRO_FINISHES,
    defaultFinishId: "burgundy",
    optionGroups: [
      {
        key: "storage",
        label: "Память",
        values: [
          { id: "256gb", label: "256 ГБ" },
          { id: "512gb", label: "512 ГБ" },
          { id: "1tb", label: "1 ТБ" },
          { id: "2tb", label: "2 ТБ" },
        ],
      },
    ],
    variants: IPHONE_18_PRO_FINISHES.flatMap((finish) =>
      (["256gb", "512gb", "1tb", "2tb"] as const).map((storage) => {
        const capLabel =
          storage === "256gb"
            ? "256 ГБ"
            : storage === "512gb"
            ? "512 ГБ"
            : storage === "1tb"
            ? "1 ТБ"
            : "2 ТБ";
        return {
          variantId: `iphone-18-pro-${finish.id}-${storage}`,
          productSlug: "iphone-18-pro",
          finishId: finish.id,
          storage,
          sku: `IP18P-${finish.id.slice(0, 3).toUpperCase()}-${storage.toUpperCase()}`,
          summaryRu: `${finish.name}, ${capLabel}`,
        };
      })
    ),
    defaultVariantId: "iphone-18-pro-burgundy-256gb",
    specs: [
      { group: "Экран", label: "Диагональ и матрица", value: "6,3″ Super Retina XDR OLED, 2622×1206, 460 ppi" },
      { group: "Экран", label: "Частота и яркость", value: "ProMotion до 120 Гц, Always-On, пиковая яркость 3000 нит на солнце" },
      { group: "Производительность", label: "Чип", value: "A20 Pro: 6-ядерный CPU, 7-ядерный GPU, Dual 16-ядерный Neural Engine" },
      { group: "Производительность", label: "Охлаждение", value: "Испарительная камера с увеличенной в 3 раза площадью отвода тепла" },
      { group: "Камера", label: "Основная система", value: "48 МП Fusion Main (ƒ/1.48–ƒ/4.0), 48 МП Ultra Wide, 48 МП Telephoto 4x/8x" },
      { group: "Камера", label: "Фронтальная камера", value: "18 МП Center Stage, ƒ/1.9, Dual Capture" },
      { group: "Корпус и габариты", label: "Материалы", value: "Цельный анодированный алюминий, Ceramic Shield 2 спереди, Ceramic Shield сзади" },
      { group: "Корпус и габариты", label: "Размеры и вес", value: "150,0 × 71,9 × 8,75 мм · 211 г" },
      { group: "Питание и связь", label: "Автономность и связь", value: "До 34 ч видео, зарядка 50% за 15 мин, Wi-Fi 7 (N1), модем C2, USB-C" },
    ],
    inTheBox: [
      "iPhone 18 Pro с iOS 27",
      "Кабель USB-C в плетёной оплётке (1 м)",
      "Документация",
    ],
    compatibleAccessorySlugs: [
      "iphone-18-pro-techwoven-case",
      "magsafe-charger-25w",
      "airpods-pro-3",
    ],
    compatibilityReasons: {
      "iphone-18-pro-techwoven-case":
        "Вырез точно повторяет площадку камер iPhone 18 Pro и передаёт нажатия на Camera Control через сапфировую кнопку.",
      "magsafe-charger-25w":
        "Магнитное совмещение с корпусом iPhone 18 Pro и беспроводная зарядка Qi2 мощностью до 25 Вт.",
      "airpods-pro-3":
        "Мгновенное подключение по Bluetooth 6, точный поиск кейса через Ultra Wideband 2 и передача пульса в «Фитнес».",
    },
    specSources: [
      {
        label: "Apple Newsroom — анонс iPhone 18 Pro (9 сентября 2026)",
        url: "https://www.apple.com/newsroom/2026/09/apple-debuts-iphone-18-pro-and-iphone-18-pro-max/",
      },
      {
        label: "Apple Support — технические характеристики iPhone 18 Pro",
        url: "https://support.apple.com/en-us/148590",
      },
    ],
    media: makeMediaSpec("iphone-18-pro", {
      firstFrameNote:
        "Крупный план трёх объективов и фаски бордовой площадки камер в координатах первого экрана.",
      lastFrameNote:
        "Полный силуэт iPhone 18 Pro в ракурсе три четверти, совмещённый с интерактивным просмотрщиком.",
      motionDirection: "Отъезд по дуге от кольца телеобъектива с раскрытием боковой грани и корпуса.",
    }),
  },

  // =========================================================================
  // 2. iPhone 18 Pro Max
  // =========================================================================
  {
    slug: "iphone-18-pro-max",
    category: "iphone",
    officialName: "iPhone 18 Pro Max",
    shortName: "iPhone 18 Pro Max",
    generation: "Поколение 18 Pro Max (A20 Pro)",
    releaseYear: 2026,
    region: "Global / Unlocked (eSIM)",
    verifiedAt: "2026-12-18",
    factualLead:
      "Дисплей 6,9 дюйма, та же система камер с переменной диафрагмой и до 43 часов воспроизведения видео без подзарядки.",
    detailHighlight: {
      title: "До 43 часов видео и зарядка на 7 часов за 5 минут",
      body: "Увеличенный аккумулятор в сочетании с энергоэффективным модемом C2 и испарительной камерой даёт максимальную автономность в линейке iPhone 2026 года.",
      metricLabel: "Воспроизведение видео",
      metricValue: "до 43 часов",
    },
    dimensionsMm: { width: 78.0, height: 163.4, depth: 8.75 },
    weightGrams: 249,
    compareMetrics: {
      display: "6,9″ Super Retina XDR, 120 Гц",
      chip: "Apple A20 Pro",
      weight: "249 г",
      storageOrBattery: "256 ГБ – 2 ТБ · до 43 ч видео",
      keyFeature: "Максимальный экран 6,9″ и переменная диафрагма",
    },
    finishes: IPHONE_18_PRO_FINISHES,
    defaultFinishId: "glacier",
    optionGroups: [
      {
        key: "storage",
        label: "Память",
        values: [
          { id: "256gb", label: "256 ГБ" },
          { id: "512gb", label: "512 ГБ" },
          { id: "1tb", label: "1 ТБ" },
          { id: "2tb", label: "2 ТБ" },
        ],
      },
    ],
    variants: IPHONE_18_PRO_FINISHES.flatMap((finish) =>
      (["256gb", "512gb", "1tb", "2tb"] as const).map((storage) => {
        const capLabel =
          storage === "256gb"
            ? "256 ГБ"
            : storage === "512gb"
            ? "512 ГБ"
            : storage === "1tb"
            ? "1 ТБ"
            : "2 ТБ";
        return {
          variantId: `iphone-18-pro-max-${finish.id}-${storage}`,
          productSlug: "iphone-18-pro-max",
          finishId: finish.id,
          storage,
          sku: `IP18PM-${finish.id.slice(0, 3).toUpperCase()}-${storage.toUpperCase()}`,
          summaryRu: `${finish.name}, ${capLabel}`,
        };
      })
    ),
    defaultVariantId: "iphone-18-pro-max-glacier-256gb",
    specs: [
      { group: "Экран", label: "Диагональ и матрица", value: "6,9″ Super Retina XDR OLED, 2868×1320, 460 ppi" },
      { group: "Экран", label: "Частота и яркость", value: "ProMotion до 120 Гц, Always-On, пиковая яркость 3000 нит" },
      { group: "Производительность", label: "Чип", value: "A20 Pro: 6-ядерный CPU, 7-ядерный GPU, Dual 16-ядерный Neural Engine" },
      { group: "Камера", label: "Основная система", value: "48 МП Fusion Main (ƒ/1.48–ƒ/4.0), 48 МП Ultra Wide, 48 МП Telephoto 4x/8x" },
      { group: "Корпус и габариты", label: "Размеры и вес", value: "163,4 × 78,0 × 8,75 мм · 249 г" },
      { group: "Питание и связь", label: "Автономность", value: "До 43 ч видео, Wi-Fi 7 (N1), модем C2, 50% заряда за 15 мин" },
    ],
    inTheBox: [
      "iPhone 18 Pro Max с iOS 27",
      "Кабель USB-C в плетёной оплётке (1 м)",
      "Документация",
    ],
    compatibleAccessorySlugs: ["magsafe-charger-25w", "airpods-pro-3"],
    compatibilityReasons: {
      "magsafe-charger-25w":
        "Поддерживает быструю беспроводную зарядку MagSafe / Qi2 25 Вт без нагрева корпуса.",
      "airpods-pro-3":
        "Автоматическое переключение звука, пространственное аудио и поиск кейса по UWB.",
    },
    specSources: [
      {
        label: "Apple Support — технические характеристики iPhone 18 Pro Max",
        url: "https://support.apple.com/en-us/148591",
      },
      {
        label: "Apple Newsroom — анонс iPhone 18 Pro и 18 Pro Max",
        url: "https://www.apple.com/newsroom/2026/09/apple-debuts-iphone-18-pro-and-iphone-18-pro-max/",
      },
    ],
    media: makeMediaSpec("iphone-18-pro-max", {
      firstFrameNote: "Крупный план верхней грани и телеобъектива тетрапризмы 6,9-дюймового корпуса.",
      lastFrameNote: "Трёхчетвертной разворот всего корпуса iPhone 18 Pro Max с боковой рамкой.",
      motionDirection: "Высокая дуга от блока камер с плавным выравниванием вертикали 163,4 мм.",
    }),
  },

  // =========================================================================
  // 3. iPhone 17
  // =========================================================================
  {
    slug: "iphone-17",
    category: "iphone",
    officialName: "iPhone 17",
    shortName: "iPhone 17",
    generation: "Поколение 17 (A19)",
    releaseYear: 2025,
    region: "Global / Unlocked",
    verifiedAt: "2026-12-18",
    factualLead:
      "Лёгкий корпус 177 г, экран 6,3 дюйма с ProMotion 120 Гц и Ceramic Shield 2 в пяти оттенках.",
    detailHighlight: {
      title: "ProMotion 120 Гц и вес 177 граммов",
      body: "Базовая модель получила тот же 6,3-дюймовый OLED-дисплей 3000 нит с адаптивной частотой 120 Гц, оставаясь на 34 грамма легче версии Pro.",
      metricLabel: "Масса корпуса",
      metricValue: "177 г",
    },
    dimensionsMm: { width: 71.5, height: 149.6, depth: 7.95 },
    weightGrams: 177,
    compareMetrics: {
      display: "6,3″ Super Retina XDR, 120 Гц",
      chip: "Apple A19",
      weight: "177 г",
      storageOrBattery: "256 ГБ – 512 ГБ · толщина 7,95 мм",
      keyFeature: "Двойная камера 48 МП и лёгкий корпус 177 г",
    },
    finishes: [
      { id: "sage", name: "Sage", nameRu: "Шалфейный", swatchHex: "#697E6E", swatchRingHex: "#CBE0D2", materialNote: "Алюминий и прокрашенное стекло", palette: PALETTE_SAGE },
      { id: "lavender", name: "Lavender", nameRu: "Лавандовый", swatchHex: "#9284AE", swatchRingHex: "#DDD2F2", materialNote: "Алюминий и прокрашенное стекло", palette: PALETTE_LAVENDER },
      { id: "mist-blue", name: "Mist Blue", nameRu: "Дымчато-голубой", swatchHex: "#7A9BB5", swatchRingHex: "#D2E8FA", materialNote: "Алюминий и прокрашенное стекло", palette: PALETTE_GLACIER },
      { id: "white", name: "White", nameRu: "Белый", swatchHex: "#ECEEF2", swatchRingHex: "#FFFFFF", materialNote: "Алюминий и матовое стекло", palette: PALETTE_SILVER },
      { id: "black", name: "Black", nameRu: "Чёрный", swatchHex: "#1E2024", swatchRingHex: "#AEB5C2", materialNote: "Алюминий и прокрашенное стекло", palette: PALETTE_BLACK },
    ],
    defaultFinishId: "sage",
    optionGroups: [
      {
        key: "storage",
        label: "Память",
        values: [
          { id: "256gb", label: "256 ГБ" },
          { id: "512gb", label: "512 ГБ" },
        ],
      },
    ],
    variants: (["sage", "lavender", "mist-blue", "white", "black"] as const).flatMap(
      (finishId) =>
        (["256gb", "512gb"] as const).map((storage) => {
          const names: Record<string, string> = {
            sage: "Sage",
            lavender: "Lavender",
            "mist-blue": "Mist Blue",
            white: "White",
            black: "Black",
          };
          return {
            variantId: `iphone-17-${finishId}-${storage}`,
            productSlug: "iphone-17",
            finishId,
            storage,
            sku: `IP17-${finishId.slice(0, 3).toUpperCase()}-${storage.toUpperCase()}`,
            summaryRu: `${names[finishId]}, ${storage === "256gb" ? "256 ГБ" : "512 ГБ"}`,
          };
        })
    ),
    defaultVariantId: "iphone-17-sage-256gb",
    specs: [
      { group: "Экран", label: "Дисплей", value: "6,3″ Super Retina XDR OLED, 2622×1206, ProMotion до 120 Гц, 3000 нит" },
      { group: "Производительность", label: "Чип", value: "Apple A19 с поддержкой Apple Intelligence" },
      { group: "Камера", label: "Основная камера", value: "Двойная вертикальная система 48 МП Fusion + 48 МП Ultra Wide" },
      { group: "Корпус и габариты", label: "Размеры и вес", value: "149,6 × 71,5 × 7,95 мм · 177 г" },
      { group: "Корпус и габариты", label: "Защита", value: "Ceramic Shield 2 спереди, влагозащита IP68" },
    ],
    inTheBox: [
      "iPhone 17",
      "Кабель USB-C в плетёной оплётке (1 м)",
      "Документация",
    ],
    compatibleAccessorySlugs: ["magsafe-charger-25w", "airpods-5"],
    compatibilityReasons: {
      "magsafe-charger-25w": "Магнитная фиксация MagSafe и быстрая зарядка Qi2 25 Вт.",
      "airpods-5": "Открытые наушники с ANC и мгновенным переключением на iPhone 17.",
    },
    specSources: [
      {
        label: "Apple Support — технические характеристики iPhone 17",
        url: "https://support.apple.com/en-us/125089",
      },
    ],
    media: makeMediaSpec("iphone-17", {
      firstFrameNote: "Крупный план вертикального блока двух объективов на прокрашенном стекле.",
      lastFrameNote: "Полный силуэт iPhone 17 под углом три четверти с тонкой гранью 7,95 мм.",
      motionDirection: "Скольжение вниз вдоль вертикальной капсулы камер с разворотом в полный кадр.",
    }),
  },

  // =========================================================================
  // 4. MacBook Pro 14" (M5 Pro / M5 Max) — Hero Category #2
  // =========================================================================
  {
    slug: "macbook-pro-14-m5",
    category: "mac",
    officialName: "MacBook Pro 14″ (M5 Pro / M5 Max)",
    shortName: "MacBook Pro 14″",
    generation: "2026 (M5 Pro / M5 Max)",
    releaseYear: 2026,
    region: "US ANSI / RU гравировка по запросу",
    verifiedAt: "2026-12-18",
    isCategoryHero: true,
    factualLead:
      "Экран Liquid Retina XDR 14,2 дюйма, три порта Thunderbolt 5 и конфигурация памяти до 48 ГБ в корпусе толщиной 15,5 мм.",
    detailHighlight: {
      title: "Три порта Thunderbolt 5 и дисплей Liquid Retina XDR",
      body: "Пропускная способность до 120 Гбит/с позволяет подключить внешние мониторы и быстрые массивы NVMe без док-станции, сохраняя компактный формат 14,2 дюйма.",
      metricLabel: "Интерфейсы",
      metricValue: "3 × Thunderbolt 5 · HDMI · SDXC",
    },
    dimensionsMm: { width: 312.6, height: 221.2, depth: 15.5 },
    weightGrams: 1600,
    compareMetrics: {
      display: "14,2″ Liquid Retina XDR, 120 Гц",
      chip: "M5 Pro / M5 Max",
      weight: "1,60 кг",
      storageOrBattery: "24–48 ГБ ОЗУ · 512 ГБ – 2 ТБ SSD",
      keyFeature: "3 × Thunderbolt 5 и активное охлаждение",
    },
    finishes: [
      { id: "space-black", name: "Space Black", nameRu: "Чёрный космос", swatchHex: "#202226", swatchRingHex: "#B5BCC8", materialNote: "Анодированный алюминий с защитой от отпечатков", palette: PALETTE_BLACK },
      { id: "silver", name: "Silver", nameRu: "Серебристый", swatchHex: "#CACED4", swatchRingHex: "#FFFFFF", materialNote: "Фрезерованный алюминий", palette: PALETTE_SILVER },
    ],
    defaultFinishId: "space-black",
    optionGroups: [
      {
        key: "chip",
        label: "Чип",
        values: [
          { id: "m5pro", label: "M5 Pro" },
          { id: "m5max", label: "M5 Max" },
        ],
      },
      {
        key: "memory",
        label: "Объединённая память",
        values: [
          { id: "24", label: "24 ГБ" },
          { id: "36", label: "36 ГБ" },
          { id: "48", label: "48 ГБ" },
        ],
      },
      {
        key: "storage",
        label: "Накопитель SSD",
        values: [
          { id: "512", label: "512 ГБ" },
          { id: "1tb", label: "1 ТБ" },
          { id: "2tb", label: "2 ТБ" },
        ],
      },
    ],
    compatibilityConstraints: [
      {
        ruleDescription: "Связка чипа, памяти и SSD",
        check: (sel) => {
          if (sel.chip === "m5pro" && sel.memory === "36") {
            return "Объём 36 ГБ доступен только с чипом M5 Max. Для M5 Pro выберите 24 ГБ или 48 ГБ.";
          }
          if (sel.chip === "m5max" && sel.memory === "24") {
            return "Конфигурации с чипом M5 Max начинаются от 36 ГБ объединённой памяти.";
          }
          if (sel.chip === "m5max" && sel.storage === "512") {
            return "Для M5 Max накопитель начинается от 1 ТБ SSD.";
          }
          if (sel.chip === "m5pro" && sel.storage === "2tb") {
            return "Накопитель 2 ТБ в текущей поставке доступен в связке с M5 Max (48 ГБ).";
          }
          if (sel.chip === "m5pro" && sel.memory === "48" && sel.storage === "512") {
            return "Версия M5 Pro с 48 ГБ памяти поставляется с накопителем от 1 ТБ.";
          }
          if (sel.chip === "m5max" && sel.memory === "36" && sel.storage === "2tb") {
            return "Сочетание 2 ТБ SSD доступно в конфигурации M5 Max с 48 ГБ памяти.";
          }
          if (sel.chip === "m5max" && sel.memory === "48" && sel.storage === "1tb") {
            return "Версия M5 Max 48 ГБ укомплектована накопителем 2 ТБ.";
          }
          return null;
        },
      },
    ],
    variants: (["space-black", "silver"] as const).flatMap((finishId) => {
      const fName = finishId === "space-black" ? "Space Black" : "Silver";
      return [
        {
          variantId: `mbp14-${finishId}-m5pro-24-512`,
          productSlug: "macbook-pro-14-m5",
          finishId,
          chip: "m5pro",
          memory: "24",
          storage: "512",
          sku: `MBP14-${finishId === "space-black" ? "SB" : "SL"}-M5P-24-512`,
          summaryRu: `${fName}, M5 Pro, 24 ГБ, 512 ГБ SSD`,
        },
        {
          variantId: `mbp14-${finishId}-m5pro-24-1tb`,
          productSlug: "macbook-pro-14-m5",
          finishId,
          chip: "m5pro",
          memory: "24",
          storage: "1tb",
          sku: `MBP14-${finishId === "space-black" ? "SB" : "SL"}-M5P-24-1T`,
          summaryRu: `${fName}, M5 Pro, 24 ГБ, 1 ТБ SSD`,
        },
        {
          variantId: `mbp14-${finishId}-m5pro-48-1tb`,
          productSlug: "macbook-pro-14-m5",
          finishId,
          chip: "m5pro",
          memory: "48",
          storage: "1tb",
          sku: `MBP14-${finishId === "space-black" ? "SB" : "SL"}-M5P-48-1T`,
          summaryRu: `${fName}, M5 Pro, 48 ГБ, 1 ТБ SSD`,
        },
        {
          variantId: `mbp14-${finishId}-m5max-36-1tb`,
          productSlug: "macbook-pro-14-m5",
          finishId,
          chip: "m5max",
          memory: "36",
          storage: "1tb",
          sku: `MBP14-${finishId === "space-black" ? "SB" : "SL"}-M5M-36-1T`,
          summaryRu: `${fName}, M5 Max, 36 ГБ, 1 ТБ SSD`,
        },
        {
          variantId: `mbp14-${finishId}-m5max-48-2tb`,
          productSlug: "macbook-pro-14-m5",
          finishId,
          chip: "m5max",
          memory: "48",
          storage: "2tb",
          sku: `MBP14-${finishId === "space-black" ? "SB" : "SL"}-M5M-48-2T`,
          summaryRu: `${fName}, M5 Max, 48 ГБ, 2 ТБ SSD`,
        },
      ];
    }),
    defaultVariantId: "mbp14-space-black-m5pro-24-512",
    specs: [
      { group: "Экран", label: "Дисплей", value: "14,2″ Liquid Retina XDR, 3024×1964, ProMotion до 120 Гц, 1600 нит HDR" },
      { group: "Производительность", label: "Чипы", value: "Apple M5 Pro или M5 Max, аппаратная трассировка лучей, Media Engine" },
      { group: "Корпус и габариты", label: "Размеры и вес", value: "312,6 × 221,2 × 15,5 мм · 1,60 кг (M5 Pro) / 1,62 кг (M5 Max)" },
      { group: "Питание и связь", label: "Порты", value: "3 × Thunderbolt 5 (USB-C), HDMI, слот SDXC, MagSafe 3, 3,5 мм" },
      { group: "Особенности", label: "ОС", value: "macOS 27 Golden Gate" },
    ],
    inTheBox: [
      "MacBook Pro 14″",
      "Кабель USB-C — MagSafe 3 (2 м)",
      "Адаптер питания USB-C",
    ],
    compatibleAccessorySlugs: ["airpods-pro-3", "magsafe-charger-25w"],
    compatibilityReasons: {
      "airpods-pro-3": "Автоматическое переключение между MacBook Pro и iPhone, пространственный звук.",
      "magsafe-charger-25w": "Подключается к свободному порту Thunderbolt 5 для зарядки iPhone на рабочем столе.",
    },
    specSources: [
      {
        label: "Apple Support — технические характеристики MacBook Pro 14″ (M5 Pro / M5 Max)",
        url: "https://support.apple.com/en-us/126318",
      },
      {
        label: "Apple Support — идентификация моделей MacBook Pro",
        url: "https://support.apple.com/en-in/108052",
      },
    ],
    media: makeMediaSpec("macbook-pro-14-m5", {
      firstFrameNote: "Тонкий блик вдоль фаски приоткрытой алюминиевой крышки и выемки для пальца.",
      lastFrameNote: "Ноутбук раскрыт под рабочим углом 112° в ракурсе три четверти с видимым блоком портов.",
      motionDirection: "Свет скользит по кромке открывающейся крышки с выходом на общий трёхчетвертной ракурс.",
    }),
  },

  // =========================================================================
  // 5. MacBook Air 13" (M5)
  // =========================================================================
  {
    slug: "macbook-air-13-m5",
    category: "mac",
    officialName: "MacBook Air 13″ (M5)",
    shortName: "MacBook Air 13″",
    generation: "2026 (M5)",
    releaseYear: 2026,
    region: "US ANSI / RU гравировка по запросу",
    verifiedAt: "2026-12-18",
    factualLead:
      "Бесшумный корпус толщиной 11,3 мм и весом 1,23 кг, чип M5 с 10-ядерным CPU и до 18 часов видео.",
    detailHighlight: {
      title: "Толщина 11,3 мм без вентиляторов на чипе M5",
      body: "Десятиядерный M5 с пропускной способностью памяти 153 ГБ/с работает полностью бесшумно и держит заряд до 18 часов в дороге.",
      metricLabel: "Толщина и масса",
      metricValue: "11,3 мм · 1,23 кг",
    },
    dimensionsMm: { width: 304.1, height: 215.0, depth: 11.3 },
    weightGrams: 1230,
    compareMetrics: {
      display: "13,6″ Liquid Retina, 1 млрд цветов",
      chip: "Apple M5 (10-ядерный CPU)",
      weight: "1,23 кг",
      storageOrBattery: "16–24 ГБ ОЗУ · до 18 ч видео",
      keyFeature: "Толщина 11,3 мм и пассивное охлаждение",
    },
    finishes: [
      { id: "sky-blue", name: "Sky Blue", nameRu: "Небесно-голубой", swatchHex: "#7DA2C2", swatchRingHex: "#D2E8FA", materialNote: "Анодированный алюминий", palette: PALETTE_SKY_BLUE },
      { id: "midnight", name: "Midnight", nameRu: "Тёмная ночь", swatchHex: "#1E2531", swatchRingHex: "#AAB8CC", materialNote: "Анодированный алюминий", palette: PALETTE_BLACK },
      { id: "starlight", name: "Starlight", nameRu: "Сияющая звезда", swatchHex: "#D6CCB9", swatchRingHex: "#F5EBDD", materialNote: "Анодированный алюминий", palette: PALETTE_STARLIGHT },
      { id: "silver", name: "Silver", nameRu: "Серебристый", swatchHex: "#CACED4", swatchRingHex: "#FFFFFF", materialNote: "Анодированный алюминий", palette: PALETTE_SILVER },
    ],
    defaultFinishId: "sky-blue",
    optionGroups: [
      {
        key: "memory",
        label: "Объединённая память",
        values: [
          { id: "16", label: "16 ГБ" },
          { id: "24", label: "24 ГБ" },
        ],
      },
      {
        key: "storage",
        label: "Накопитель SSD",
        values: [
          { id: "512", label: "512 ГБ" },
          { id: "1tb", label: "1 ТБ" },
        ],
      },
    ],
    compatibilityConstraints: [
      {
        ruleDescription: "Накопитель 1 ТБ доступен с 24 ГБ памяти",
        check: (sel) => {
          if (sel.memory === "16" && sel.storage === "1tb") {
            return "Накопитель 1 ТБ в наличии в сборке с 24 ГБ объединённой памяти.";
          }
          return null;
        },
      },
    ],
    variants: (["sky-blue", "midnight", "starlight", "silver"] as const).flatMap(
      (finishId) => {
        const names: Record<string, string> = {
          "sky-blue": "Sky Blue",
          midnight: "Midnight",
          starlight: "Starlight",
          silver: "Silver",
        };
        return [
          {
            variantId: `mba13-${finishId}-16-512`,
            productSlug: "macbook-air-13-m5",
            finishId,
            memory: "16",
            storage: "512",
            sku: `MBA13-${finishId.slice(0, 2).toUpperCase()}-16-512`,
            summaryRu: `${names[finishId]}, M5, 16 ГБ, 512 ГБ SSD`,
          },
          {
            variantId: `mba13-${finishId}-24-512`,
            productSlug: "macbook-air-13-m5",
            finishId,
            memory: "24",
            storage: "512",
            sku: `MBA13-${finishId.slice(0, 2).toUpperCase()}-24-512`,
            summaryRu: `${names[finishId]}, M5, 24 ГБ, 512 ГБ SSD`,
          },
          {
            variantId: `mba13-${finishId}-24-1tb`,
            productSlug: "macbook-air-13-m5",
            finishId,
            memory: "24",
            storage: "1tb",
            sku: `MBA13-${finishId.slice(0, 2).toUpperCase()}-24-1T`,
            summaryRu: `${names[finishId]}, M5, 24 ГБ, 1 ТБ SSD`,
          },
        ];
      }
    ),
    defaultVariantId: "mba13-sky-blue-16-512",
    specs: [
      { group: "Экран", label: "Дисплей", value: "13,6″ Liquid Retina, поддержка 1 млрд цветов, P3, True Tone" },
      { group: "Производительность", label: "Чип", value: "Apple M5: 10-ядерный CPU, 8/10-ядерный GPU, 153 ГБ/с, 16-ядерный Neural Engine" },
      { group: "Корпус и габариты", label: "Размеры и вес", value: "304,1 × 215,0 × 11,3 мм · 1,23 кг" },
      { group: "Питание и связь", label: "Батарея и зарядка", value: "53,8 Вт·ч, до 18 ч видео, MagSafe 3 и 2 × Thunderbolt / USB 4" },
    ],
    inTheBox: [
      "MacBook Air 13″ (M5)",
      "Кабель USB-C — MagSafe 3 (2 м) в цвет корпуса",
      "Документация",
    ],
    compatibleAccessorySlugs: ["airpods-5", "magsafe-charger-25w"],
    compatibilityReasons: {
      "airpods-5": "Лёгкий повседневный комплект с автоматическим переключением в экосистеме Apple.",
      "magsafe-charger-25w": "Работает от USB-C порта ноутбука для зарядки iPhone рядом.",
    },
    specSources: [
      {
        label: "Apple Support — технические характеристики MacBook Air 13″ (M5)",
        url: "https://support.apple.com/en-us/126320",
      },
      {
        label: "Apple Newsroom — анонс MacBook Air с M5 (3 марта 2026)",
        url: "https://www.apple.com/newsroom/2026/03/apple-introduces-the-new-macbook-air-with-m5/",
      },
    ],
    media: makeMediaSpec("macbook-air-13-m5", {
      firstFrameNote: "Острая световая грань сверхтонкой крышки 11,3 мм в оттенке Sky Blue.",
      lastFrameNote: "Раскрытый силуэт MacBook Air 13″ в лёгком повороте три четверти.",
      motionDirection: "Плавное раскрытие крышки с пролётом камеры вдоль левой грани MagSafe 3.",
    }),
  },

  // =========================================================================
  // 6. iPad Pro 13" (M5) — Hero Category #3
  // =========================================================================
  {
    slug: "ipad-pro-13-m5",
    category: "ipad",
    officialName: "iPad Pro 13″ (M5)",
    shortName: "iPad Pro 13″",
    generation: "M5 (2025/2026)",
    releaseYear: 2025,
    region: "Global / Unlocked",
    verifiedAt: "2026-12-18",
    isCategoryHero: true,
    factualLead:
      "Самый тонкий корпус Apple — 5,1 мм — с двухслойным OLED-экраном Ultra Retina XDR и чипом M5.",
    detailHighlight: {
      title: "Профиль 5,1 мм и двухслойный Tandem OLED",
      body: "Две OLED-панели складывают яркость до 1000 нит по всей площади экрана и 1600 нит в пике HDR при толщине корпуса всего 5,1 мм и массе 579 граммов.",
      metricLabel: "Толщина корпуса",
      metricValue: "5,1 мм",
    },
    dimensionsMm: { width: 215.5, height: 281.6, depth: 5.1 },
    weightGrams: 579,
    compareMetrics: {
      display: "13″ Ultra Retina XDR Tandem OLED, 120 Гц",
      chip: "Apple M5",
      weight: "579 г",
      storageOrBattery: "256 ГБ – 2 ТБ · толщина 5,1 мм",
      keyFeature: "Tandem OLED 1600 нит и Apple Pencil Pro",
    },
    finishes: [
      { id: "space-black", name: "Space Black", nameRu: "Чёрный космос", swatchHex: "#202226", swatchRingHex: "#B8BFC9", materialNote: "Анодированный алюминий 5,1 мм", palette: PALETTE_BLACK },
      { id: "silver", name: "Silver", nameRu: "Серебристый", swatchHex: "#CACED4", swatchRingHex: "#FFFFFF", materialNote: "Анодированный алюминий 5,1 мм", palette: PALETTE_SILVER },
    ],
    defaultFinishId: "space-black",
    optionGroups: [
      {
        key: "storage",
        label: "Память",
        values: [
          { id: "256", label: "256 ГБ" },
          { id: "512", label: "512 ГБ" },
          { id: "1tb", label: "1 ТБ" },
        ],
      },
      {
        key: "connectivity",
        label: "Связь",
        values: [
          { id: "wifi", label: "Wi-Fi" },
          { id: "cell", label: "Wi-Fi + Cellular" },
        ],
      },
    ],
    compatibilityConstraints: [
      {
        ruleDescription: "Версия Cellular в наличии с 512 ГБ",
        check: (sel) => {
          if (sel.connectivity === "cell" && sel.storage !== "512") {
            return "Модуль Wi-Fi + Cellular сейчас доступен в конфигурации 512 ГБ.";
          }
          return null;
        },
      },
    ],
    variants: (["space-black", "silver"] as const).flatMap((finishId) => {
      const fName = finishId === "space-black" ? "Space Black" : "Silver";
      return [
        { variantId: `ipad-pro-13-${finishId}-256-wifi`, productSlug: "ipad-pro-13-m5", finishId, storage: "256", connectivity: "wifi", sku: `IPP13-${finishId === "space-black" ? "SB" : "SL"}-256W`, summaryRu: `${fName}, 256 ГБ, Wi-Fi` },
        { variantId: `ipad-pro-13-${finishId}-512-wifi`, productSlug: "ipad-pro-13-m5", finishId, storage: "512", connectivity: "wifi", sku: `IPP13-${finishId === "space-black" ? "SB" : "SL"}-512W`, summaryRu: `${fName}, 512 ГБ, Wi-Fi` },
        { variantId: `ipad-pro-13-${finishId}-1tb-wifi`, productSlug: "ipad-pro-13-m5", finishId, storage: "1tb", connectivity: "wifi", sku: `IPP13-${finishId === "space-black" ? "SB" : "SL"}-1TW`, summaryRu: `${fName}, 1 ТБ, Wi-Fi` },
        { variantId: `ipad-pro-13-${finishId}-512-cell`, productSlug: "ipad-pro-13-m5", finishId, storage: "512", connectivity: "cell", sku: `IPP13-${finishId === "space-black" ? "SB" : "SL"}-512C`, summaryRu: `${fName}, 512 ГБ, Wi-Fi + Cellular` },
      ];
    }),
    defaultVariantId: "ipad-pro-13-space-black-256-wifi",
    specs: [
      { group: "Экран", label: "Дисплей", value: "13″ Ultra Retina XDR Tandem OLED, 2752×2064, 264 ppi, ProMotion 10–120 Гц" },
      { group: "Экран", label: "Яркость и контраст", value: "1000 нит SDR/XDR, 1600 нит пик HDR, 2 000 000:1" },
      { group: "Производительность", label: "Чип", value: "Apple M5" },
      { group: "Корпус и габариты", label: "Размеры и вес", value: "281,6 × 215,5 × 5,1 мм · 579 г (Wi-Fi) / 582 г (Cellular)" },
      { group: "Особенности", label: "Стилус", value: "Поддержка Apple Pencil Pro и наведения hover" },
    ],
    inTheBox: [
      "iPad Pro 13″ (M5)",
      "Кабель USB-C в плетёной оплётке (1 м)",
      "Документация",
    ],
    compatibleAccessorySlugs: ["apple-pencil-pro", "airpods-pro-3"],
    compatibilityReasons: {
      "apple-pencil-pro": "Магнитная зарядка на боковой грани, поддержка наведения hover, сжатия и вращения пера.",
      "airpods-pro-3": "Низкая задержка и пространственный звук при монтаже видео на iPad Pro.",
    },
    specSources: [
      {
        label: "Apple Support — технические характеристики iPad Pro 13″ (M5)",
        url: "https://support.apple.com/en-us/125407",
      },
    ],
    media: makeMediaSpec("ipad-pro-13-m5", {
      firstFrameNote: "Бритвенно тонкий профиль 5,1 мм в контровом свете.",
      lastFrameNote: "Поворот к полной плоскости экрана Ultra Retina XDR и алюминиевой рамке.",
      motionDirection: "Чистый разворот на 70° от узкой боковой кромки к широкой плоскости корпуса.",
    }),
  },

  // =========================================================================
  // 7. iPad Air 11" (M4)
  // =========================================================================
  {
    slug: "ipad-air-11-m4",
    category: "ipad",
    officialName: "iPad Air 11″ (M4)",
    shortName: "iPad Air 11″",
    generation: "M4 (2026)",
    releaseYear: 2026,
    region: "Global / Unlocked",
    verifiedAt: "2026-12-18",
    factualLead:
      "Компактный планшет 11 дюймов на чипе M4 с 12 ГБ объединённой памяти и поддержкой Apple Pencil Pro.",
    detailHighlight: {
      title: "Чип M4 и 12 ГБ памяти в формате 464 грамма",
      body: "Восьмиядерный M4 с аппаратной трассировкой лучей и альбомной камерой 12 МП Center Stage закрывает заметки, ретушь и видеозвонки в компактном корпусе.",
      metricLabel: "Память и вес",
      metricValue: "12 ГБ ОЗУ · 464 г",
    },
    dimensionsMm: { width: 178.5, height: 247.6, depth: 6.1 },
    weightGrams: 464,
    compareMetrics: {
      display: "11″ Liquid Retina, 2360×1640",
      chip: "Apple M4 (12 ГБ ОЗУ)",
      weight: "464 г",
      storageOrBattery: "128–256 ГБ · толщина 6,1 мм",
      keyFeature: "Чип M4 и совместимость с Apple Pencil Pro",
    },
    finishes: [
      { id: "blue", name: "Blue", nameRu: "Голубой", swatchHex: "#7A9AB4", swatchRingHex: "#CBE3F5", materialNote: "Анодированный алюминий", palette: PALETTE_SKY_BLUE },
      { id: "purple", name: "Purple", nameRu: "Фиолетовый", swatchHex: "#9285AB", swatchRingHex: "#DDD2F2", materialNote: "Анодированный алюминий", palette: PALETTE_LAVENDER },
      { id: "starlight", name: "Starlight", nameRu: "Сияющая звезда", swatchHex: "#D8CEBC", swatchRingHex: "#F5EBDD", materialNote: "Анодированный алюминий", palette: PALETTE_STARLIGHT },
      { id: "space-gray", name: "Space Gray", nameRu: "Серый космос", swatchHex: "#62666D", swatchRingHex: "#D6DBE2", materialNote: "Анодированный алюминий", palette: PALETTE_SILVER },
    ],
    defaultFinishId: "blue",
    optionGroups: [
      {
        key: "storage",
        label: "Память",
        values: [
          { id: "128", label: "128 ГБ" },
          { id: "256", label: "256 ГБ" },
        ],
      },
      {
        key: "connectivity",
        label: "Связь",
        values: [
          { id: "wifi", label: "Wi-Fi" },
          { id: "cell", label: "Wi-Fi + Cellular" },
        ],
      },
    ],
    compatibilityConstraints: [
      {
        ruleDescription: "Cellular доступен в цвете Blue 256 ГБ",
        check: (sel) => {
          if (sel.connectivity === "cell" && sel.storage === "128") {
            return "Версия с сотовым модулем поставляется с накопителем 256 ГБ.";
          }
          return null;
        },
      },
    ],
    variants: [
      { variantId: "ipad-air-11-blue-128-wifi", productSlug: "ipad-air-11-m4", finishId: "blue", storage: "128", connectivity: "wifi", sku: "IPA11-BL-128W", summaryRu: "Blue, 128 ГБ, Wi-Fi" },
      { variantId: "ipad-air-11-blue-256-wifi", productSlug: "ipad-air-11-m4", finishId: "blue", storage: "256", connectivity: "wifi", sku: "IPA11-BL-256W", summaryRu: "Blue, 256 ГБ, Wi-Fi" },
      { variantId: "ipad-air-11-blue-256-cell", productSlug: "ipad-air-11-m4", finishId: "blue", storage: "256", connectivity: "cell", sku: "IPA11-BL-256C", summaryRu: "Blue, 256 ГБ, Wi-Fi + Cellular" },
      { variantId: "ipad-air-11-purple-128-wifi", productSlug: "ipad-air-11-m4", finishId: "purple", storage: "128", connectivity: "wifi", sku: "IPA11-PU-128W", summaryRu: "Purple, 128 ГБ, Wi-Fi" },
      { variantId: "ipad-air-11-purple-256-wifi", productSlug: "ipad-air-11-m4", finishId: "purple", storage: "256", connectivity: "wifi", sku: "IPA11-PU-256W", summaryRu: "Purple, 256 ГБ, Wi-Fi" },
      { variantId: "ipad-air-11-starlight-128-wifi", productSlug: "ipad-air-11-m4", finishId: "starlight", storage: "128", connectivity: "wifi", sku: "IPA11-ST-128W", summaryRu: "Starlight, 128 ГБ, Wi-Fi" },
      { variantId: "ipad-air-11-starlight-256-wifi", productSlug: "ipad-air-11-m4", finishId: "starlight", storage: "256", connectivity: "wifi", sku: "IPA11-ST-256W", summaryRu: "Starlight, 256 ГБ, Wi-Fi" },
      { variantId: "ipad-air-11-space-gray-128-wifi", productSlug: "ipad-air-11-m4", finishId: "space-gray", storage: "128", connectivity: "wifi", sku: "IPA11-SG-128W", summaryRu: "Space Gray, 128 ГБ, Wi-Fi" },
      { variantId: "ipad-air-11-space-gray-256-wifi", productSlug: "ipad-air-11-m4", finishId: "space-gray", storage: "256", connectivity: "wifi", sku: "IPA11-SG-256W", summaryRu: "Space Gray, 256 ГБ, Wi-Fi" },
    ],
    defaultVariantId: "ipad-air-11-blue-128-wifi",
    specs: [
      { group: "Экран", label: "Дисплей", value: "11″ Liquid Retina IPS, 2360×1640, 264 ppi, P3, True Tone" },
      { group: "Производительность", label: "Чип и память", value: "Apple M4 (8-ядерный CPU, 9-ядерный GPU), 12 ГБ ОЗУ, 120 ГБ/с" },
      { group: "Камера", label: "Камеры", value: "12 МП Wide ƒ/1.8 сзади; альбомная 12 МП Center Stage спереди" },
      { group: "Корпус и габариты", label: "Размеры и вес", value: "247,6 × 178,5 × 6,1 мм · 464 г (Wi-Fi) / 465 г (Cellular)" },
    ],
    inTheBox: ["iPad Air 11″ (M4)", "Кабель USB-C (1 м)", "Документация"],
    compatibleAccessorySlugs: ["apple-pencil-pro", "airpods-5"],
    compatibilityReasons: {
      "apple-pencil-pro": "Магнитно крепится к боковой грани iPad Air M4 и поддерживает сжатие и тактильный отклик.",
      "airpods-5": "Удобные открытые наушники для звонков и видео на планшете.",
    },
    specSources: [
      {
        label: "Apple Support — технические характеристики iPad Air 11″ (M4)",
        url: "https://support.apple.com/en-us/126471",
      },
    ],
    media: makeMediaSpec("ipad-air-11-m4", {
      firstFrameNote: "Тонкая боковая грань 6,1 мм с магнитной зоной Apple Pencil и кнопкой Touch ID.",
      lastFrameNote: "Разворот планшета в полную плоскость под углом три четверти.",
      motionDirection: "Переход от ребра 6,1 мм к чистой плоскости голубого алюминия.",
    }),
  },

  // =========================================================================
  // 8. Apple Watch Series 12 — Hero Category #4
  // =========================================================================
  {
    slug: "apple-watch-series-12",
    category: "watch",
    officialName: "Apple Watch Series 12",
    shortName: "Watch Series 12",
    generation: "Series 12 (S11)",
    releaseYear: 2026,
    region: "Global",
    verifiedAt: "2026-12-18",
    isCategoryHero: true,
    factualLead:
      "Новая система датчиков здоровья с чипом S11, корпус 42 или 46 мм толщиной 9,7 мм и до 24 часов автономной работы.",
    detailHighlight: {
      title: "15 минут зарядки дают до 12 часов работы",
      body: "Обновлённый блок датчиков с чипом S11 снимает пульс и вариабельность сердечного ритма с повышенной частотой и рассчитывает индекс готовности к нагрузке.",
      metricLabel: "Быстрая зарядка",
      metricValue: "15 мин — до 12 ч",
    },
    dimensionsMm: { width: 40.0, height: 46.0, depth: 9.7 },
    weightGrams: 39.5,
    compareMetrics: {
      display: "42 мм / 46 мм OLED (до 1196 мм²)",
      chip: "Apple S11",
      weight: "32,2 г / 39,5 г",
      storageOrBattery: "до 24 ч · толщина 9,7 мм",
      keyFeature: "Health Sensing System и ремешки 42/46 мм",
    },
    finishes: [
      { id: "dark-bronze", name: "Dark Bronze", nameRu: "Тёмная бронза (алюминий)", swatchHex: "#694534", swatchRingHex: "#DFB89F", materialNote: "Анодированный алюминий", palette: PALETTE_DARK_BRONZE },
      { id: "black", name: "Black", nameRu: "Чёрный (алюминий)", swatchHex: "#1D1F23", swatchRingHex: "#B5BCC8", materialNote: "Анодированный алюминий", palette: PALETTE_BLACK },
      { id: "light-gold", name: "Light Gold", nameRu: "Светлое золото (алюминий)", swatchHex: "#D2BFA1", swatchRingHex: "#F4E7D1", materialNote: "Анодированный алюминий", palette: PALETTE_STARLIGHT },
      { id: "natural-titanium", name: "Natural Titanium", nameRu: "Натуральный титан", swatchHex: "#9F988D", swatchRingHex: "#E8E1D6", materialNote: "Полированный титан, только 46 мм GPS + Cellular", palette: PALETTE_TITANIUM },
    ],
    defaultFinishId: "dark-bronze",
    optionGroups: [
      {
        key: "caseSize",
        label: "Размер корпуса и ремешка",
        values: [
          { id: "42", label: "42 мм", detail: "Совместим с ремешками 38/40/41/42 мм" },
          { id: "46", label: "46 мм", detail: "Совместим с ремешками 44/45/46/49 мм" },
        ],
      },
      {
        key: "connectivity",
        label: "Связь",
        values: [
          { id: "gps", label: "GPS" },
          { id: "cell", label: "GPS + Cellular" },
        ],
      },
    ],
    compatibilityConstraints: [
      {
        ruleDescription: "Связь размера корпуса, материала и сотового модуля",
        check: (sel) => {
          if (sel.caseSize === "42" && sel.connectivity === "cell") {
            return "Версия GPS + Cellular сейчас доступна для корпуса 46 мм (ремешки 44–49 мм).";
          }
          return null;
        },
      },
    ],
    variants: [
      { variantId: "watch-s12-dark-bronze-42-gps", productSlug: "apple-watch-series-12", finishId: "dark-bronze", caseSize: "42", connectivity: "gps", sku: "AWS12-DB-42G", summaryRu: "Dark Bronze, 42 мм (ремешки 40–42 мм), GPS" },
      { variantId: "watch-s12-dark-bronze-46-gps", productSlug: "apple-watch-series-12", finishId: "dark-bronze", caseSize: "46", connectivity: "gps", sku: "AWS12-DB-46G", summaryRu: "Dark Bronze, 46 мм (ремешки 44–49 мм), GPS" },
      { variantId: "watch-s12-dark-bronze-46-cell", productSlug: "apple-watch-series-12", finishId: "dark-bronze", caseSize: "46", connectivity: "cell", sku: "AWS12-DB-46C", summaryRu: "Dark Bronze, 46 мм (ремешки 44–49 мм), GPS + Cellular" },
      { variantId: "watch-s12-black-42-gps", productSlug: "apple-watch-series-12", finishId: "black", caseSize: "42", connectivity: "gps", sku: "AWS12-BK-42G", summaryRu: "Black, 42 мм (ремешки 40–42 мм), GPS" },
      { variantId: "watch-s12-black-46-gps", productSlug: "apple-watch-series-12", finishId: "black", caseSize: "46", connectivity: "gps", sku: "AWS12-BK-46G", summaryRu: "Black, 46 мм (ремешки 44–49 мм), GPS" },
      { variantId: "watch-s12-black-46-cell", productSlug: "apple-watch-series-12", finishId: "black", caseSize: "46", connectivity: "cell", sku: "AWS12-BK-46C", summaryRu: "Black, 46 мм (ремешки 44–49 мм), GPS + Cellular" },
      { variantId: "watch-s12-light-gold-42-gps", productSlug: "apple-watch-series-12", finishId: "light-gold", caseSize: "42", connectivity: "gps", sku: "AWS12-LG-42G", summaryRu: "Light Gold, 42 мм (ремешки 40–42 мм), GPS" },
      { variantId: "watch-s12-light-gold-46-gps", productSlug: "apple-watch-series-12", finishId: "light-gold", caseSize: "46", connectivity: "gps", sku: "AWS12-LG-46G", summaryRu: "Light Gold, 46 мм (ремешки 44–49 мм), GPS" },
      { variantId: "watch-s12-natural-titanium-46-cell", productSlug: "apple-watch-series-12", finishId: "natural-titanium", caseSize: "46", connectivity: "cell", sku: "AWS12-NT-46C", summaryRu: "Natural Titanium, 46 мм, GPS + Cellular" },
    ],
    defaultVariantId: "watch-s12-dark-bronze-46-gps",
    specs: [
      { group: "Экран", label: "Дисплей (46 мм)", value: "416×496 пикселей, площадь 1196 мм², Always-On OLED" },
      { group: "Производительность", label: "Чип", value: "Apple S11, поддержка Audio Intelligence (Live Rewind, Siri Recap)" },
      { group: "Корпус и габариты", label: "Размеры и вес", value: "46 × 40 × 9,7 мм · 39,5 г (алюминий GPS) / 44,9 г (титан)" },
      { group: "Питание и связь", label: "Автономность", value: "До 24 ч повседневной работы, 15 мин зарядки = до 12 ч работы" },
      { group: "Особенности", label: "Совместимость", value: "iPhone 11 или новее с iOS 27; ремешки 42 мм и 46 мм различаются по ширине замка" },
    ],
    inTheBox: [
      "Корпус Apple Watch Series 12",
      "Спортивный ремешок в размер корпуса",
      "Магнитный кабель быстрой зарядки USB-C (1 м)",
    ],
    compatibleAccessorySlugs: ["airpods-pro-3", "magsafe-charger-25w"],
    compatibilityReasons: {
      "airpods-pro-3": "Воспроизведение музыки и тренировок напрямую с часов без iPhone.",
      "magsafe-charger-25w": "Удобное дополнение на прикроватной тумбе для одновременной зарядки iPhone и Watch.",
    },
    specSources: [
      {
        label: "Apple — технические характеристики Apple Watch Series 12",
        url: "https://www.apple.com/apple-watch-series-12/specs/",
      },
      {
        label: "Apple Support — спецификации Apple Watch Series 12",
        url: "https://support.apple.com/en-us/148589",
      },
    ],
    media: makeMediaSpec("apple-watch-series-12", {
      firstFrameNote: "Макро заводной головки Digital Crown с насечкой и изгиба корпуса Dark Bronze.",
      lastFrameNote: "Полный изгиб корпуса Series 12 и ремешка в ракурсе три четверти.",
      motionDirection: "Облёт заводной головки по плавной дуге ремешка.",
    }),
  },

  // =========================================================================
  // 9. Apple Watch Ultra 4
  // =========================================================================
  {
    slug: "apple-watch-ultra-4",
    category: "watch",
    officialName: "Apple Watch Ultra 4",
    shortName: "Watch Ultra 4",
    generation: "Ultra 4 (S11)",
    releaseYear: 2026,
    region: "Global (GPS + Cellular)",
    verifiedAt: "2026-12-18",
    factualLead:
      "Титановый корпус 49 мм с плоским сапфировым стеклом, до 50 часов обычной работы и 45 часов уличных тренировок.",
    detailHighlight: {
      title: "До 50 часов без подзарядки в титане 49 мм",
      body: "Защищённый ободок вокруг плоского сапфирового экрана, чип S11 и кнопка действия выдерживают многодневные маршруты и погружения.",
      metricLabel: "Автономность",
      metricValue: "до 50 часов",
    },
    dimensionsMm: { width: 44.0, height: 49.0, depth: 12.0 },
    weightGrams: 63,
    compareMetrics: {
      display: "49 мм сапфировый экран, 422×514",
      chip: "Apple S11",
      weight: "63,0 г",
      storageOrBattery: "до 50 ч · GPS + Cellular",
      keyFeature: "Титановый корпус 49 мм и кнопка действия",
    },
    finishes: [
      { id: "natural", name: "Natural Titanium", nameRu: "Натуральный титан", swatchHex: "#9F988D", swatchRingHex: "#E8E1D6", materialNote: "Аэрокосмический титан 49 мм", palette: PALETTE_TITANIUM },
      { id: "black", name: "Black Titanium", nameRu: "Чёрный титан", swatchHex: "#202226", swatchRingHex: "#B5BCC8", materialNote: "Титан с DLC-покрытием 49 мм", palette: PALETTE_BLACK },
    ],
    defaultFinishId: "natural",
    optionGroups: [
      {
        key: "caseSize",
        label: "Корпус",
        values: [
          { id: "49", label: "49 мм", detail: "Совместим с ремешками 44/45/46/49 мм (запястье 130–210 мм)" },
        ],
      },
    ],
    variants: [
      { variantId: "watch-ultra-4-natural-49-cell", productSlug: "apple-watch-ultra-4", finishId: "natural", caseSize: "49", connectivity: "cell", sku: "AWU4-NT-49C", summaryRu: "Natural Titanium, 49 мм, GPS + Cellular" },
      { variantId: "watch-ultra-4-black-49-cell", productSlug: "apple-watch-ultra-4", finishId: "black", caseSize: "49", connectivity: "cell", sku: "AWU4-BK-49C", summaryRu: "Black Titanium, 49 мм, GPS + Cellular" },
    ],
    defaultVariantId: "watch-ultra-4-natural-49-cell",
    specs: [
      { group: "Экран", label: "Дисплей", value: "422×514 пикселей, площадь 1245 мм², плоское сапфировое стекло" },
      { group: "Производительность", label: "Чип и датчики", value: "Apple S11, новая Health Sensing System, двухчастотный GPS" },
      { group: "Корпус и габариты", label: "Размеры и вес", value: "49 × 44 × 12 мм · 63,0 г (Natural) / 63,1 г (Black)" },
      { group: "Питание и связь", label: "Автономность", value: "До 50 ч повседневной работы, до 45 ч тренировок с GPS" },
    ],
    inTheBox: [
      "Корпус Apple Watch Ultra 4 (49 мм)",
      "Ремешок Alpine Loop",
      "Магнитный кабель быстрой зарядки USB-C (1 м)",
    ],
    compatibleAccessorySlugs: ["airpods-pro-3"],
    compatibilityReasons: {
      "airpods-pro-3": "Влагозащита IP57 и фиксация в ухе подходят для бега и тренировок в паре с Ultra 4.",
    },
    specSources: [
      {
        label: "Apple — технические характеристики Apple Watch Ultra 4",
        url: "https://www.apple.com/apple-watch-ultra-4/specs/",
      },
    ],
    media: makeMediaSpec("apple-watch-ultra-4", {
      firstFrameNote: "Крупный план титановой защиты головки Digital Crown и оранжевой кнопки действия.",
      lastFrameNote: "Полный силуэт 49 мм титанового корпуса и ремешка Alpine Loop.",
      motionDirection: "Облёт массивного безеля и защитного выступа с выходом на ракурс три четверти.",
    }),
  },

  // =========================================================================
  // 10. AirPods Pro 3 — Hero Category #5
  // =========================================================================
  {
    slug: "airpods-pro-3",
    category: "airpods",
    officialName: "AirPods Pro 3",
    shortName: "AirPods Pro 3",
    generation: "3-е поколение Pro (H2)",
    releaseYear: 2025,
    region: "Global",
    verifiedAt: "2026-12-18",
    isCategoryHero: true,
    factualLead:
      "Внутриканальное шумоподавление, датчик пульса во время тренировок, влагозащита IP57 и зарядный кейс MagSafe с USB-C и UWB 2.",
    detailHighlight: {
      title: "Датчик пульса в наушниках и защита IP57",
      body: "Оптический сенсор внутри корпуса измеряет пульс во время пробежки прямо в приложении «Фитнес», а защита IP57 закрывает наушники от пыли, пота и дождя.",
      metricLabel: "Защита и чип",
      metricValue: "IP57 · Apple H2",
    },
    dimensionsMm: { width: 62.2, height: 47.2, depth: 21.8 },
    weightGrams: 44,
    compareMetrics: {
      display: "Внутриканальные с силиконовыми насадками",
      chip: "Apple H2 + UWB 2 в кейсе",
      weight: "44 г (кейс)",
      storageOrBattery: "IP57 · MagSafe USB-C",
      keyFeature: "Измерение пульса, Hearing Health и ANC",
    },
    finishes: [
      { id: "white", name: "White", nameRu: "Белый глянец", swatchHex: "#F1F3F6", swatchRingHex: "#FFFFFF", materialNote: "Глянцевый поликарбонат, шарнир из полированного металла", palette: PALETTE_PEARL_WHITE },
    ],
    defaultFinishId: "white",
    optionGroups: [],
    variants: [
      {
        variantId: "airpods-pro-3-white-usbc",
        productSlug: "airpods-pro-3",
        finishId: "white",
        sku: "APP3-WHT-USBC",
        summaryRu: "White, кейс MagSafe (USB-C)",
      },
    ],
    defaultVariantId: "airpods-pro-3-white-usbc",
    specs: [
      { group: "Производительность", label: "Чипы", value: "Apple H2 в наушниках, Ultra Wideband 2-го поколения в кейсе" },
      { group: "Особенности", label: "Звук и здоровье", value: "ANC, адаптивное аудио, Hearing Test, измерение пульса на тренировках" },
      { group: "Корпус и габариты", label: "Кейс MagSafe", value: "47,2 × 62,2 × 21,8 мм · 43,99 г, динамик для «Локатора»" },
      { group: "Питание и связь", label: "Защита и зарядка", value: "IP57 (пыль, пот, вода), зарядка USB-C и MagSafe" },
    ],
    inTheBox: [
      "AirPods Pro 3",
      "Зарядный кейс MagSafe (USB-C) с динамиком и петлёй для шнурка",
      "Комплект силиконовых насадок",
      "Документация",
    ],
    compatibleAccessorySlugs: ["magsafe-charger-25w"],
    compatibilityReasons: {
      "magsafe-charger-25w": "Кейс AirPods Pro 3 магнитно фиксируется на шайбе MagSafe для беспроводной зарядки.",
    },
    specSources: [
      {
        label: "Apple — технические характеристики AirPods Pro 3",
        url: "https://www.apple.com/airpods-pro/specs/",
      },
      {
        label: "Apple Support — спецификации AirPods Pro 3",
        url: "https://support.apple.com/en-us/125135",
      },
    ],
    media: makeMediaSpec("airpods-pro-3", {
      firstFrameNote: "Крупный план открывающейся крышки кейса и акустических решёток левого и правого наушников.",
      lastFrameNote: "Кейс открыт на 82°, оба наушника видны с насадками и ножкой сенсора нажатия.",
      motionDirection: "Плавное поднятие крышки кейса с выездом пары наушников в студийный свет.",
    }),
  },

  // =========================================================================
  // 11. AirPods 5
  // =========================================================================
  {
    slug: "airpods-5",
    category: "airpods",
    officialName: "AirPods 5",
    shortName: "AirPods 5",
    generation: "5-е поколение (2026)",
    releaseYear: 2026,
    region: "Global",
    verifiedAt: "2026-12-18",
    factualLead:
      "Открытая посадка без силиконовых насадок с активным шумоподавлением, многопортовой акустикой и компактным кейсом 32,3 г.",
    detailHighlight: {
      title: "Открытое шумоподавление и вес кейса 32,3 г",
      body: "Новая многопортовая акустическая архитектура и адаптивный эквалайзер гасят гул улицы без давления в ушном канале, а кейс шириной 50,1 мм помещается в любой карман.",
      metricLabel: "Кейс USB-C",
      metricValue: "50,1 × 46,2 мм · 32,3 г",
    },
    dimensionsMm: { width: 50.1, height: 46.2, depth: 21.2 },
    weightGrams: 32.3,
    compareMetrics: {
      display: "Открытая посадка без насадок",
      chip: "Многопортовая акустика + ANC",
      weight: "32,3 г (кейс)",
      storageOrBattery: "до 5 ч с ANC · до 20 ч с кейсом",
      keyFeature: "Открытое ANC и живой перевод Live Translation",
    },
    finishes: [
      { id: "white", name: "White", nameRu: "Белый глянец", swatchHex: "#F1F3F6", swatchRingHex: "#FFFFFF", materialNote: "Глянцевый поликарбонат", palette: PALETTE_PEARL_WHITE },
    ],
    defaultFinishId: "white",
    optionGroups: [],
    variants: [
      {
        variantId: "airpods-5-white-anc",
        productSlug: "airpods-5",
        finishId: "white",
        sku: "AP5-WHT-ANC",
        summaryRu: "White, активное шумоподавление, кейс USB-C",
      },
    ],
    defaultVariantId: "airpods-5-white-anc",
    specs: [
      { group: "Особенности", label: "Акустика", value: "Открытая посадка, активное шумоподавление (до 1,5× выше AirPods 4), адаптивный EQ" },
      { group: "Особенности", label: "Функции", value: "Распознавание разговора, изоляция голоса, Live Translation и Siri AI" },
      { group: "Корпус и габариты", label: "Кейс", value: "46,2 × 50,1 × 21,2 мм · 32,3 г" },
      { group: "Питание и связь", label: "Батарея", value: "До 5 ч с включённым ANC (до 7 ч без ANC), до 20 ч с кейсом USB-C" },
    ],
    inTheBox: ["AirPods 5", "Зарядный кейс (USB-C)", "Документация"],
    compatibleAccessorySlugs: ["magsafe-charger-25w"],
    compatibilityReasons: {
      "magsafe-charger-25w": "Универсальная настольная зарядка для вашего iPhone рядом с AirPods 5.",
    },
    specSources: [
      {
        label: "Apple — технические характеристики AirPods 5",
        url: "https://www.apple.com/airpods-5/specs/",
      },
      {
        label: "Apple Support — спецификации AirPods 5",
        url: "https://support.apple.com/en-us/148759",
      },
    ],
    media: makeMediaSpec("airpods-5", {
      firstFrameNote: "Крупный план открытого контура левого и правого наушников над компактным кейсом.",
      lastFrameNote: "Открытый компактный кейс 50,1 мм с парой AirPods 5 в спокойном студийном свете.",
      motionDirection: "Лёгкое раскрытие компактного кейса и разворот профилей открытых наушников.",
    }),
  },

  // =========================================================================
  // 12. MagSafe Charger 25W — Hero Category #6 (Accessories)
  // =========================================================================
  {
    slug: "magsafe-charger-25w",
    category: "accessories",
    officialName: "Зарядное устройство MagSafe (25 Вт)",
    shortName: "Зарядка MagSafe",
    generation: "Qi2 / MagSafe 25 Вт",
    releaseYear: 2025,
    region: "Global (USB-C)",
    verifiedAt: "2026-12-18",
    isCategoryHero: true,
    factualLead:
      "Точёная алюминиевая шайба с плетёным кабелем USB-C для беспроводной зарядки iPhone до 25 Вт и кейсов AirPods.",
    detailHighlight: {
      title: "Быстрая беспроводная зарядка Qi2 до 25 Вт",
      body: "Магнитное кольцо точно совмещает катушку с iPhone 18 Pro и 18 Pro Max, заряжая до 50% за 30 минут, а плетёный кабель длиной 1 или 2 метра не перегибается у разъёма.",
      metricLabel: "Мощность и кабель",
      metricValue: "25 Вт · 1 м или 2 м",
    },
    dimensionsMm: { width: 55.5, height: 55.5, depth: 5.3 },
    weightGrams: 54,
    compareMetrics: {
      display: "Диаметр шайбы 55,5 мм",
      chip: "Стандарт MagSafe / Qi2 25 Вт",
      weight: "54 г",
      storageOrBattery: "Плетёный кабель 1 м или 2 м",
      keyFeature: "Магнитное совмещение с iPhone и AirPods",
    },
    finishes: [
      { id: "silver", name: "Silver Aluminum", nameRu: "Серебристый алюминий", swatchHex: "#CFD3D8", swatchRingHex: "#FFFFFF", materialNote: "Фрезерованный алюминий, мягкая белая площадка и плетёный кабель", palette: PALETTE_SILVER },
    ],
    defaultFinishId: "silver",
    optionGroups: [
      {
        key: "cableLength",
        label: "Длина кабеля",
        values: [
          { id: "1m", label: "1 метр" },
          { id: "2m", label: "2 метра" },
        ],
      },
    ],
    variants: [
      { variantId: "magsafe-charger-25w-1m", productSlug: "magsafe-charger-25w", finishId: "silver", cableLength: "1m", sku: "MS25-1M", summaryRu: "Silver Aluminum, кабель 1 м" },
      { variantId: "magsafe-charger-25w-2m", productSlug: "magsafe-charger-25w", finishId: "silver", cableLength: "2m", sku: "MS25-2M", summaryRu: "Silver Aluminum, кабель 2 м" },
    ],
    defaultVariantId: "magsafe-charger-25w-1m",
    specs: [
      { group: "Питание и связь", label: "Мощность", value: "До 25 Вт (Qi2 / MagSafe) с адаптером USB-C от 30 Вт" },
      { group: "Корпус и габариты", label: "Размеры", value: "Диаметр 55,5 мм, толщина 5,3 мм, кабель в текстильной оплётке 1 м или 2 м" },
      { group: "Особенности", label: "Совместимость", value: "iPhone 18 Pro, 18 Pro Max, iPhone 17, AirPods Pro 3 и устройства Qi2" },
    ],
    inTheBox: ["Зарядное устройство MagSafe (25 Вт) с кабелем USB-C", "Документация"],
    compatibleAccessorySlugs: ["iphone-18-pro-techwoven-case"],
    compatibilityReasons: {
      "iphone-18-pro-techwoven-case": "Встроенные магниты чехла TechWoven сохраняют полную мощность 25 Вт без снятия чехла.",
    },
    specSources: [
      {
        label: "Apple Developer — чертёж Apple MagSafe Charger (1 м и 2 м)",
        url: "https://developer.apple.com/accessories/dimensional-drawings/",
      },
    ],
    media: makeMediaSpec("magsafe-charger-25w", {
      firstFrameNote: "Крупный план алюминиевой фаски шайбы MagSafe и выхода плетёного кабеля.",
      lastFrameNote: "Шайба MagSafe с аккуратной петлёй плетёного кабеля и разъёмом USB-C.",
      motionDirection: "Опускание и магнитное совмещение алюминиевого диска с переходом на полный вид с кабелем.",
    }),
  },

  // =========================================================================
  // 13. iPhone 18 Pro TechWoven Case with MagSafe
  // =========================================================================
  {
    slug: "iphone-18-pro-techwoven-case",
    category: "accessories",
    officialName: "Чехол TechWoven с MagSafe для iPhone 18 Pro",
    shortName: "Чехол TechWoven 18 Pro",
    generation: "2026 (iPhone 18 Pro)",
    releaseYear: 2026,
    region: "Global",
    verifiedAt: "2026-12-18",
    factualLead:
      "Тканое покрытие с микрофиброй внутри, встроенные магниты MagSafe и сапфировая вставка для кнопки Camera Control.",
    detailHighlight: {
      title: "Сапфировый контакт для Camera Control и MagSafe",
      body: "Проводящий слой под сапфировым стеклом передаёт лёгкие свайпы к кнопке камеры iPhone 18 Pro, а бортик точно защищает площадку трёх объективов.",
      metricLabel: "Совместимость",
      metricValue: "Только iPhone 18 Pro (6,3″)",
    },
    dimensionsMm: { width: 75.0, height: 153.2, depth: 11.4 },
    weightGrams: 34,
    compareMetrics: {
      display: "Для iPhone 18 Pro (6,3″)",
      chip: "Магнитное кольцо MagSafe / Qi2",
      weight: "34 г",
      storageOrBattery: "Ткань TechWoven + микрофибра",
      keyFeature: "Сапфировая кнопка Camera Control",
    },
    finishes: [
      { id: "burgundy", name: "Burgundy", nameRu: "Бордовый", swatchHex: "#65172A", swatchRingHex: "#E8A0B2", materialNote: "Плотная фактурная ткань TechWoven", palette: PALETTE_BURGUNDY },
      { id: "black", name: "Black", nameRu: "Чёрный", swatchHex: "#202226", swatchRingHex: "#B4BBC7", materialNote: "Плотная фактурная ткань TechWoven", palette: PALETTE_BLACK },
      { id: "olive", name: "Olive", nameRu: "Оливковый", swatchHex: "#4D5739", swatchRingHex: "#D2DBBE", materialNote: "Плотная фактурная ткань TechWoven", palette: PALETTE_OLIVE },
    ],
    defaultFinishId: "burgundy",
    optionGroups: [],
    variants: [
      { variantId: "iphone-18-pro-techwoven-burgundy", productSlug: "iphone-18-pro-techwoven-case", finishId: "burgundy", sku: "TW18P-BRG", summaryRu: "Burgundy, для iPhone 18 Pro" },
      { variantId: "iphone-18-pro-techwoven-black", productSlug: "iphone-18-pro-techwoven-case", finishId: "black", sku: "TW18P-BLK", summaryRu: "Black, для iPhone 18 Pro" },
      { variantId: "iphone-18-pro-techwoven-olive", productSlug: "iphone-18-pro-techwoven-case", finishId: "olive", sku: "TW18P-OLV", summaryRu: "Olive, для iPhone 18 Pro" },
    ],
    defaultVariantId: "iphone-18-pro-techwoven-burgundy",
    specs: [
      { group: "Корпус и габариты", label: "Материал", value: "Тканое покрытие TechWoven снаружи, мягкая микрофибра внутри" },
      { group: "Особенности", label: "Управление и зарядка", value: "Сапфировый проводник Camera Control, совместим с Qi2 25 Вт и ремешками Apple" },
      { group: "Особенности", label: "Совместимость", value: "iPhone 18 Pro (6,3″)" },
    ],
    inTheBox: ["Чехол TechWoven с MagSafe для iPhone 18 Pro"],
    compatibleAccessorySlugs: ["magsafe-charger-25w"],
    compatibilityReasons: {
      "magsafe-charger-25w": "Магнитное кольцо чехла передаёт зарядку 25 Вт без снятия защиты.",
    },
    specSources: [
      {
        label: "Apple Store — iPhone 18 Pro TechWoven Case with MagSafe (Burgundy)",
        url: "https://www.apple.com/shop/product/mkd14zm/a/iphone-18-pro-techwoven-case-with-magsafe-burgundy",
      },
    ],
    media: makeMediaSpec("iphone-18-pro-techwoven-case", {
      firstFrameNote: "Крупный план фактуры TechWoven, защитного бортика камеры и кольца MagSafe.",
      lastFrameNote: "Полный ракурс чехла три четверти с внутренней кромкой микрофибры.",
      motionDirection: "Приближение по диагонали вдоль защитного выреза камеры и разворот к полному силуэту.",
    }),
  },

  // =========================================================================
  // 14. Apple Pencil Pro
  // =========================================================================
  {
    slug: "apple-pencil-pro",
    category: "accessories",
    officialName: "Apple Pencil Pro",
    shortName: "Apple Pencil Pro",
    generation: "Pencil Pro",
    releaseYear: 2024,
    region: "Global",
    verifiedAt: "2026-12-18",
    factualLead:
      "Сенсор сжатия для вызова палитры, гироскоп поворота кисти, тактильный отклик и поиск через «Локатор».",
    detailHighlight: {
      title: "Поворот корпуса вокруг оси и тактильный отклик",
      body: "Гироскоп отслеживает вращение пера для плоских кистей и каллиграфии, а лёгкое сжатие корпуса открывает палитру инструментов прямо под курсором.",
      metricLabel: "Длина и масса",
      metricValue: "166 мм · 19,15 г",
    },
    dimensionsMm: { width: 8.9, height: 166.0, depth: 8.9 },
    weightGrams: 19.2,
    compareMetrics: {
      display: "Для iPad Pro (M5) и iPad Air (M4)",
      chip: "Сжатие, поворот, hover, «Локатор»",
      weight: "19,2 г",
      storageOrBattery: "Магнитная зарядка на грани iPad",
      keyFeature: "Гироскоп поворота пера и тактильный отклик",
    },
    finishes: [
      { id: "white", name: "Matte White", nameRu: "Матовый белый", swatchHex: "#F2F4F7", swatchRingHex: "#FFFFFF", materialNote: "Матовый полимер с плоской магнитной гранью", palette: PALETTE_PEARL_WHITE },
    ],
    defaultFinishId: "white",
    optionGroups: [],
    variants: [
      { variantId: "apple-pencil-pro-white", productSlug: "apple-pencil-pro", finishId: "white", sku: "APEN-PRO-WHT", summaryRu: "Matte White, магнитное крепление" },
    ],
    defaultVariantId: "apple-pencil-pro-white",
    specs: [
      { group: "Особенности", label: "Жесты", value: "Сжатие (squeeze), поворот корпуса (barrel roll), двойное касание, наведение hover" },
      { group: "Корпус и габариты", label: "Размеры и вес", value: "Длина 166 мм, диаметр 8,9 мм · 19,15 г" },
      { group: "Особенности", label: "Совместимость", value: "iPad Pro 13″ (M5), iPad Air 11″ (M4) и другие iPad с боковой магнитной зарядкой" },
    ],
    inTheBox: ["Apple Pencil Pro", "Документация"],
    compatibleAccessorySlugs: [],
    compatibilityReasons: {},
    specSources: [
      {
        label: "Apple Store — Apple Pencil Pro",
        url: "https://www.apple.com/shop/product/mx2d3am/a/apple-pencil-pro",
      },
    ],
    media: makeMediaSpec("apple-pencil-pro", {
      firstFrameNote: "Макро прецизионного наконечника и плоской магнитной грани пера.",
      lastFrameNote: "Диагональный силуэт Apple Pencil Pro в студийном свете.",
      motionDirection: "Осевое вращение вокруг наконечника (демонстрация barrel roll) с выходом на полный профиль.",
    }),
  },
];

export const HERO_SCENES = CATEGORIES.map((cat) => {
  const product = PRODUCTS.find((p) => p.slug === cat.heroProductSlug)!;
  return {
    category: cat,
    product,
  };
});
