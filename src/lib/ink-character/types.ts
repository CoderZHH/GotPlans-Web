// Verbatim TypeScript port of InkCharacterProfile, InkCharacterCatalog, and InkCharacterPose
// Source of truth: /Users/zhh/GitHub/GotPlans/apple/Packages/GotPlansKit/Sources/GotPlansActivity/InkCharacter.swift

export interface InkCharacterProfile {
  seedName: string;
  speciesID: string;
  outfitID: string;
  headwearID: string;
  expressionID: string;
  deskItemID: string;
}

export interface InkCharacterOption {
  id: string;
  zh: string;
  en: string;
}

export type InkCharacterPose =
  | { kind: "idle" }
  | { kind: "working" }
  | { kind: "waving" }
  | { kind: "writing"; cadence?: number }
  | { kind: "thinking" }
  | { kind: "sipping" }
  | { kind: "dozing" }
  | { kind: "peeking"; progress: number }
  | { kind: "stretching" }
  | { kind: "dialScrubbing"; angleDegrees: number; velocity: number; isOuterRing?: boolean }
  | { kind: "paused" }
  | { kind: "celebrating" }
  | { kind: "cheering" }
  | { kind: "petted" };

export const DEFAULT_CHARACTER_PROFILE: InkCharacterProfile = {
  seedName: "",
  speciesID: "floppyPup",
  outfitID: "collarShirt",
  headwearID: "none",
  expressionID: "classic",
  deskItemID: "chatBubble",
};

export const ANIMAL_SPECIES_IDS = new Set([
  "floppyPup",
  "shibaPup",
  "inkCat",
  "floppyBunny",
  "bearCub",
]);

export const InkCharacterCatalog = {
  species: [
    { id: "floppyPup", zh: "垂耳小狗", en: "Floppy Pup" },
    { id: "shibaPup", zh: "立耳柴犬", en: "Shiba" },
    { id: "inkCat", zh: "墨耳小猫", en: "Ink Cat" },
    { id: "floppyBunny", zh: "长耳小兔", en: "Bunny" },
    { id: "bearCub", zh: "圆耳小熊", en: "Bear Cub" },
    { id: "curlyCreator", zh: "波浪卷发", en: "Curly" },
    { id: "fluffyCloud", zh: "云朵蓬头", en: "Cloud" },
    { id: "neatScholar", zh: "利落短发", en: "Scholar" },
    { id: "curlyPerm", zh: "小卷毛", en: "Perm" },
    { id: "sleekBob", zh: "齐耳波波", en: "Bob" },
    { id: "topKnot", zh: "丸子头", en: "Top Knot" },
    { id: "beretArtist", zh: "贝雷帽", en: "Beret" },
    { id: "longStraight", zh: "长直发", en: "Straight" },
    { id: "twinPuffs", zh: "双丸子", en: "Twin Puffs" },
    { id: "baseballCap", zh: "鸭舌帽", en: "Cap" },
    { id: "beanieCap", zh: "针织冷帽", en: "Beanie" },
  ] as InkCharacterOption[],

  outfits: [
    { id: "collarShirt", zh: "翻领衬衫", en: "Shirt" },
    { id: "turtleneck", zh: "高领毛衣", en: "Turtleneck" },
    { id: "cardigan", zh: "针织开衫", en: "Cardigan" },
    { id: "stripedTee", zh: "海魂条纹", en: "Striped" },
    { id: "hoodie", zh: "连帽卫衣", en: "Hoodie" },
    { id: "scarfCoat", zh: "围巾大衣", en: "Scarf" },
    { id: "overalls", zh: "背带工装", en: "Overalls" },
    { id: "sailorCollar", zh: "学院领结", en: "Sailor" },
    { id: "vestLayer", zh: "马甲叠穿", en: "Vest" },
    { id: "varsityJacket", zh: "棒球夹克", en: "Varsity" },
    { id: "apron", zh: "咖啡围裙", en: "Apron" },
  ] as InkCharacterOption[],

  headwear: [
    { id: "none", zh: "无配饰", en: "None" },
    { id: "roundGlasses", zh: "细边圆镜", en: "Round" },
    { id: "squareGlasses", zh: "文艺方镜", en: "Square" },
    { id: "ovalShades", zh: "复古墨镜", en: "Shades" },
    { id: "headphones", zh: "头戴耳机", en: "Headphones" },
    { id: "sproutClip", zh: "头顶双芽", en: "Sprout" },
    { id: "starClip", zh: "星芒发夹", en: "Star Clip" },
    { id: "tinyCrown", zh: "迷你皇冠", en: "Crown" },
    { id: "sleepMask", zh: "熬夜眼罩", en: "Mask" },
    { id: "haloRing", zh: "灵感光环", en: "Halo" },
    { id: "pencilEar", zh: "耳后铅笔", en: "Pencil" },
    { id: "bandaid", zh: "元气贴", en: "Bandaid" },
  ] as InkCharacterOption[],

  expressions: [
    { id: "classic", zh: "豆豆眼", en: "Classic" },
    { id: "gentle", zh: "恬静微眯", en: "Gentle" },
    { id: "focused", zh: "认真盯屏", en: "Focused" },
    { id: "cozy", zh: "微笑弯眼", en: "Cozy" },
    { id: "sparkle", zh: "灵感小星", en: "Sparkle" },
    { id: "wink", zh: "俏皮眨眼", en: "Wink" },
    { id: "catMouth", zh: "猫咪笑", en: "Cat" },
    { id: "sleepy", zh: "慵懒半睁", en: "Sleepy" },
  ] as InkCharacterOption[],

  deskItems: [
    { id: "none", zh: "纯形象", en: "None" },
    { id: "chatBubble", zh: "有事么气泡", en: "Bubble" },
    { id: "openBook", zh: "摊开课本", en: "Book" },
    { id: "icedTea", zh: "手绘冷饮", en: "Iced Tea" },
    { id: "teaCup", zh: "手捧热茶", en: "Tea Cup" },
    { id: "laptop", zh: "伏案电脑", en: "Laptop" },
    { id: "notebook", zh: "墨水手账", en: "Notebook" },
    { id: "camera", zh: "胶片相机", en: "Camera" },
    { id: "catFriend", zh: "桌边小猫", en: "Desk Cat" },
    { id: "plantPot", zh: "桌面小盆栽", en: "Plant" },
  ] as InkCharacterOption[],
};

const MASK64 = (1n << 64n) - 1n;

/**
 * Exact deterministic name-seed generator ported from InkCharacterProfile.fromSeed(_:)
 * Typing a name on the website produces the EXACT same character as inside the iOS/macOS app!
 */
export function characterFromSeed(rawSeed: string): InkCharacterProfile {
  const trimmed = rawSeed.trim();
  const key = trimmed.length === 0 ? "speaknote-default" : trimmed;
  const bytes = new TextEncoder().encode(key);
  let h = 14695981039346656037n;
  for (const b of bytes) {
    h ^= BigInt(b);
    h = (h * 1099511628211n) & MASK64;
  }

  function pick(list: InkCharacterOption[], salt: bigint): string {
    let x = (h ^ ((salt * 0x9e3779b97f4a7c15n) & MASK64)) & MASK64;
    x = ((x ^ (x >> 30n)) * 0xbf58476d1ce4e5b9n) & MASK64;
    x = ((x ^ (x >> 27n)) * 0x94d049bb133111ebn) & MASK64;
    x = (x ^ (x >> 31n)) & MASK64;
    const idx = Number(x % BigInt(list.length));
    return list[idx].id;
  }

  const accessoryPool = [
    ...InkCharacterCatalog.headwear,
    InkCharacterCatalog.headwear[0],
    InkCharacterCatalog.headwear[0],
    InkCharacterCatalog.headwear[0],
  ];

  return {
    seedName: trimmed,
    speciesID: pick(InkCharacterCatalog.species, 1n),
    outfitID: pick(InkCharacterCatalog.outfits, 2n),
    headwearID: pick(accessoryPool, 3n),
    expressionID: pick(InkCharacterCatalog.expressions, 4n),
    deskItemID: pick(InkCharacterCatalog.deskItems, 5n),
  };
}
