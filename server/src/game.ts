// 云宠小窝 — game catalog, save model, and time settlement.
//
// Healing rules (hard): the pet never dies, never runs away, stats never
// drop below a floor, and low stats only ever produce affectionate
// "想你了" copy. All decay/offline math happens here, server-side, from
// stored epoch-ms timestamps.

export type SpeciesKind = "cat" | "dog" | "rabbit" | "hamster" | "parrot" | "duck" | "chinchilla" | "ferret" | "hedgehog" | "turtle" | "goldfish";
export type Stage = "baby" | "juvenile" | "adult";

/** The one personality label each adoptable pet carries. Pure flavour:
 *  it shapes idle-behaviour weights, petting lines and which snack is the
 *  pet's personal favourite — never stats, never locks, never numbers. */
export type Personality = "粘人" | "傲娇" | "贪吃" | "好奇" | "安静" | "活泼" | "跟屁虫" | "高冷" | "捣蛋" | "害羞" | "佛系" | "观察者";

export interface SpeciesDef {
  id: string;
  kind: SpeciesKind;
  breed: string;
  tempName: string;
  tags: string[];
  personality: Personality;
  /** Food id of this pet's personal favourite snack (personality-level,
   *  distinct from the species-wide prefKind bonus). */
  favFood: string;
  intro: string;
  main: string;
  belly: string;
  marking: string;
  marking2: string;
  pattern: "tabby" | "cow" | "calico" | "plain";
  earInner: string;
  /** One-line signature trait shown on the adoption card. */
  feature?: string;
  /** The species-unique mechanic, in plain words for the adoption card. */
  mechanic?: string;
}

export const SPECIES: SpeciesDef[] = [
  {
    id: "cat-orange", kind: "cat", breed: "橘猫", tempName: "小橘",
    tags: ["贪吃", "黏人"], personality: "贪吃", favFood: "can", intro: "十只橘猫九只胖，还有一只正在吃饭的路上。它看你的眼神，像在看全世界最好的人。",
    main: "#F6A84C", belly: "#FFE7C7", marking: "#DE7E2C", marking2: "#DE7E2C",
    pattern: "tabby", earInner: "#FFB7A5",
  },
  {
    id: "cat-cow", kind: "cat", breed: "奶牛猫", tempName: "墨墨",
    tags: ["好奇", "活泼"], personality: "好奇", favFood: "salmon", intro: "黑白花的小探险家，纸箱、窗台、你的拖鞋——哪里都想钻进去看一看。",
    main: "#FFFFFF", belly: "#FFFFFF", marking: "#3B3B3B", marking2: "#3B3B3B",
    pattern: "cow", earInner: "#FFB7A5",
  },
  {
    id: "cat-calico", kind: "cat", breed: "三花猫", tempName: "花花",
    tags: ["安静", "优雅"], personality: "安静", favFood: "milk", intro: "走路轻轻的，睡觉也轻轻的。传说三花猫会带来好运，它想把好运分你一半。",
    main: "#FFF6EA", belly: "#FFFFFF", marking: "#E8893B", marking2: "#4A3728",
    pattern: "calico", earInner: "#FFB7A5",
  },
  {
    id: "dog-cream", kind: "dog", breed: "奶油小狗", tempName: "奶盖",
    tags: ["热情", "黏人"], personality: "粘人", favFood: "biscuit", intro: "快乐是会传染的，而它是传染源。你回家的时候，它的尾巴能摇出一阵小风。",
    main: "#F7DFAF", belly: "#FFF3DC", marking: "#E3B26A", marking2: "#E3B26A",
    pattern: "plain", earInner: "#F2A18E",
  },
  {
    id: "dog-choco", kind: "dog", breed: "巧克力小狗", tempName: "可可",
    tags: ["憨厚", "爱睡"], personality: "活泼", favFood: "kibble", intro: "慢吞吞的，软乎乎的。最大的本事是把脑袋搁在你脚上，一搁就是一下午。",
    main: "#A9744F", belly: "#DCB287", marking: "#7C4F30", marking2: "#7C4F30",
    pattern: "plain", earInner: "#8A5A38",
  },
  {
    id: "rabbit-white", kind: "rabbit", breed: "垂耳兔", tempName: "雪团",
    tags: ["温柔", "慢热"], personality: "傲娇", favFood: "carrot", intro: "耳朵垂下来的时候像两片小云朵。熟了以后，会用鼻子轻轻碰你的手指打招呼。",
    main: "#FFFFFF", belly: "#FFFFFF", marking: "#F2B8C6", marking2: "#F2B8C6",
    pattern: "plain", earInner: "#FFC9D6",
  },
  {
    id: "hamster-gold", kind: "hamster", breed: "金丝熊仓鼠", tempName: "糯米",
    tags: ["囤货", "夜行"], personality: "好奇", favFood: "carrot-sticks", intro: "腮帮子永远鼓鼓的，里面藏着全世界的小零食。夜里它会在跑轮上跑出一首小夜曲，白天就团成一颗糯米团子睡觉。",
    main: "#F2C894", belly: "#FFF3DC", marking: "#D9A45F", marking2: "#D9A45F",
    pattern: "plain", earInner: "#F6B8A0",
  },
  {
    id: "parrot-budgie", kind: "parrot", breed: "虎皮鹦鹉", tempName: "啾啾",
    tags: ["话痨", "学舌"], personality: "活泼", favFood: "blueberry-yogurt", intro: "小小一只，话可不少。你说过的话它都偷偷记着，冷不丁就学给你听——被它翻牌的话，是它觉得最重要的那句。",
    main: "#7FC96B", belly: "#DFF2C8", marking: "#4E9BD8", marking2: "#F5B942",
    pattern: "plain", earInner: "#F5B942",
  },
  {
    id: "duck-call", kind: "duck", breed: "柯尔鸭", tempName: "雪球",
    tags: ["黏人", "爱玩水"], personality: "跟屁虫", favFood: "duck-greens", intro: "雪白一团，走路一摇一摆。你走到哪儿，它就跟到哪儿——印随的小尾巴，认定你就是全世界。",
    main: "#FFFFFF", belly: "#FFF8E7", marking: "#F5B942", marking2: "#F59E6C",
    pattern: "plain", earInner: "#F5B942",
    feature: "印随跟屁虫 · 你走到哪它跟到哪",
    mechanic: "专属互动「游泳」：在小水盆里扑腾玩水，心情涨得特别多；冬天最爱戴小围巾。",
  },
  {
    id: "chinchilla-grey", kind: "chinchilla", breed: "龙猫", tempName: "灰灰",
    tags: ["高冷", "夜行", "弹跳王"], personality: "高冷", favFood: "chin-haycake", intro: "毛茸茸的贵族，耳朵大大的，尾巴蓬蓬的。亲近它要慢慢来——但一旦认定你，傲娇的台词全是糖。",
    main: "#B8BEC9", belly: "#EDEFF3", marking: "#8A919E", marking2: "#6E7582",
    pattern: "plain", earInner: "#F2B8C6",
    feature: "高冷慢热 · 夜里更活跃",
    mechanic: "不能沾水！洗澡自动换成「火山灰沙浴」——龙猫的毛太密，沾水难干易着凉，沙浴才是正解；亲密度涨得慢，但满级最傲娇。",
  },
  {
    id: "ferret-sable", kind: "ferret", breed: "雪貂", tempName: "闪电侠",
    tags: ["捣蛋鬼", "精力过剩"], personality: "捣蛋", favFood: "ferret-jerky", intro: "长长一条，窜来窜去没有一刻消停。最大的爱好是把小东西叼回秘密小窝——以及在任何奇怪的地方睡着。",
    main: "#E8DCC8", belly: "#FFF6E8", marking: "#5B4636", marking2: "#8A6F4D",
    pattern: "plain", earInner: "#F2B8C6",
    feature: "捣蛋藏宝家 · 随地睡着",
    mechanic: "偷东西机制：它会把袜子、钥匙扣、发圈叼回秘密小窝，去「失物招领」找回来，能集进纪念品图鉴。",
  },
  {
    id: "hedgehog-brown", kind: "hedgehog", breed: "小刺猬", tempName: "栗子",
    tags: ["害羞", "慢热", "夜行"], personality: "害羞", favFood: "mealworm", intro: "背着一身小刺，藏着一颗最软的心。初见会缩成刺球，熟了以后，才肯把白白的肚皮翻给你看。",
    main: "#C9A87C", belly: "#FFF3DC", marking: "#7C5A36", marking2: "#5B4636",
    pattern: "plain", earInner: "#F2B8C6",
    feature: "慢热害羞 · 熟了才露肚皮",
    mechanic: "初见抚摸会缩成刺球，亲密度高了才摊开露肚皮；洗澡时才会完全展开；最爱香香的面包虫干。",
  },
  {
    id: "turtle-land", kind: "turtle", breed: "陆龟", tempName: "慢慢",
    tags: ["佛系", "长寿", "低维护"], personality: "佛系", favFood: "turtle-greens", intro: "不慌不忙的老灵魂，做什么都慢慢来。它陪伴的时间会很长很长——适合忙碌的你，几天不见，它也稳稳的。",
    main: "#8FBF7F", belly: "#F2E3B3", marking: "#5F8F4E", marking2: "#7A6A3A",
    pattern: "plain", earInner: "#F2E3B3",
    feature: "佛系长者 · 低维护之王",
    mechanic: "五维衰减只有其他宠物的一半；专属互动「晒太阳」回健康与心情；长大得也慢，陪伴格外长久。",
  },
  {
    id: "goldfish-red", kind: "goldfish", breed: "金鱼", tempName: "红豆",
    tags: ["安静", "观察者"], personality: "观察者", favFood: "fish-flakes", intro: "一尾安静的小红鱼，在水里慢慢游，隔着玻璃看世界。看着它发呆，心就会一点一点静下来。",
    main: "#F2762E", belly: "#FFD9A8", marking: "#D9531E", marking2: "#FFFFFF",
    pattern: "plain", earInner: "#FFD9A8",
    feature: "安静观察者 · 发呆治愈",
    mechanic: "住在鱼缸里：喂鱼食、换水、轻敲鱼缸它就游过来；装扮换成鱼缸造景（沉木、水草、小城堡）。",
  },
];

export interface FoodDef {
  id: string; name: string; price: number; hunger: number; mood: number;
  energy: number; prefKind: SpeciesKind | null; desc: string; emojiIcon: string;
  /** Flat intimacy XP granted by feeding this food, replacing the usual
   *  loved/normal amounts when set (only the honey cake uses it). */
  intimacy?: number;
  /** Visitor-gift snacks: they only ever arrive as gifts from visiting
   *  friends, never sold in the shop (price 0, buyItem refuses them).
   *  Once in the backpack they feed exactly like any other food. */
  giftOnly?: boolean;
}

export const FOODS: FoodDef[] = [
  { id: "kibble", name: "香香主粮", price: 10, hunger: 22, mood: 2, energy: 0, prefKind: null, desc: "营养均衡的日常主粮", emojiIcon: "bowl" },
  { id: "can", name: "金枪鱼罐头", price: 25, hunger: 38, mood: 8, energy: 0, prefKind: null, desc: "开罐的瞬间，它就跑过来了", emojiIcon: "can" },
  { id: "fish", name: "小鱼干", price: 15, hunger: 12, mood: 10, energy: 0, prefKind: "cat", desc: "猫咪的心头好，嘎嘣脆", emojiIcon: "fish" },
  { id: "carrot", name: "脆甜胡萝卜", price: 12, hunger: 14, mood: 8, energy: 0, prefKind: "rabbit", desc: "兔兔抱着啃，能啃好久", emojiIcon: "carrot" },
  { id: "biscuit", name: "骨头饼干", price: 15, hunger: 14, mood: 10, energy: 0, prefKind: "dog", desc: "狗狗专属，啃起来咔嚓响", emojiIcon: "bone" },
  { id: "milk", name: "温牛奶", price: 20, hunger: 8, mood: 6, energy: 12, prefKind: null, desc: "温温的，喝完好睡觉", emojiIcon: "milk" },
  { id: "pumpkin-porridge", name: "南瓜小米粥", price: 18, hunger: 30, mood: 6, energy: 0, prefKind: null, desc: "熬得软软糯糯，喝一口，从胃里暖到心里", emojiIcon: "pot" },
  { id: "carrot-sticks", name: "胡萝卜脆条", price: 12, hunger: 22, mood: 5, energy: 0, prefKind: null, desc: "咔嚓咔嚓的脆甜小零嘴，越嚼越香", emojiIcon: "carrot" },
  { id: "blueberry-yogurt", name: "蓝莓酸奶", price: 20, hunger: 26, mood: 12, energy: 0, prefKind: null, desc: "酸酸甜甜，顶上还躺着一颗圆滚滚的蓝莓", emojiIcon: "cup" },
  { id: "chicken-meatballs", name: "鸡肉丸子", price: 24, hunger: 36, mood: 8, energy: 0, prefKind: null, desc: "一颗一颗弹弹的，肉香藏都藏不住", emojiIcon: "drumstick" },
  { id: "salmon", name: "三文鱼小块", price: 28, hunger: 42, mood: 10, energy: 0, prefKind: "cat", desc: "新鲜软嫩的小块三文鱼，猫咪闻到就走不动路", emojiIcon: "salmon" },
  { id: "honey-cake", name: "蜂蜜小蛋糕", price: 30, hunger: 20, mood: 18, energy: 0, prefKind: null, intimacy: 6, desc: "淋了一层蜂蜜的小蛋糕，甜到眼睛眯起来", emojiIcon: "cake" },
  { id: "duck-greens", name: "青菜碎小碟", price: 14, hunger: 16, mood: 12, energy: 0, prefKind: "duck", desc: "切得碎碎的嫩青菜，浮在水面上，雪球啄得嘎嘎响", emojiIcon: "leaf" },
  { id: "chin-haycake", name: "提摩西草饼", price: 16, hunger: 20, mood: 8, energy: 0, prefKind: "chinchilla", desc: "压得紧紧的草饼，灰灰抱着啃，磨牙又开心", emojiIcon: "cake" },
  { id: "ferret-jerky", name: "鸡肉冻干", price: 22, hunger: 30, mood: 12, energy: 4, prefKind: "ferret", desc: "香香的鸡肉冻干，闪电侠叼到就窜没影——去小窝慢慢享用", emojiIcon: "drumstick" },
  { id: "mealworm", name: "面包虫干", price: 18, hunger: 18, mood: 14, energy: 0, prefKind: "hedgehog", desc: "烘得香香脆脆的面包虫干，处理得干干净净，是栗子的心头好", emojiIcon: "bug" },
  { id: "turtle-greens", name: "油麦菜鲜叶", price: 12, hunger: 24, mood: 8, energy: 0, prefKind: "turtle", desc: "新鲜水灵的油麦菜叶，慢慢一口一口，嚼得有滋有味", emojiIcon: "leaf" },
  { id: "fish-flakes", name: "红豆专属鱼食", price: 10, hunger: 18, mood: 10, energy: 0, prefKind: "goldfish", desc: "薄薄的鱼食片，撒下去像小雪花，红豆追着吃", emojiIcon: "fish" },
  // Visitor-gift snacks: not sold in the shop, only ever brought by
  // visiting friends (see VISITOR_GIFTS). Feeding uses the normal formula.
  { id: "strawberry-cookie", name: "草莓小饼干", price: 0, hunger: 10, mood: 12, energy: 0, prefKind: null, desc: "阿橘送来的小饼干，上面嵌着一颗小小的草莓", emojiIcon: "cookie", giftOnly: true },
  { id: "honey-bun", name: "蜂蜜小面包", price: 0, hunger: 14, mood: 10, energy: 0, prefKind: null, desc: "刷了一层蜂蜜的小面包，闻起来甜甜的", emojiIcon: "bun", giftOnly: true },
  { id: "apple-slices", name: "苹果片", price: 0, hunger: 8, mood: 8, energy: 0, prefKind: null, desc: "切得薄薄的苹果片，清清爽爽，咔嚓咔嚓", emojiIcon: "apple", giftOnly: true },
  { id: "honey-jar", name: "蜂蜜罐", price: 0, hunger: 6, mood: 14, energy: 0, prefKind: null, desc: "嗡嗡攒了好久的一小罐蜜，舔一口，甜到心里", emojiIcon: "jar", giftOnly: true },
];

export type DecorSlot = "hat" | "scarf" | "collar" | "bow" | "body" | "furniture";

export interface DecorDef {
  id: string; name: string; price: number; slot: DecorSlot; desc: string;
  /** Never sold in the shop: it only ever arrives as a gift on a special
   *  day (the birthday / adoption-anniversary party crown). buyItem
   *  refuses it with a warm line; the shop shows a "limited" tag. */
  notSold?: boolean;
  /** Long-term savings goal: priced at several days of typical coin
   *  income on purpose, with its own dedicated room spot and a little
   *  celebration when it finally comes home. Pure aspiration — nothing
   *  is ever gated behind one. */
  flagship?: boolean;
}

export const DECOR: DecorDef[] = [
  { id: "hat-straw", name: "小草帽", price: 60, slot: "hat", desc: "出门晒太阳也要有仪式感" },
  { id: "hat-knit", name: "毛线帽", price: 85, slot: "hat", desc: "奶奶织的那种暖和" },
  { id: "scarf-red", name: "红围巾", price: 80, slot: "scarf", desc: "围上就是小明星" },
  { id: "scarf-blue", name: "蓝围巾", price: 80, slot: "scarf", desc: "像一小片安静的天空" },
  { id: "collar-bell", name: "铃铛项圈", price: 50, slot: "collar", desc: "走一步，叮当一声" },
  { id: "collar-star", name: "星星项圈", price: 65, slot: "collar", desc: "把星星挂在脖子上" },
  { id: "bow-pink", name: "粉蝴蝶结", price: 70, slot: "bow", desc: "可爱程度直接翻倍" },
  { id: "bow-blue", name: "蓝蝴蝶结", price: 70, slot: "bow", desc: "斯斯文文的小绅士/小淑女" },
  { id: "bed-cloud", name: "云朵小窝", price: 120, slot: "furniture", desc: "睡在云朵里，做梦都是甜的" },
  { id: "cushion", name: "软云垫子", price: 60, slot: "furniture", desc: "趴着晒太阳的专属宝座" },
  { id: "bowl-rainbow", name: "彩虹食盆", price: 45, slot: "furniture", desc: "吃饭也要有好心情" },
  { id: "toybox", name: "玩具箱", price: 90, slot: "furniture", desc: "把快乐都收纳起来" },
  { id: "plant", name: "窗台花盆", price: 70, slot: "furniture", desc: "一朵小花，陪你们一起长大" },
  { id: "lamp-star", name: "星星夜灯", price: 100, slot: "furniture", desc: "夜里亮着，就不怕黑了" },
  { id: "clip-sunflower", name: "向日葵发夹", price: 45, slot: "bow", desc: "把一朵小太阳别在耳朵边，走到哪儿都向着光" },
  { id: "clip-strawberry", name: "草莓发卡", price: 45, slot: "bow", desc: "红彤彤的小草莓，甜甜地趴在头上" },
  { id: "bowtie-red", name: "红色小领结", price: 50, slot: "collar", desc: "系上它，今天就是最体面的小绅士/小淑女" },
  { id: "scarf-mint", name: "薄荷绿小围巾", price: 60, slot: "scarf", desc: "清清凉凉的薄荷色，软乎乎地围着脖子" },
  { id: "vest-blue", name: "蓝色小背心", price: 80, slot: "body", desc: "穿上像个小小探险家，口袋里能装星星" },
  { id: "cape-star", name: "星星小披风", price: 120, slot: "body", desc: "披上它，晚风里也有星星陪着走" },
  { id: "bookshelf", name: "小书架", price: 90, slot: "furniture", desc: "睡前故事都住在这里，随手就能抽一本" },
  { id: "pot-sunflower", name: "向日葵花盆", price: 60, slot: "furniture", desc: "一朵向着太阳的花，陪你们一起慢慢长大" },
  { id: "rug-round", name: "圆形小地毯", price: 70, slot: "furniture", desc: "圆圆的软地毯，打滚和午睡都刚刚好" },
  { id: "swing-wood", name: "木质小秋千", price: 150, slot: "furniture", desc: "荡起来的时候，烦恼都被风吹跑啦" },
  { id: "lamp-star-mini", name: "星星小夜灯", price: 80, slot: "furniture", desc: "小小一颗星星，夜里陪着一起发亮" },
  { id: "fishtank", name: "迷你鱼缸", price: 200, slot: "furniture", desc: "两条小鱼游来游去，它能趴着看一下午" },
  { id: "party-hat", name: "派对小皇冠", price: 0, slot: "hat", desc: "只在最特别的日子才会出现的小皇冠——生日和领养纪念日的小寿星专属，商店里买不到哦", notSold: true },
  { id: "tank-wood", name: "鱼缸沉木", price: 70, slot: "furniture", desc: "红豆的鱼缸造景：一段沉木，游累了可以绕着歇一歇" },
  { id: "tank-plant", name: "鱼缸水草", price: 55, slot: "furniture", desc: "红豆的鱼缸造景：一丛摇曳的水草，藏猫猫的好地方" },
  { id: "tank-castle", name: "鱼缸小城堡", price: 130, slot: "furniture", desc: "红豆的鱼缸造景：一座小城堡，穿过去像一场小冒险" },
  { id: "cat-tree", name: "豪华猫爬架", price: 800, slot: "furniture", desc: "三层平台、一个吊床，还有最高处的瞭望台——攒了好久的大家伙", flagship: true },
  { id: "star-house", name: "星空小屋", price: 1500, slot: "furniture", desc: "屋顶缀着小星星的小屋，睡在里面，像睡在银河边上", flagship: true },
];

export interface TalentDef {
  id: string; name: string; needLevel: number; desc: string;
}

export const TALENT_KINDS: Record<string, SpeciesKind[] | null> = {
  handshake: null, spin: null, roll: null, sing: null,
  splash: ["duck"], sandroll: ["chinchilla"], hidesock: ["ferret"],
  bellyshow: ["hedgehog"], sunpose: ["turtle"], bubblering: ["goldfish"],
};

export const TALENTS: TalentDef[] = [
  { id: "handshake", name: "握手", needLevel: 2, desc: "伸出小爪子，和你击个掌" },
  { id: "spin", name: "转圈", needLevel: 3, desc: "开心的时候，原地转个圈" },
  { id: "roll", name: "打滚", needLevel: 4, desc: "露出肚皮滚来滚去" },
  { id: "sing", name: "唱歌", needLevel: 5, desc: "哼一首只有你们懂的小调" },
  { id: "splash", name: "扑腾玩水", needLevel: 2, desc: "柯尔鸭专属：在水里扑腾出一串小水花" },
  { id: "sandroll", name: "沙浴打滚", needLevel: 2, desc: "龙猫专属：在沙盆里滚出一身蓬松" },
  { id: "hidesock", name: "藏袜子", needLevel: 3, desc: "雪貂专属：把袜子藏进秘密小窝的绝技" },
  { id: "bellyshow", name: "露肚皮", needLevel: 4, desc: "刺猬专属：只给最信任的人看的白肚皮" },
  { id: "sunpose", name: "晒太阳pose", needLevel: 2, desc: "陆龟专属：四肢摊开，晒背晒到融化" },
  { id: "bubblering", name: "吐泡泡圈", needLevel: 3, desc: "金鱼专属：吐出一串圆圆的泡泡圈" },
];

// ---------- Little finds (小发现) ----------
//
// Pure-collection keepsakes the pet occasionally brings home: after an
// interaction (feed / bath / pet / play) or when the owner returns from an
// absence, the pet may present a small treasure it found. Collection only —
// finds never affect stats, never unlock anything, never tie into daily
// tasks, and there is no pity/guarantee mechanic or copy. The same find can
// turn up again; repeats just add to its count, the album grid keeps one
// cell per kind. `origin` is the keepsake line shown in the album grid;
// "{name}" is replaced with the pet's name.

export interface TreasureDef {
  id: string;
  name: string;
  /** Client icon key (mapped to a Lucide icon in the profile view). */
  icon: string;
  origin: string;
}

export const TREASURES: TreasureDef[] = [
  { id: "leaf-heart", name: "一片心形的叶子", icon: "leaf", origin: "它在院子里追蝴蝶时捡到的，特意挑了最像爱心的一片。" },
  { id: "feather", name: "一根白羽毛", icon: "feather", origin: "一阵风把它吹到窗台上，{name}叼回来献宝。" },
  { id: "pebble", name: "一颗圆圆的小石头", icon: "pebble", origin: "在花盆边发现的，圆得像一颗小月亮，被它藏了好几天。" },
  { id: "button", name: "一颗彩虹纽扣", icon: "button", origin: "不知从哪件旧衣服上掉下来的，反正{name}说这是它找到的宝藏。" },
  { id: "drawing", name: "一张爪爪小画", icon: "drawing", origin: "{name}用爪子蘸了颜料按的，中间那团是它自己。" },
  { id: "shell", name: "一枚小贝壳", icon: "shell", origin: "去河边玩时捡的，贴在耳朵上能听见小河的声音。" },
  { id: "clover", name: "一片四叶草", icon: "clover", origin: "在草丛里找了好久才找到的，它说要把好运分你一半。" },
  { id: "star", name: "一颗玻璃星星", icon: "star", origin: "夜里在院子里闪闪发亮，{name}以为是星星掉下来了。" },
  { id: "flower", name: "一朵压干的小花", icon: "flower", origin: "它把最喜欢的那朵花压平，想让春天留得久一点。" },
  { id: "bell", name: "一个小铃铛", icon: "bell", origin: "散步时在小路边捡到的，摇一摇，声音清脆得像它在笑。" },
];

/** The brushed-out fur ball: NOT part of the random find pool above —
 *  it only ever comes from a real brushing session (see grantFurball),
 *  one soft little ball at a time, collected into the same album grid. */
export const STOLEN_TREASURES: TreasureDef[] = [
  { id: "lost-sock", name: "一只失踪的袜子", icon: "sock", origin: "在闪电侠的秘密小窝里找到的——原来全家的袜子都藏在这里。" },
  { id: "lost-keyring", name: "一个亮晶晶钥匙扣", icon: "keyring", origin: "被叼回小窝当宝贝的钥匙扣，擦干净还是亮晶晶的。" },
  { id: "lost-hairband", name: "一根小发圈", icon: "hairband", origin: "秘密小窝里的战利品之一，它大概觉得发圈特别适合当枕头。" },
];

export const FURBALL_TREASURE: TreasureDef = {
  id: "furball", name: "一团软软的小毛球", icon: "furball",
  origin: "梳毛的时候收集起来的，一团一团攒着——全是{name}身上软乎乎的证据。",
};

/**
 * Grants one brushed-out fur ball into the finds collection. The first
 * ball also writes its keepsake album entry; repeats just bump the
 * count. Returns whether this ball is the first one.
 */
export function grantFurball(save: SaveData, now: number): boolean {
  if (!save.finds) save.finds = {};
  const pet = save.pet;
  const existing = save.finds[FURBALL_TREASURE.id];
  if (existing) {
    existing.count += 1;
    return false;
  }
  save.finds[FURBALL_TREASURE.id] = { firstAt: now, count: 1 };
  if (pet) {
    album(
      save, now, `小发现 · ${FURBALL_TREASURE.name}`,
      `${pet.name}把${FURBALL_TREASURE.name}送给了你。${FURBALL_TREASURE.origin.replaceAll("{name}", pet.name)}`,
      "find",
    );
  }
  return true;
}

/**
 * The ferret's second thieving path: during a play session it may slip
 * away with one little thing and stash it in the secret nest — at most
 * one item per Shanghai day, and only while the nest holds fewer than
 * three. Returns the stashed item's display name, or null when nothing
 * was taken (wrong species, already stashed today, nest full). The
 * offline path lives in settle(); both feed the same ferretStash and
 * are recovered through the same 失物招领 action.
 */
export function ferretGameStash(save: SaveData, now: number): string | null {
  const pet = save.pet;
  if (!pet || pet.speciesId !== "ferret-sable") return null;
  const today = shanghaiDate(now);
  if (save.lastStashDate === today) return null;
  if (!save.ferretStash) save.ferretStash = [];
  if (save.ferretStash.length >= 3) return null;
  const pool = STOLEN_TREASURES.filter((s) => !save.ferretStash!.some((x) => x.itemId === s.id));
  if (pool.length === 0) return null;
  const def = pool[Math.floor(now / 86400000) % pool.length] as TreasureDef;
  save.ferretStash.push({ itemId: def.id, at: now });
  save.lastStashDate = today;
  return def.name;
}

// ---------- Pet hospital (宠物医院) ----------
//
// A gentle, real-life corner of the game: a once-a-day health checkup
// that writes a little report card, a vaccine book that fills up shot
// by shot (each shot leaves a one-day band-aid on the pet's cheek), and
// the occasional small cold — sneezes, warm water, a tiny pill, and it
// is all better. Nothing here ever hurts, costs health, or scares: a
// cold never touches any stat, it only asks for a little extra care.

export interface VaccineDef { id: string; name: string; desc: string }

export const VACCINES: VaccineDef[] = [
  { id: "v-basic", name: "基础疫苗", desc: "第一针，把小病小痛都挡在门外" },
  { id: "v-booster", name: "加强疫苗", desc: "第二针，保护加倍，安心加倍" },
  { id: "v-rabies", name: "狂犬疫苗", desc: "出门散步的底气，贴身的小护身符" },
];

/** The checkup report's wording, derived from the pet's live stats at
 *  the moment of the visit — always warm, always fixable with ordinary
 *  care, never alarming. */
export function checkupReport(pet: PetSave): { teeth: string; coat: string; note: string } {
  const teeth = pet.clean >= 50
    ? "牙齿亮晶晶，咬合有力，啃起零食来咔嚓咔嚓"
    : "有一点点小牙垢，平时多啃啃脆脆的小零食，慢慢就干净啦";
  const coat = pet.clean >= 60
    ? "毛发顺滑发亮，摸上去像一团晒过太阳的云"
    : pet.hunger >= 50
      ? "毛发软软的，就是有点毛躁，多梳梳就顺啦"
      : "毛发稍微有点干，吃点好的补一补，就会重新亮起来";
  const note = pet.health >= 85
    ? "身体棒棒的，继续保持——它最需要的药，就是你的陪伴。"
    : pet.health >= 60
      ? "有一点点小疲惫，多吃点、多睡会儿，很快就又活蹦乱跳啦。"
      : "最近状态需要多照顾：按时吃饭、好好睡觉，它会慢慢好起来的。健康掉得慢、补回来快，一点都不用担心。";
  return { teeth, coat, note };
}

// ---------- Walks (出门散步) ----------
//
// A stroll to the little park: fresh air, a friend met on the path, and
// sometimes a small treasure spotted in the grass. Species flavour (a
// dog's leash, a cat's harness, a rabbit's stroller, a hamster's run
// ball, a parrot riding on a shoulder) lives in the client; here are
// the encounters themselves.

export interface WalkEventDef { meet: string; line: string }

export const WALK_EVENTS: WalkEventDef[] = [
  { meet: "一只圆滚滚的麻雀", line: "它歪着头看了{name}好一会儿，两个小家伙互相鞠了一躬，像在交换名片。" },
  { meet: "邻居家的老金毛", line: "老金毛慢悠悠地走过来，轻轻碰了碰{name}的鼻子，像一位慈祥的老爷爷在打招呼。" },
  { meet: "一只橘色的小蝴蝶", line: "{name}追着蝴蝶小跑了两步，又怕踩到花，踮着脚尖走，逗得你直笑。" },
  { meet: "公园长椅上的三花猫", line: "三花猫懒洋洋地抬了抬爪子，算是打过招呼了——猫的社交，点到为止。" },
  { meet: "一只抱着松果的小松鼠", line: "小松鼠把松果往怀里紧了紧，又大方地推过来一颗小的：见者有份。" },
  { meet: "卖气球的老爷爷", line: "老爷爷送了{name}一朵云形状的棉花糖——哦不，是天上真的飘下来一小朵云，落在它头顶，又慢慢飘走了。" },
  { meet: "一只迷路的小蜗牛", line: "{name}陪小蜗牛走了好长一段路（其实只有半米），把它送到了叶子下面避雨。" },
  { meet: "草地上的蒲公英", line: "{name}对着蒲公英吹了一口气，白色的小伞飞满了天，它追着看了好久好久。" },
];

/** Drop chances: per interaction, and per return from a real absence. */
export const FIND_INTERACT_CHANCE = 0.12;
export const FIND_RETURN_CHANCE = 0.3;

// ---------- Favourite recipes (喜好配方) ----------
//
// Three hidden pairings of a snack in the backpack + a furniture piece
// placed in the room. When both halves are in place, trying the pairing
// from the home screen's "试试搭配" panel plays a special little scene
// (animation + its own bubble lines) and, the first time only, grants a
// limited keepsake into the 小发现 album. Pure delight: recipes never
// change stats, never grant coins or intimacy, never touch daily tasks,
// and can be replayed any time (each replay eats one more snack).
//
// Item mapping (brief examples vs. what the shop actually sells — the
// shop has no 猫抓板 / 小毯子 / 小皮球 / 逗猫棒, so the closest items
// already on sale stand in):
//   ① 小鱼干大餐 = 小鱼干 (fish) + 彩虹食盆 (bowl-rainbow, 猫抓板's stand-in:
//      the special serving bowl the feast is presented in)
//   ② 暖暖午睡   = 温牛奶 (milk) + 云朵小窝 (bed-cloud, 小毯子's stand-in:
//      the cosy bed it naps in)
//   ③ 追逐大赛   = 骨头饼干 (biscuit, 逗猫棒's stand-in: the finish-line
//      prize) + 玩具箱 (toybox, 小皮球's stand-in: where the ball lives)
//
// The panel only ever shows the vague `hint` lines — the pairing itself
// is never spelled out, and a failed try answers with a soft nudge about
// a missing smell or a missing spot, never naming the item.

export const LIMITED_TREASURES: TreasureDef[] = [
  { id: "gold-fishbone", name: "金色小鱼骨", icon: "fishbone", origin: "小鱼干大餐的纪念——吃得干干净净，只剩一根亮晶晶的小鱼骨，被{name}当宝贝收了起来。" },
  { id: "moon-pillow", name: "月亮抱枕", icon: "moonpillow", origin: "暖暖午睡醒来时，{name}怀里多了一个月亮形状的小抱枕，软乎乎的，还有牛奶的香气。" },
  { id: "champ-medal", name: "冠军小奖牌", icon: "medal", origin: "追逐大赛的冠军奖牌！{name}叼着它在小窝里走了一圈又一圈，骄傲得不得了。" },
];

export interface RecipeDef {
  id: string;
  /** Snack consumed from the backpack on each trigger. */
  foodId: string;
  /** Furniture that must be placed in the room. */
  decorId: string;
  /** Limited keepsake granted on the first trigger only. */
  findId: string;
  /** Client animation key for the special scene. */
  anim: "feast" | "nap" | "race";
  eventTitle: string;
  /** The only copy the panel shows before a trigger — a soft clue. */
  hint: string;
  /** Bubble lines played when the scene triggers. */
  lines: string[];
}

export const RECIPES: RecipeDef[] = [
  {
    id: "feast", foodId: "fish", decorId: "bowl-rainbow", findId: "gold-fishbone",
    anim: "feast", eventTitle: "小鱼干大餐",
    hint: "某个小家伙闻到香香的味道就走不动路了，总爱把好吃的一颗一颗摆得整整齐齐，像在悄悄准备一场小小的宴席。",
    lines: [
      "开饭啦！{name}把小鱼干一颗颗排好，坐在彩虹食盆前，吃得头也不抬，尾巴尖都在打节拍。",
      "小鱼干大餐上桌！{name}先闻了闻，又看了你一眼，像在说：你也觉得很香对不对？",
    ],
  },
  {
    id: "nap", foodId: "milk", decorId: "bed-cloud", findId: "moon-pillow",
    anim: "nap", eventTitle: "暖暖午睡",
    hint: "一到午睡时间，它总爱先喝点暖暖的，再往最软最软的地方钻，眼睛眯成一条缝，尾巴慢慢垂下来。",
    lines: [
      "温牛奶下肚，{name}钻进云朵小窝，把脑袋埋进软软的边边，没一会儿就发出了均匀的小呼噜。",
      "暖暖午睡时间……{name}蜷成一个小团，梦里还砸吧了两下嘴，大概梦见了好喝的牛奶。",
    ],
  },
  {
    id: "race", foodId: "biscuit", decorId: "toybox", findId: "champ-medal",
    anim: "race", eventTitle: "追逐大赛",
    hint: "它最喜欢追着会滚的东西满屋跑，跑得眼睛发亮、耳朵生风，像在为什么大赛悄悄热身。",
    lines: [
      "追逐大赛开始！小皮球从玩具箱里滚出来，{name}追着它满屋子跑，冲过终点——叼走了骨头饼干奖品！",
      "预备——跑！{name}追着小球绕了小窝整整三圈，最后一个漂亮的急停，冠军就是它！",
    ],
  },
];

/**
 * Tries one favourite recipe against the save. Throws a warm, vague
 * Error when a half of the pairing is missing (never naming the item);
 * on success consumes one snack, picks the scene's bubble line, grants
 * the limited keepsake on the first trigger only (repeats keep the one
 * album cell — the count is not bumped), and returns the scene result.
 * No stats, coins, intimacy or task progress are touched.
 */
export function applyRecipe(
  save: SaveData, recipeId: string, now: number, roll: number,
): { eventTitle: string; line: string; anim: RecipeDef["anim"]; findName: string; findIsNew: boolean } {
  const pet = save.pet;
  if (!pet) throw new Error("还没有领养宠物哦");
  const def = RECIPES.find((r) => r.id === recipeId);
  if (!def) throw new Error("没有这个搭配哦");
  if (pet.sleeping) throw new Error("它睡得正香，搭配的小惊喜等它醒来再试吧");
  if ((save.inventory[def.foodId] ?? 0) <= 0) {
    throw new Error("它闻了闻空气，好像在等一股香香的味道——也许背包里还缺一份它爱吃的。");
  }
  if (!save.placedDecor.includes(def.decorId)) {
    throw new Error("它在房间里慢慢转了一圈，好像在找一个特别的位置——也许房间里还少了点什么。");
  }
  save.inventory[def.foodId] = (save.inventory[def.foodId] ?? 0) - 1;
  const line = pick(def.lines, Math.floor(roll * 1000)).replaceAll("{name}", pet.name);
  if (!save.finds) save.finds = {};
  const treasure = LIMITED_TREASURES.find((t) => t.id === def.findId) as TreasureDef;
  let findIsNew = false;
  if (!save.finds[def.findId]) {
    save.finds[def.findId] = { firstAt: now, count: 1 };
    findIsNew = true;
    firstTime(
      save, "find", now, "第一次收到小发现",
      `${pet.name} 第一次把找到的小宝贝郑重地送给你，眼睛亮晶晶的，像在说：这个，给你。`,
    );
    album(
      save, now, `限定小发现 · ${treasure.name}`,
      `${pet.name}把${treasure.name}郑重地交给你。${treasure.origin.replaceAll("{name}", pet.name)}`,
      "recipe",
    );
    bumpWeekly(save, "find", now);
  }
  return { eventTitle: def.eventTitle, line, anim: def.anim, findName: treasure.name, findIsNew };
}

// ---------- Visitors (访客串门) ----------
//
// Four named neighbourhood friends drop by. Rhythm (reviewed and set
// with this round): at most ONE visit per Shanghai calendar day, at
// least 6 hours between visits, and never between 22:00 and 07:00 —
// the household sleeps at night and nobody comes knocking. A visitor
// waits in the room corner until greeted; if the owner never taps, or
// taps "later", the gift is left in the door basket and can be
// collected on any later open — nothing is ever missed or punished.
//
// Each visitor brings gifts from their own rotation. The pool has 12
// gifts in three kinds:
//   - "food": gift-only snacks, into the backpack, fed with the normal
//     feeding formula;
//   - "backpack": ordinary shop foods, into the backpack (the 回礼);
//   - "trinket": album keepsakes for the finds album's 访客礼物 section —
//     a repeat trinket doesn't take a second cell; it converts into
//     intimacy +2 instead (the pre-existing duplicate rule, extended).
// On a friend's THIRD collected visit they also bring a one-of-a-kind
// keepsake that lands in the album's gold cell, with a keepsake entry
// in the album: 「老朋友送的宝物」.

export interface VisitorDef {
  id: string;
  name: string;
  /** PetSvg species used for the two animal guests that have one; the
   *  pigeon and the bee are drawn by the client's VisitorArt instead. */
  speciesId: string | null;
  intro: string;
  lines: string[];
  /** Gift ids, cycled by this visitor's collected-visit count. */
  gifts: string[];
  keepsakeId: string;
}

export const VISITORS: VisitorDef[] = [
  {
    id: "aju", name: "隔壁橘猫阿橘", speciesId: "cat-orange", keepsakeId: "keep-badge",
    intro: "隔壁的橘猫，最大的爱好就是把好吃的分给朋友。",
    lines: [
      "我家今天蒸了小饼干，我第一个想到的就是你们！趁热，快尝尝。",
      "我又来啦！这次的点心是我自己挑的，挑了最圆最漂亮的那块。",
      "别客气别客气，我家还有好多呢。朋友嘛，好吃的就要一起吃。",
    ],
    gifts: ["g-strawberry-cookie", "g-apple-slices", "g-honey-bun", "g-fish"],
  },
  {
    id: "gugu", name: "送信的白鸽咕咕", speciesId: null, keepsakeId: "keep-letter",
    intro: "替整条街送信的白鸽，翅膀上总沾着远方的风。",
    lines: [
      "咕咕——这封信飞了好远好远，翅膀都酸啦，收信人就是你哦。",
      "我路过好多屋顶，还是觉得你家小窝的窗台最舒服，就停下来啦。",
      "远方的小伙伴托我问你好。喏，问候和小礼物，都送到啦。",
    ],
    gifts: ["g-card", "g-feather", "g-bookmark", "g-milk"],
  },
  {
    id: "wengweng", name: "路过的小蜜蜂嗡嗡", speciesId: null, keepsakeId: "keep-honeyjar",
    intro: "从花丛那边路过的小蜜蜂，身上带着花香和甜味。",
    lines: [
      "嗡嗡嗡——这罐蜜是我攒了好久的，甜不甜？你先尝。",
      "我从花丛那边来，身上还沾着花香呢，送给你闻一闻。",
      "今天的花开得可好啦，我采了最香的一捧，顺便来看看你。",
    ],
    gifts: ["g-honey-jar", "g-bookmark", "g-honey-bun", "g-milk"],
  },
  {
    id: "doudou", name: "邻居家的柴犬豆豆", speciesId: "dog-cream", keepsakeId: "keep-leash",
    intro: "邻居家的柴犬，散步时总能捡到亮晶晶的小玩意。",
    lines: [
      "汪！散步路上捡到的，亮晶晶的！我觉得你肯定喜欢。",
      "我把院子跑了个遍，这块石头是最闪的，特意给你留的。",
      "嘿嘿，我又捡到宝贝啦。好东西，当然要跟好朋友分享。",
    ],
    gifts: ["g-pebble", "g-button", "g-bookmark", "g-biscuit"],
  },
];

export interface VisitorGiftDef {
  id: string;
  name: string;
  kind: "food" | "backpack" | "trinket";
  /** Food id (kind food/backpack) or treasure id (kind trinket). */
  refId: string;
}

/** The 12-gift visitor pool: 4 gift snacks, 5 album trinkets, 3 backpack 回礼. */
export const VISITOR_GIFTS: VisitorGiftDef[] = [
  { id: "g-strawberry-cookie", name: "草莓小饼干", kind: "food", refId: "strawberry-cookie" },
  { id: "g-honey-bun", name: "蜂蜜小面包", kind: "food", refId: "honey-bun" },
  { id: "g-apple-slices", name: "苹果片", kind: "food", refId: "apple-slices" },
  { id: "g-honey-jar", name: "蜂蜜罐", kind: "food", refId: "honey-jar" },
  { id: "g-button", name: "彩色纽扣", kind: "trinket", refId: "gift-button" },
  { id: "g-pebble", name: "亮晶晶的石头", kind: "trinket", refId: "gift-pebble" },
  { id: "g-bookmark", name: "干花书签", kind: "trinket", refId: "gift-bookmark" },
  { id: "g-card", name: "手绘小卡片", kind: "trinket", refId: "gift-card" },
  { id: "g-feather", name: "白色小羽毛", kind: "trinket", refId: "gift-feather" },
  { id: "g-fish", name: "小鱼干", kind: "backpack", refId: "fish" },
  { id: "g-milk", name: "温牛奶", kind: "backpack", refId: "milk" },
  { id: "g-biscuit", name: "骨头饼干", kind: "backpack", refId: "biscuit" },
];

/** Album keepsakes from visitors: the five gift trinkets plus the four
 *  third-visit treasures (keepsake: true → gold cell in the album). */
export const GIFT_TREASURES: (TreasureDef & { keepsake: boolean })[] = [
  { id: "gift-button", name: "彩色纽扣", icon: "giftbutton", keepsake: false, origin: "豆豆散步时捡到的彩色纽扣，它说这颗的颜色，最配小窝的窗帘。" },
  { id: "gift-pebble", name: "亮晶晶的石头", icon: "giftpebble", keepsake: false, origin: "豆豆在小路边捡到的石头，洗得干干净净，阳光下会闪闪发亮。" },
  { id: "gift-bookmark", name: "干花书签", icon: "giftbookmark", keepsake: false, origin: "用真正的小花压成的书签，还留着淡淡的花香，是朋友们共同的心意。" },
  { id: "gift-card", name: "手绘小卡片", icon: "giftcard", keepsake: false, origin: "咕咕送来的手绘小卡片，上面画着一间小窝和一扇亮着灯的窗。" },
  { id: "gift-feather", name: "白色小羽毛", icon: "giftfeather", keepsake: false, origin: "咕咕翅膀上最软的一根羽毛，轻得像一句悄悄话。" },
  { id: "keep-badge", name: "橘猫爪印徽章", icon: "badge", keepsake: true, origin: "阿橘第三次来串门时郑重送的徽章，上面印着它自己的小爪印——老朋友的印记。" },
  { id: "keep-letter", name: "白色小羽毛信", icon: "letter", keepsake: true, origin: "咕咕用一片羽毛当信纸，写了满满一页的问候，只有老朋友才收得到。" },
  { id: "keep-honeyjar", name: "金色小蜜罐", icon: "goldjar", keepsake: true, origin: "嗡嗡攒了整整一个花季的蜜，装在金色的小罐子里，送给最甜的朋友。" },
  { id: "keep-leash", name: "小小牵引绳挂件", icon: "leash", keepsake: true, origin: "豆豆把自己小时候的牵引绳挂件送了出来，说这样散步时就像还在一起走。" },
];

/** Grants one visitor gift into the save and counts the visit. On the
 *  visitor's third collected visit, their keepsake is granted too (once
 *  ever) with an album keepsake entry. Returns the human-readable gift
 *  message plus the keepsake name when one was granted. */
export function grantVisitorGift(
  save: SaveData, visitorId: string, giftId: string, now: number,
): { message: string; keepsakeName: string | null } {
  const pet = save.pet;
  const visitor = VISITORS.find((v) => v.id === visitorId);
  const gift = VISITOR_GIFTS.find((g) => g.id === giftId);
  if (!pet || !visitor || !gift) return { message: "", keepsakeName: null };
  if (!save.visitorVisits) save.visitorVisits = {};
  if (!save.finds) save.finds = {};
  save.visitorVisits[visitorId] = (save.visitorVisits[visitorId] ?? 0) + 1;
  let message: string;
  if (gift.kind === "trinket") {
    if (save.finds[gift.refId]) {
      // Duplicate album gift: no second cell — it becomes affection.
      pet.intimacyXp += 2;
      message = `${visitor.name}又带来了${gift.name}。图鉴里已经有一件啦，这份心意变成了亲密度 +2。`;
    } else {
      save.finds[gift.refId] = { firstAt: now, count: 1 };
      firstTime(
        save, "find", now, "第一次收到小发现",
        `${pet.name} 第一次把找到的小宝贝郑重地送给你，眼睛亮晶晶的，像在说：这个，给你。`,
      );
      album(save, now, `访客礼物 · ${gift.name}`, `${visitor.name}送的${gift.name}，已经收进小发现图鉴的「访客礼物」里啦。`, "gift");
      bumpWeekly(save, "find", now);
      message = `${visitor.name}送了${pet.name}一件${gift.name}，收进图鉴的「访客礼物」里啦。`;
    }
  } else {
    save.inventory[gift.refId] = (save.inventory[gift.refId] ?? 0) + 1;
    message = `${visitor.name}送了一份${gift.name}，已经放进背包啦。`;
  }
  pet.mood = Math.min(100, pet.mood + 6);
  let keepsakeName: string | null = null;
  if (save.visitorVisits[visitorId] === 3 && !save.finds[visitor.keepsakeId]) {
    const keep = GIFT_TREASURES.find((t) => t.id === visitor.keepsakeId) as TreasureDef;
    save.finds[visitor.keepsakeId] = { firstAt: now, count: 1 };
    keepsakeName = keep.name;
    album(
      save, now, `老朋友送的宝物 · ${keep.name}`,
      `${visitor.name}来串门满三次啦，郑重地送上「${keep.name}」。${keep.origin.replaceAll("{name}", pet.name)}`,
      "visitor",
    );
  }
  return { message, keepsakeName };
}

/** Moves the waiting visitor's gift into the door basket: the friend
 *  waves goodbye, the gift stays by the door for a later open. */
export function moveVisitorToBasket(save: SaveData, now: number): void {
  const v = save.visitor;
  if (!v || !("visitorId" in v)) return;
  if (!save.basket) save.basket = [];
  save.basket.push({ visitorId: v.visitorId, giftId: v.giftId, at: now });
  save.visitor = null;
}

// ---------- Growth titles ----------
//
// Awarded once per growth-stage advance (baby -> juvenile -> adult), based
// on which kind of care the owner has given most since adoption. Reward
// only: titles never affect stats, never lock anything, and ties or thin
// records fall back to the warm all-rounder title — never a negative label.

export interface TitleDef {
  id: string;
  name: string;
  /** Care-count key that earns this title, or null for the balanced fallback. */
  careKey: "feeds" | "games" | "baths" | "pets" | "sleeps" | null;
}

export const TITLES: TitleDef[] = [
  { id: "foodie", name: "小吃货", careKey: "feeds" },
  { id: "explorer", name: "小小探险家", careKey: "games" },
  { id: "clean", name: "干干净净小能手", careKey: "baths" },
  { id: "cuddly", name: "黏人小宝贝", careKey: "pets" },
  { id: "dreamer", name: "美梦收藏家", careKey: "sleeps" },
  { id: "allrounder", name: "全能小伙伴", careKey: null },
];

const TITLE_REASONS: Record<string, (name: string) => string> = {
  foodie: (n) => `因为你总陪${n}认真吃饭，一顿都没落下，它成了最有口福的小吃货。`,
  explorer: (n) => `因为你总陪${n}一起玩、一起探险，它成了勇敢又快乐的小小探险家。`,
  clean: (n) => `因为你总把${n}洗得香香软软，它成了爱干净的干干净净小能手。`,
  cuddly: (n) => `因为你的手心和怀抱从不缺席，${n}成了最爱黏着你的小宝贝。`,
  dreamer: (n) => `因为你总温柔地哄${n}睡觉，它成了爱做美梦的美梦收藏家。`,
  allrounder: (n) => `因为吃饭、玩耍、洗澡、抱抱样样都不少，${n}成了全面发展的全能小伙伴。`,
};

/**
 * Picks the growth title from the pet's lifetime care counts. The most
 * frequent kind of care wins when it clearly stands out; a tie at the top,
 * a very even spread, or too little history yet all earn the balanced
 * all-rounder title instead.
 */
export function titleFor(pet: PetSave): { id: string; reason: string } {
  const counts = pet.counts;
  const keys = ["feeds", "games", "baths", "pets", "sleeps"] as const;
  const total = keys.reduce((sum, k) => sum + counts[k], 0);
  const sorted = keys
    .map((k) => ({ key: k, n: counts[k] }))
    .sort((a, b) => b.n - a.n);
  const top = sorted[0];
  const second = sorted[1];
  let id = "allrounder";
  if (top && second && total >= 6 && top.n > second.n && top.n / total >= 0.35) {
    id = TITLES.find((t) => t.careKey === top.key)?.id ?? "allrounder";
  }
  const reasonFor = TITLE_REASONS[id] ?? TITLE_REASONS["allrounder"]!;
  return { id, reason: reasonFor(pet.name) };
}

export interface TaskDef {
  id: string; name: string; target: number; reward: number;
}

export const DAILY_TASKS: TaskDef[] = [
  { id: "feed2", name: "喂食 2 次", target: 2, reward: 20 },
  { id: "play1", name: "一起玩 1 次游戏", target: 1, reward: 20 },
  { id: "bath1", name: "洗 1 次香香澡", target: 1, reward: 15 },
  { id: "pet5", name: "抚摸 5 次", target: 5, reward: 15 },
];

export const LEVEL_XP = [0, 30, 80, 160, 280, 450, 680, 1000, 1400, 2000];

export function speciesOf(pet: PetSave | null): SpeciesDef | undefined {
  if (!pet) return undefined;
  return SPECIES.find((s) => s.id === pet.speciesId);
}
export function speciesKindOf(pet: PetSave | null): SpeciesKind | null {
  return speciesOf(pet)?.kind ?? null;
}
/** Intimacy pacing differs by temperament: the chinchilla warms up
 *  slowly (×0.7, rounded, min 1 when base > 0); everyone else is 1×. */
export function intimacyGain(pet: PetSave, base: number): number {
  if (base <= 0) return base;
  if (speciesKindOf(pet) === "chinchilla") return Math.max(1, Math.round(base * 0.7));
  return base;
}
export function isNocturnal(pet: PetSave | null): boolean {
  const k = speciesKindOf(pet);
  return k === "chinchilla" || k === "hedgehog";
}

export function intimacyLevel(xp: number): number {
  let lv = 1;
  for (let i = 0; i < LEVEL_XP.length; i++) {
    if (xp >= (LEVEL_XP[i] ?? 0)) lv = i + 1;
  }
  return lv;
}

export function stageOf(adoptedAt: number, now: number, speciesId?: string): Stage {
  const days = (now - adoptedAt) / 86400000;
  // The land turtle grows on turtle time: its stages are stretched
  // (baby <6d, juvenile 6–14d) — a long life, lived slowly.
  if (speciesId === "turtle-land") {
    if (days < 6) return "baby";
    if (days < 14) return "juvenile";
    return "adult";
  }
  if (days < 3) return "baby";
  if (days < 7) return "juvenile";
  return "adult";
}

export function stageProgress(adoptedAt: number, now: number, speciesId?: string): number {
  const days = (now - adoptedAt) / 86400000;
  if (speciesId === "turtle-land") {
    if (days < 6) return Math.min(1, days / 6);
    if (days < 14) return Math.min(1, (days - 6) / 8);
    return 1;
  }
  if (days < 3) return Math.min(1, days / 3);
  if (days < 7) return Math.min(1, (days - 3) / 4);
  return 1;
}

export function shanghaiDate(now: number): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date(now));
}

export function shanghaiHour(now: number): number {
  const s = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Shanghai", hour: "numeric", hourCycle: "h23",
  }).format(new Date(now));
  return parseInt(s, 10) % 24;
}

// ---------- Time-of-day greetings (时段小惊喜) ----------
//
// The pet lives on the real Asia/Shanghai clock. The first settle inside
// each day-period raises a one-shot greeting bubble for that period — at
// most once per period per day, keyed by `lastGreetingKey`. Display only:
// no stats, no rewards, no locks, and missing a period costs nothing.
// All lines are warm; nothing ever nags or scolds about the hour.

export type GreetingKind = "morning" | "day" | "dusk" | "night";

/** The greeting period containing `now`, plus its once-per-day key. The
 *  late-night window (22:00–02:00) is keyed to the evening it started on,
 *  so it can only fire once across midnight. 02:00–06:00 has no greeting —
 *  the pet is simply, quietly, there. */
export function greetingPeriod(now: number): { kind: GreetingKind; key: string } | null {
  const h = shanghaiHour(now);
  const today = shanghaiDate(now);
  if (h >= 6 && h < 9) return { kind: "morning", key: `${today}:morning` };
  if (h >= 9 && h < 17) return { kind: "day", key: `${today}:day` };
  if (h >= 17 && h < 22) return { kind: "dusk", key: `${today}:dusk` };
  if (h >= 22) return { kind: "night", key: `${today}:night` };
  if (h < 2) return { kind: "night", key: `${shanghaiDate(now - 86400000)}:night` };
  return null;
}

export const GREETING_LINES: Record<GreetingKind, string[]> = {
  morning: [
    "早上好呀，昨晚我梦见了好多小鱼干，醒来第一个就想告诉你。",
    "早安！我刚伸了个大大的懒腰，新的一天，我们一起元气满满。",
    "你醒啦？我刚才在窗边看了会儿日出，特意给你留了最好的位置。",
    "早上好。昨晚睡得好香，梦里我们在一片大草地上跑了好远好远。",
    "早呀！被窝外面有点凉，可是一想到今天能和你待着，心里就暖起来啦。",
    "早上好！小鸟在窗外开晨会呢，我听了一耳朵——它们说，今天会是个好日子。",
    "早安。昨晚的梦甜甜的，我醒来的时候，嘴角还翘着呢。",
    "你也醒啦？我刚把小窝的被角掖好，新的一天，我们慢慢开始。",
  ],
  day: [
    "午后的阳光暖暖的，我刚在垫子上晒了会儿太阳，肚皮都晒热乎啦。",
    "白天过得慢悠悠的，正适合发发呆，再等你陪我玩一小会儿。",
    "我把玩具都摆好啦，就等你有空，陪我玩一小会儿。",
    "太阳把小窝照得亮堂堂的，我的心情也跟着亮堂堂的。",
    "我刚睡了个短短的午觉，梦里全是好吃的，醒来还有点意犹未尽呢。",
    "白天的时间慢慢走，我踩着自己的影子玩，它跑一步，我追一步。",
    "窗帘被风吹得一鼓一鼓的，像在慢慢呼吸，我趴着看入迷啦。",
    "我把喝水的碗看了一会儿，里面的水晃啊晃，映着一小块天空。",
  ],
  dusk: [
    "黄昏啦，天边的云变成了橘子色，好看得我想叫你一起看。",
    "忙了一天，回来就好。我把小窝收拾得暖暖的，等你歇一歇。",
    "傍晚的风软软的，我趴在窗边，听它慢慢讲今天的故事。",
    "天快黑了，星星夜灯要亮起来啦——小窝的夜晚也一样温馨。",
    "傍晚啦，路灯一盏一盏亮起来，像星星轻轻落到了地上。",
    "影子被夕阳拉得好长，我踩着它玩了一会儿，一天就这样圆满啦。",
    "晚饭的香味好像从窗外飘进来啦，我的鼻子动了动——今晚想吃点好的。",
    "风把窗帘吹得轻轻晃，傍晚就这样慢悠悠地过去啦，我喜欢这样的傍晚。",
  ],
  night: [
    "夜深啦，我陪你再待一会儿，然后我们一起去睡觉哦。",
    "嘘——星星都出来了。我有点困了，但想先跟你说声晚安。",
    "这么晚你还在呀。来，靠着我坐一会儿，夜里有我陪着你呢。",
    "月亮爬上窗台啦，我把小窝让出一半，今晚一起做个好梦吧。",
    "我把今天收尾啦：玩具放好，心情放好，就差一句晚安——晚安，好梦。",
    "夜里安安静静的，连小夜灯都放轻了光。我陪着你，不吵你。",
    "今晚的月亮圆圆的，像一枚亮亮的纽扣，缝在夜空这件衣服上。",
    "星星在天上排着队值班呢，我们安心睡，它们替我们守着夜晚。",
  ],
};

// One-to-two-line bedtime stories the pet "tells" from the night greeting's
// story entry. Pure warmth, display only — telling or skipping a story
// changes nothing else in the game.
export const BEDTIME_STORIES = [
  "从前有一只小猫，它把月亮当成一颗大鱼干，每天晚上都对着月亮说：明天见。月亮听了，笑得更圆了。",
  "有一只小兔子，收集了满满一罐子星星。睡不着的时候，它就慢慢数星星，数着数着，就睡着了。",
  "{name}讲：小狗在院子里种了一颗种子，梦见它长成大树，树上结满了骨头饼干。它笑着笑着，就睡着了。",
  "有一朵小小的云，慢慢飘过好多屋顶，最后停在一扇亮着灯的窗前——它说，这里闻起来像家。",
  "小猫把今天的开心事折成一只纸船，放进梦里的小河。纸船飘啊飘，飘到了明天早上。",
  "山坡上有一棵老树，夜里会轻轻哼歌。树下的小动物们听着歌，一个挨一个，都睡得香香的。",
];

export function bedtimeStory(now: number, name: string): string {
  const idx = Math.abs(Math.floor(now / 86400000)) % BEDTIME_STORIES.length;
  return (BEDTIME_STORIES[idx] as string).replaceAll("{name}", name);
}

// ---------- Share-card lines (分享卡文案) ----------
//
// Warm one-liners for the keepsake share card made on the pet's profile
// page. The card cycles through this pool with a "换一句" button; a line
// captured from a "值得抓拍" moment on the home screen joins the pool as
// an extra candidate. Pure copy — the card is a local image the player
// saves themselves; nothing is posted, ranked or compared anywhere.
// "{name}" is replaced with the pet's name by the client.

export const CARD_LINES = [
  "陪伴是最长情的告白，{name}每天都在认真说。",
  "世界很大，但{name}的全世界，就是这个小窝和你。",
  "它不会说话，却把喜欢写在了每一次摇尾巴里。",
  "所谓幸福，就是回到小窝的时候，有个小家伙在等你。",
  "它的心愿很小：吃饱，睡好，每天都能看见你。",
  "你陪它慢慢长大，它陪你慢慢安心——这就是你们的约定。",
  "小窝不大，装得下{name}，也装得下满满的喜欢。",
  "每一天都很普通，每一天都因为有{name}而闪闪发光。",
];

// ---------- Species voices (物种专属台词) ----------
//
// Each of the six new companions speaks in its own voice: daily /
// happy / sleepy / hungry / miss-you lines (2+ each), plus its own
// greeting style on return. The client mixes these into the idle
// bubble rotation for that species; the generic stage pools remain
// the fallback for the original eight pets.

export interface SpeciesVoice {
  daily: string[]; happy: string[]; sleepy: string[]; hungry: string[]; miss: string[];
  /** Night-window lines (20:00–06:00 Shanghai): only the nocturnal
   *  companions (chinchilla, hedgehog) have a distinct night voice —
   *  for everyone else this stays empty and the normal pools apply. */
  night: string[];
  greet: string;
}

export const SPECIES_VOICES: Record<string, SpeciesVoice> = {
  "duck-call": {
    daily: ["嘎！我把小窝巡视了一圈，一切正常——除了我想你这件事，不太正常。", "我摇摇摆摆去喝了口水，又摇摇摆摆回来啦。"],
    happy: ["嘎嘎嘎！今天的水盆特别清，我扑腾得可开心啦！", "开心的时候，我就想围着你转圈圈，一圈不够，再来一圈。"],
    sleepy: ["嘎……我把脑袋藏进翅膀里眯一会儿，你回来记得叫我……", "困啦困啦，我站着都能打盹，脑袋一点一点的。"],
    hungry: ["嘎……肚子在唱歌了，青菜碎小碟，今天会有吗？", "我去食盆边站岗啦，站得可认真了，就等开饭。"],
    miss: ["你回来啦！我从门口一路小跑过来，脚蹼都跑出残影啦——嘎！", "我把一天的想念都攒成了这一声：嘎——！翻译过来是：我想你啦。"],
    night: [],
    greet: "摇摇摆摆小跑过来，嘎嘎叫着绕你转圈",
  },
  "chinchilla-grey": {
    daily: ["……我在高处坐着呢。不是不理你，是这个角度看你，刚刚好。", "夜里才是我的主场。白天嘛……容我再矜持一会儿。"],
    happy: ["哼，开心这种事，要低调。……尾巴蓬起来不算。", "我蹦了三下。不是因为开心，是……锻炼身体。"],
    sleepy: ["白天是补觉时间。……晚安，或者，早安，随便吧。", "我把自己团成一个灰团子，别戳，戳了也不醒。"],
    hungry: ["草饼……我闻到草饼的味道了。是你拿的吧，别藏。", "我可以等。但我的肚子，好像不太能等。"],
    miss: ["……你回来了。我在高处看了你三秒，才慢慢下来——不是慢热，是仪式感。", "哼，才没有一直望着门口。……也就望了一晚上。"],
    night: ["夜里才是我的主场：眼睛亮亮的，耳朵竖竖的，蹦跶得正起劲。", "嘘——大家都睡了。现在是我们的夜谈时间，你想听我讲高处看到的风景吗？"],
    greet: "先在高处观望三秒，再慢慢蹦下来",
  },
  "ferret-sable": {
    daily: ["嘿嘿，我把今天的快乐藏进小窝了，你猜藏了几件？", "我刚从沙发底下探险回来！里面别有洞天！"],
    happy: ["快乐满格！我要窜十个圈！二十个！停不下来啦！", "开心到打滚！滚到哪儿睡哪儿，是我的超能力！"],
    sleepy: ["哈欠——我困了。睡在哪儿呢……就这儿吧，鞋子里，晚安。", "我睡了，别找我，我可能在任何地方——柜子里、袜子堆里、你的帽子里。"],
    hungry: ["冻干！冻干！我的鼻子已经锁定鸡肉冻干的位置了！", "肚子叫了！快，趁我还没把食盆叼回小窝！"],
    miss: ["嗖——！我从小窝里窜出来啦！你不在的时候，我把想念藏进了袜子里！", "你回来啦！快检查一下，你的发圈是不是少了一根？嘿嘿，在我这儿呢，想你才叼的。"],
    night: [],
    greet: "嗖地从小窝里窜出来，绕着你打转",
  },
  "hedgehog-brown": {
    daily: ["我、我在角落晒了会儿太阳……刺都暖暖的。", "今天鼓起勇气走到小窝中间了，进步了一小步，嘿嘿。"],
    happy: ["开心的时候，我的刺会软软的……你、你看出来了吗？", "嘿嘿，我小跑了两步，没有缩成球——我今天好勇敢。"],
    sleepy: ["困了……我把自己团一团，夜里见……", "夜里才是我散步的时间。白天，我先眯一会儿哦。"],
    hungry: ["那、那个……面包虫干，今天……会有吗？小声问。", "我的肚子轻轻叫了一声，我替它道歉……它只是有点想吃虫虫干。"],
    miss: ["你回来啦……我先探出一个小脑袋，确认是你，才慢慢展开——我、我想你了。", "我把想念缩成一个小球，抱了一整天。你回来，它就展开啦。"],
    night: ["夜里是我散步的时间……我踩着小碎步，把小窝巡视了一圈。", "星星出来啦。我夜里看得可清楚了——你还没睡呀，要一起看星星吗？"],
    greet: "先探出小脑袋确认是你，再慢慢展开跑来",
  },
  "turtle-land": {
    daily: ["不急。太阳还高着，我们慢慢来。", "我把今天的叶子吃完了，又把明天的期待留好了。"],
    happy: ["开心不用跑着表达。晒着太阳，眯着眼，就是顶好的开心。", "我慢慢爬到你脚边：陪伴这件事，我最在行。"],
    sleepy: ["冬天到了，我要睡个长长的觉……醒来见，朋友。", "困了，就把脑袋缩回去，梦里也是慢悠悠的。"],
    hungry: ["叶子……新鲜的叶子……不急，你忙完再喂也行。", "我的肚子很淡定。它说：等一等，好饭不怕晚。"],
    miss: ["你回来啦。我从窗台慢慢爬过来——路不长，我对你的想念，长着呢。", "我等你的方式，是把日子过得稳稳的。你推开门，我就在这儿。"],
    night: [],
    greet: "从窗台慢慢爬过来，稳稳地停在你脚边",
  },
  "goldfish-red": {
    daily: ["咕噜……我数了数今天的气泡，数到第很多个，就忘了。", "我在水里慢慢游，世界安安静静的，挺好。"],
    happy: ["开心的时候，我会吐一串泡泡圈，你看见了吗？", "我绕着小城堡游了三圈，今天的水，格外清亮。"],
    sleepy: ["水里没有眼皮这回事……我浮着浮着，就进入梦乡了。", "晚安。我把梦也泡在水里，软软的。"],
    hungry: ["鱼食像小雪花一样落下来的时候，是我最期待的时刻。", "我游到缸边了……轻轻碰一碰玻璃：开饭的时间，到了吗？"],
    miss: ["你回来啦，我游到缸边，隔着玻璃看着你——这一天，我看了门口好多好多次。", "我把想念吐成了泡泡，一串，又一串，飘到水面上等你。"],
    night: [],
    greet: "游到鱼缸边，隔着玻璃吐一串泡泡",
  },
};


// ---------- Save model ----------

export interface PetSave {
  speciesId: string;
  name: string;
  adoptedAt: number;
  message: string;
  hunger: number; mood: number; clean: number; energy: number; health: number;
  intimacyXp: number;
  weightKg: number;
  sleeping: boolean;
  sleepStartedAt: number | null;
  talents: string[];
  outfit: { hat: string | null; scarf: string | null; collar: string | null; bow: string | null; body: string | null };
  counts: { feeds: number; baths: number; pets: number; games: number; sleeps: number };
  /** Latest growth title, awarded at the most recent stage advance. Older
   *  saves predate this field, so it may be absent at runtime — readers
   *  treat a missing value as "no title yet". */
  title: { id: string; reason: string; at: number } | null;
  firsts: Record<string, boolean>;
  recordedStage: Stage;
  recordedLevel: number;
  recordedDays: number[];
  /** Ids of one-off milestones already written to the album (game
   *  achievements, stage advances). Older saves predate this field —
   *  readers treat a missing value as an empty list. */
  milestones?: string[];
  /** Per-mini-game lifetime record: plays and best score. Drives the
   *  game-achievement milestones. Older saves predate this field —
   *  readers treat a missing value as an empty record. */
  gameRecords?: Record<string, { plays: number; best: number }>;
  /** The pet's birthday as "MM-DD", optionally chosen at adoption (or
   *  later on the profile page). Null/absent reads as "the adoption
   *  month-day is the special day" — the anniversary logic covers it.
   *  Older saves predate this field. */
  birthday?: string | null;
  /** A small cold in progress: sneezes and a subdued expression until
   *  cared for (warm water, then a tiny pill). Pure care theatre — it
   *  never touches any stat. Null/absent reads as "perfectly well".
   *  Older saves predate this field. */
  sick?: { since: number; watered: boolean; pilled: boolean } | null;
  /** Epoch ms until which the post-vaccine band-aid shows on the pet's
   *  cheek (about a day). 0/absent reads as "no band-aid". */
  bandaidUntil?: number;
  /** When the most recent cold fully recovered — the next cold keeps a
   *  gentle distance (days, never back-to-back). 0/absent = never. */
  lastSickEndAt?: number;
}

export interface AlbumEntry {
  id: string; at: number; title: string; text: string; kind: string;
  /** Photo entries (kind "photo") remember the frame and pose the
   *  player chose in the photo booth, so the album's 相册 section can
   *  re-render the snapshot. Absent on every other kind. */
  frame?: string;
  pose?: string;
}
export interface DiaryEntry { id: string; at: number; text: string }
/** The current week's gentle goal: which goal, how far along, which
 *  distinct keys were seen (for "3 different snacks" style goals), and
 *  whether it is complete. Rolled every Monday in settle(); an
 *  unfinished goal simply lapses — no message, no penalty. */
export interface WeeklySave {
  weekKey: string;
  goalId: string;
  progress: number;
  seen: string[];
  done: boolean;
}
/** A friend currently waiting in the room corner. Older saves stored
 *  `{ speciesId, name, greeted }` guests instead — settle() retires
 *  those quietly (the old guest wanders home, nothing is lost). */
export interface VisitorSave { visitorId: string; arrivedAt: number; giftId: string }
export interface BasketItem { visitorId: string; giftId: string; at: number }
export interface OfflineReport { minutes: number; stories: string[]; summary: string }

export interface SaveData {
  version: 1;
  phase: "onboarding" | "adopt" | "home";
  adoptTasks: { nest: boolean; bowl: boolean; toy: boolean };
  coins: number;
  pet: PetSave | null;
  inventory: Record<string, number>;
  ownedDecor: string[];
  placedDecor: string[];
  daily: { date: string; progress: Record<string, number>; claimed: string[] };
  album: AlbumEntry[];
  diary: DiaryEntry[];
  visitor: VisitorSave | null;
  lastSeenAt: number;
  lastVisitorRollAt: number;
  lastDiaryAt: number;
  pendingReport: OfflineReport | null;
  /** One-shot "I missed you" bubble line for the current return, or null.
   *  Set by settle() on a long absence, cleared by the dismissMiss action
   *  once the client has shown it. Older saves predate this field — readers
   *  treat a missing value as null. */
  pendingMiss: string | null;
  /** Shanghai calendar date (YYYY-MM-DD) of the last reunion reward, used
   *  to grant the +2 intimacy bonus at most once per day. Older saves
   *  predate this field — a missing value reads as "not granted yet". */
  lastMissRewardDate: string | null;
  /** Little-finds collection: treasure id -> first-found time and total
   *  count. Display/collection only. Older saves predate this field —
   *  readers treat a missing value as an empty collection. */
  finds: Record<string, { firstAt: number; count: number }>;
  /** One-shot find the pet brought back while the owner was away, waiting
   *  to be presented on the home screen. Cleared by the dismissFind action
   *  once shown. Older saves predate this field — missing reads as null. */
  pendingFind: { id: string; name: string; isNew: boolean } | null;
  /** One-shot time-of-day greeting waiting to be shown on the home screen,
   *  raised by settle() on the first open inside a day-period. Cleared by
   *  the dismissGreeting action once shown. Older saves predate this field
   *  — missing reads as null. */
  pendingGreeting: { kind: GreetingKind; line: string } | null;
  /** Once-per-period-per-day key of the last greeting raised, e.g.
   *  "2026-12-06:night". Older saves predate this field — missing reads as
   *  "no greeting yet". */
  lastGreetingKey: string | null;
  /** Whether tonight's bedtime-story entry is still available. Set when
   *  the night greeting fires, cleared when the story is told or when a
   *  non-night period begins. Older saves predate this field — missing
   *  reads as false. */
  storyReady: boolean;
  /** One-shot "长大啦" celebration waiting to be played on the home
   *  screen: raised by settle() on the very settle that first crosses a
   *  growth-stage boundary, and cleared by the dismissStageUp action
   *  once the client has played it — so the spin-and-stars moment shows
   *  exactly once, on the advance day's first open. Older saves predate
   *  this field — missing reads as null (no celebration owed). */
  pendingStageUp: { stage: Stage; titleName: string } | null;
  /** Diary rotation: entry ids already used in the current cycle, so a
   *  new entry never repeats until the eligible pool has gone round
   *  once. Older saves predate this field — missing reads as []. */
  diarySeen: string[];
  /** Offline-story rotation: story ids already told in the current
   *  cycle, so a return's story never repeats until every story the
   *  pet is eligible for has been told once. Older saves predate this
   *  field — missing reads as []. */
  offlineStorySeen: string[];
  /** Shanghai date (YYYY-MM-DD) of the most recent diary entry — the
   *  at-most-one-per-day gate. Older saves predate it (null). */
  lastDiaryDate: string | null;
  /** Collected-visit count per visitor id (drives gift rotation and the
   *  third-visit keepsake). Older saves predate it — missing reads {}. */
  visitorVisits: Record<string, number>;
  /** Arrival time of the most recent visitor (the ≥6h gap gate). */
  lastVisitorAt: number;
  /** Shanghai date of the most recent visitor (the 1-per-day gate). */
  lastVisitorDate: string | null;
  /** Gifts left by the door by visitors whose event was never opened.
   *  They wait here across sessions until collected — never lost. */
  basket: BasketItem[];
  /** The current week's gentle goal (see WeeklySave). Older saves
   *  predate this field — a missing value reads as "not rolled yet"
   *  and settle() rolls one for the current week. */
  weekly: WeeklySave | null;
  /** Goal ids handed out in past weeks, most recent last — the
   *  rotation never repeats a goal while it is in this recent window. */
  weeklyGoalHistory: string[];
  /** One-shot celebration line for a just-completed weekly goal,
   *  cleared by the client once shown. Missing reads as null. */
  pendingWeeklyDone: string | null;
  /** Today's mini-game coin ledger: how many game coins were earned
   *  today (Asia/Shanghai) and whether the gentle cap line has already
   *  been shown today. Missing reads as a fresh day. */
  gameDay: { date: string; coins: number; capNotified: boolean };
  /** Pet-hospital record: every checkup report ever written (newest
   *  first, capped) and every vaccine taken, with its date. Older saves
   *  predate this field — readers treat it as an empty book. */
  vet?: {
    checkups: { at: number; weightKg: number; teeth: string; coat: string; note: string }[];
    vaccines: { id: string; at: number }[];
    lastCheckupDate: string | null;
  };
  /** Walk ledger: the most recent stroll's start (the gentle cooldown)
   *  and the lifetime stroll count. Older saves predate both fields. */
  lastWalkAt?: number;
  walkCount?: number;
  /** Shanghai date of the last nail trim (at most once a day — little
   *  paws need a rest between salon days). Missing reads as never. */
  lastNailDate?: string | null;
  /** One-shot special-day celebration waiting on the home screen:
   *  raised by settle() on the pet's birthday or adoption anniversary,
   *  cleared by the celebrate action once the cake has been shared.
   *  Older saves predate this field — missing reads as null. */
  pendingCelebration?: { kind: "birthday" | "anniversary" } | null;
  /** "YYYY:kind" key of the last celebration raised, so a special day
   *  is celebrated once per year, never on every open that day. */
  lastCelebrationKey?: string | null;
  /** Shanghai date a cold last started (at most one new cold per day,
   *  and settle() also enforces a multi-day gap after a recovery). */
  lastSickDate?: string | null;
  /** Ferret stash: little things the ferret has spirited away into its
   *  secret nest, waiting for the owner to find them via 失物招领.
   *  Older saves predate this field — readers treat it as empty. */
  ferretStash?: { itemId: string; at: number }[];
  /** Shanghai date of the last special-interaction (swim / sunbathe /
   *  tank-tap …) bonus, so the daily bonus stays gentle. */
  lastSpecialDate?: string | null;
  /** Shanghai date the ferret last spirited something away during a
   *  play session (at most one play-stash per day; the offline seeding
   *  in settle() is a separate path into the same nest). */
  lastStashDate?: string | null;
  /** One-shot winter hibernation nap waiting on the home screen: the
   *  land turtle, after a long winter absence, is found curled up in a
   *  deep cosy sleep. Raised by settle(), cleared by waking it.
   *  Older saves predate this field — missing reads as null. */
  pendingHibernation?: { at: number; hours: number } | null;
  /** Shanghai date of the last hibernation nap (at most one per day). */
  lastHibernationDate?: string | null;
  /** Today's little wish from the pet (宠物心声）: rolled fresh every
   *  Shanghai day in settle(), fulfilled by the matching everyday
   *  action. Older saves predate this field — missing reads as null
   *  and settle() rolls one on the next open. */
  wish?: { date: string; kind: WishKind; foodId: string | null; done: boolean } | null;
  /** One-shot celebration line for a just-fulfilled wish, cleared by
   *  the client once shown (dismissWishDone). Missing reads as null. */
  pendingWishDone?: string | null;
  /** Ids of achievements already celebrated into the album, so each
   *  one fires exactly once. Older saves predate this field — missing
   *  reads as an empty list (long-time players simply start collecting
   *  the wall from their next milestone onward; nothing is backfilled
   *  as "new", the wall itself shows their true progress). */
  achievementsDone?: string[];
  /** One-shot name of the most recent achievement waiting to be
   *  celebrated on the home screen. Missing reads as null. */
  pendingAchievement?: string | null;
}

export function initialSave(now: number): SaveData {
  return {
    version: 1,
    phase: "onboarding",
    adoptTasks: { nest: false, bowl: false, toy: false },
    coins: 0,
    pet: null,
    inventory: {},
    ownedDecor: [],
    placedDecor: [],
    daily: { date: shanghaiDate(now), progress: {}, claimed: [] },
    album: [],
    diary: [],
    visitor: null,
    lastSeenAt: now,
    lastVisitorRollAt: 0,
    lastDiaryAt: 0,
    pendingReport: null,
    pendingMiss: null,
    lastMissRewardDate: null,
    finds: {},
    pendingFind: null,
    pendingGreeting: null,
    lastGreetingKey: null,
    storyReady: false,
    pendingStageUp: null,
    diarySeen: [],
    offlineStorySeen: [],
    lastDiaryDate: null,
    visitorVisits: {},
    lastVisitorAt: 0,
    lastVisitorDate: null,
    basket: [],
    weekly: null,
    weeklyGoalHistory: [],
    pendingWeeklyDone: null,
    gameDay: { date: shanghaiDate(now), coins: 0, capNotified: false },
    vet: { checkups: [], vaccines: [], lastCheckupDate: null },
    lastWalkAt: 0,
    walkCount: 0,
    lastNailDate: null,
    pendingCelebration: null,
    lastCelebrationKey: null,
    lastSickDate: null,
    ferretStash: [],
    lastSpecialDate: null,
    lastStashDate: null,
    pendingHibernation: null,
    lastHibernationDate: null,
    wish: null,
    pendingWishDone: null,
    achievementsDone: [],
    pendingAchievement: null,
  };
}

// ---------- Copy pools ----------

// ---------- Pet diary (宠物日记) ----------
//
// The pet writes at most one diary entry per Shanghai calendar day, on
// the day's first settle. Entries are organised by angle; two angles are
// conditional and only enter the day's eligible pool when their moment
// is real:
//   - "chosen" (被选中): adoption-anniversary days, days-together
//     milestones and intimacy level-up days — the pet retells adoption
//     as its own choice.
//   - "heal" (双向治愈): days when a need is genuinely low — the pet
//     comforts the owner back.
// Unconditional angles: "small" (今天的小事), "clumsy" (笨拙的关心),
// "waiting" (等待的回望). Selection never repeats an entry until every
// eligible entry has been used once (tracked in save.diarySeen); the
// cycle then restarts. All copy is original and warm — nothing about
// death, loss, punishment or parting, ever.

export type DiaryAngle = "small" | "chosen" | "clumsy" | "waiting" | "heal";

export interface DiaryEntryDef {
  id: string;
  angle: DiaryAngle;
  /** "special": only on anniversary / milestone / level-up days.
   *  "low": only when a need is low. Absent: eligible every day. */
  when?: "special" | "low";
  text: string;
}

export const DIARY_ENTRIES: DiaryEntryDef[] = [
  // 今天的小事 — one concrete little thing + one body feeling.
  { id: "small-1", angle: "small", text: "今天我趴在窗台上晒太阳，晒着晒着，耳朵尖先暖了起来，然后是后背，最后整只都暖乎乎的。" },
  { id: "small-2", angle: "small", text: "今天喝水的时候，我特意数了数，一共舔了好多下，每一下都是凉凉的、甜甜的。" },
  { id: "small-3", angle: "small", text: "今天我把小球推到了沙发底下，又伸爪子够了出来——够出来的那一刻，我可骄傲了。" },
  { id: "small-4", angle: "small", text: "今天午睡醒来，我先伸了个大大的懒腰，左爪子伸完，换右爪子，仪式感要拉满。" },
  { id: "small-5", angle: "small", text: "今天我听见窗外有小鸟在叫，就学着它的声音回了一句，它好像听懂了，叫得更欢了。" },
  { id: "small-6", angle: "small", text: "今天吃饭的时候，我把最后一口留到最后慢慢吃，好吃的东西，要慢慢享用才对。" },
  { id: "small-7", angle: "small", text: "今天我追着一片飘进来的叶子跑了三圈，叶子落下的时候，我假装是我把它请下来的客人。" },
  { id: "small-8", angle: "small", text: "今天我把脸埋进小窝的软垫子里，闻到了阳光的味道，还有一点点我自己的味道，安心。" },
  { id: "small-9", angle: "small", text: "今天我认真舔了舔爪子，把每一根小指头都洗得干干净净，讲究。" },
  { id: "small-10", angle: "small", text: "今天晚上的风从窗缝里溜进来，吹得我耳朵痒痒的，我抖了抖耳朵，风就笑着跑啦。" },
  // 被选中 — adoption retold as the pet's own choice (special days only).
  { id: "chosen-1", angle: "chosen", when: "special", text: "还记得那天，那么多小伙伴里，我一眼就挑中了你。现在想想，我的眼光可真好。" },
  { id: "chosen-2", angle: "chosen", when: "special", text: "他们都说，是你把我带回了家。其实呀，是我先在心里选好了你，才让你找到我的。" },
  { id: "chosen-3", angle: "chosen", when: "special", text: "被选中的那天，我假装很淡定，其实尾巴早就出卖了我——它摇得比谁都快。" },
  { id: "chosen-4", angle: "chosen", when: "special", text: "我选主人的标准很简单：手心要暖，眼睛要亮，心里要装得下我一辈子。你全都合格。" },
  { id: "chosen-5", angle: "chosen", when: "special", text: "日子一天天变多，我还是会想起第一天：你蹲下来的那一刻，我就知道，家就是这里了。" },
  { id: "chosen-6", angle: "chosen", when: "special", text: "选你这件事，是我这辈子做得最对的决定。每天睡前，我都要再确认一遍：嗯，没选错。" },
  // 笨拙的关心 — the pet's own clumsy ways of caring.
  { id: "clumsy-1", angle: "clumsy", text: "今天我把最喜欢的小玩具叼到了你的鞋边。这样你出门的时候，就能带着一点点我的陪伴啦。" },
  { id: "clumsy-2", angle: "clumsy", text: "我不太会说话，所以想你的时候，我就把脑袋往你手心里拱一拱。拱一拱，就是一句「我想你」。" },
  { id: "clumsy-3", angle: "clumsy", text: "今天我把自己晒得暖暖和和的，然后贴到你身边——我想，暖和的东西，要分给最喜欢的人。" },
  { id: "clumsy-4", angle: "clumsy", text: "你忙的时候，我就趴在能看见你的地方。不打扰你，就是我笨笨的体贴。" },
  { id: "clumsy-5", angle: "clumsy", text: "我把食盆里最好看的那一颗留在了边上。不是不爱吃，是想……万一你也没吃饱呢。" },
  { id: "clumsy-6", angle: "clumsy", text: "今天我学着你的样子，在你坐过的地方趴了一会儿。那里有你的味道，趴着趴着，想念就变成了陪伴。" },
  { id: "clumsy-7", angle: "clumsy", text: "我把掉在窗台上的小花叼回来放在门口。不会说漂亮话的我，只能送你一朵小花。" },
  // 等待的回望 — not knowing what the owner is up to, as anticipation.
  { id: "waiting-1", angle: "waiting", text: "不知道你今天在忙什么。是在看好看的书，还是在吃好吃的？光是猜一猜，我就开心起来了。" },
  { id: "waiting-2", angle: "waiting", text: "你不在的时候，我猜了猜你那边的天气。猜完我就想，要是你也在想我，那我们就算悄悄见过面啦。" },
  { id: "waiting-3", angle: "waiting", text: "今天我对着窗外发了会儿呆，猜你正走在哪条路上。哪条路都好，最后都会通向小窝。" },
  { id: "waiting-4", angle: "waiting", text: "我不知道你今天过得顺不顺，所以我提前把开心准备好了，你一回来，就能直接领走。" },
  { id: "waiting-5", angle: "waiting", text: "猜你在做什么，是我每天的小游戏。猜中了是默契，猜不中——那就等你回来亲口告诉我。" },
  { id: "waiting-6", angle: "waiting", text: "有时候我会想，你那边的天空是什么颜色的。想着想着，就更期待听你讲今天的故事了。" },
  // 双向治愈 — the pet comforts the owner back (low-need days only).
  { id: "heal-1", angle: "heal", when: "low", text: "感觉到你今天有点累，我就挨着你坐得很近很近。别怕，我的暖和，分你一半。" },
  { id: "heal-2", angle: "heal", when: "low", text: "你心情不好的时候，我的呼噜声会自己变大一点。听说呼噜能治不开心，我练了好久呢。" },
  { id: "heal-3", angle: "heal", when: "low", text: "今天我把最软的肚皮翻给你看。难过的时候，摸一摸软乎乎的东西，心就会慢慢软下来。" },
  { id: "heal-4", angle: "heal", when: "low", text: "你陪我长大，我陪你变好。今天也一样：你靠着我，我靠着你，谁也不用逞强。" },
  { id: "heal-5", angle: "heal", when: "low", text: "要是今天有点难，就把难过放在小窝门口吧。我帮你看着，你先好好睡一觉。" },
];

// ---------- Dream talk (梦话) ----------
//
// Twenty short sleepy lines in five dream flavours (4 each): food,
// play, missing-you, flying/adventure (a nod to the 云宠 name) and
// coquetry. Served through the catalog; the client rotates them in a
// shuffle bag so a full round passes before any line repeats.

export const DREAM_LINES: string[] = [
  // 食物梦
  "呼……草莓……好大一颗……咬一口……",
  "嘿嘿……罐头山……爬上去……全是我的……",
  "唔……小鱼干……排队……一个一个来……",
  "嗯……蜂蜜……甜甜的……云朵蘸蜂蜜……",
  // 游戏梦
  "站住……尾巴……差一点就抓到啦……",
  "嘿嘿……小球……滚呀滚……我追……",
  "唔……蝴蝶……别跑……陪我玩一会儿……",
  "嗯……跑第一名……奖牌……亮晶晶……",
  // 想念梦
  "嗯……主人……一起跑……等等我……",
  "不要走远……再陪我一会儿嘛……",
  "嘿嘿……主人说……我最可爱……",
  "唔……手心……暖暖的……别拿开……",
  // 飞行 / 冒险梦
  "呼……飞起来啦……云朵……软软的……",
  "那块云……是我的枕头……别抢……",
  "嗯……踩着月亮……去散步……",
  "嘿嘿……星星……摘一颗……送给主人……",
  // 撒娇梦
  "嗯……抱抱……再抱一会儿……",
  "唔……不要起床……再睡五分钟嘛……",
  "嘿嘿……摸摸头……对……就是那里……",
  "嗯……明天……还要一起玩……说好了哦……",
  // 柯尔鸭
  "嘎……水塘……好大一片……扑腾扑腾……",
  "嘎嘎……跟着你……走呀走……别走太快嘛……",
  // 龙猫
  "唔……沙浴……滚一滚……蓬松松……",
  "嗯……夜里……星星……我跳得……比星星还高……",
  // 雪貂
  "嘿嘿……袜子……藏好了……谁也找不到……",
  "唔……钻进被窝……长长一条……睡扁扁……",
  // 小刺猬
  "嗯……虫虫……香香的……再来一口……",
  "唔……肚皮……只给你看……小声一点哦……",
  // 陆龟
  "呼……太阳……晒背……暖暖的……不急……",
  "嗯……慢慢走……花开了……我闻到了……",
  // 金鱼
  "咕噜……泡泡……一圈……两圈……",
  "唔……水里……慢慢游……梦也是水做的……",
];

// ---------- Offline story library (离线小故事库) ----------
//
// The story the offline report leads with — the pet "telling" the owner,
// first person, what its time at home was like. Stories are organised by
// absence-length band (five bands) and gated by the pet's state when the
// owner returns (fed/peckish, happy/missy, clean/grubby, rested/restless),
// by furniture actually placed in the room, by the outfit actually worn,
// and by the time of day the owner comes home. Every story is a collage
// of 2–4 small ordinary moments (eating, napping, sunbathing, tidying,
// watering the flower), and every story's last sentence lands on coming
// home / waiting for you. Healing rules apply in full: a peckish pet only
// ever "有点想吃小鱼干", a missy pet only ever coquettes — never hunger
// as suffering, never a bad ending, never blame, and the long bands are
// written as belonging ("一直在等你"), never as debt.

export type OfflineBand = 0 | 1 | 2 | 3 | 4;
export type HungerMood = "full" | "peckish";
export type MoodMood = "happy" | "missy";
export type CleanMood = "clean" | "grubby";
export type SleepMood = "rested" | "restless";

export interface OfflineStoryDef {
  id: string;
  band: OfflineBand;
  hunger?: HungerMood;
  mood?: MoodMood;
  clean?: CleanMood;
  sleep?: SleepMood;
  /** Placed-furniture id that must be in the room for this story. */
  decor?: string;
  /** Outfit item id the pet must be wearing for this story. */
  outfit?: string;
  /** Return time-of-day this story belongs to. */
  tod?: "morning" | "night";
  /** Species id this story belongs to (the six new companions). */
  species?: string;
  text: string;
}

export const OFFLINE_STORIES: OfflineStoryDef[] = [
  // ===== Band 0 · <1 小时（刚出门一会儿） =====
  { id: "b0-g1", band: 0, text: "你出门这一小会儿，我把小球从窝边推到门口，又推了回来，来回三趟，假装在送你出门。后来趴在垫子上听了听楼道里的声音，每一个脚步声都像你。还好，你这么快就回家啦。" },
  { id: "b0-g2", band: 0, text: "你刚走，我就去窗台上看了一眼，云朵还停在刚才那朵的位置。我把玩具熊摆正，让它陪我坐在门口。没等多久呢，你就回家啦。" },
  { id: "b0-g3", band: 0, text: "这一小会儿，我在小窝里打了个滚，又伸了个懒腰，把小毯子拱成一座小山。刚想爬上去睡个回笼觉，就听见你的钥匙声啦——你回家啦。" },
  { id: "b0-peckish1", band: 0, hunger: "peckish", text: "你出门这一小会儿，我的肚子轻轻叫了一声，有点想吃小鱼干了。我去食盆边转了一圈，又乖乖回到垫子上趴好。等你回家，我们一起吃点心好不好。" },
  { id: "b0-peckish2", band: 0, hunger: "peckish", text: "刚才我闻了闻食盆，里面还有一点点香味，我忍住了，没偷吃。我把小鱼干的样子在心里想了一遍，越想越香。还好没等太久，你就回家啦，等你给我开一包小的。" },
  { id: "b0-missy1", band: 0, mood: "missy", text: "你才出门一小会儿，我就有点想你啦。我把脑袋搁在你的拖鞋边上，闻着熟悉的味道，假装你就在旁边。听见门响的时候，我的心一下子亮起来——你回家啦。" },
  { id: "b0-missy2", band: 0, mood: "missy", text: "这一小会儿，我对着门口说了三遍'等你回来'，像在练习一句小咒语。说到第三遍，门就开啦。看，我的咒语灵验了，你回家啦。" },
  { id: "b0-grubby", band: 0, clean: "grubby", text: "刚才打滚的时候，我蹭了一身垫子上的小灰，耳朵上也沾了一点。我自己抖了抖，没抖干净。等你回家，帮我拍拍灰，再抱抱我好不好。" },
  { id: "b0-restless", band: 0, sleep: "restless", text: "你出门这一小会儿，我本来想眯一觉，可窗外的小鸟叫个不停，我就睁着眼睛听了一会儿。没睡踏实，不过没关系，你回家啦，我靠着你就能睡香了。" },
  { id: "b0-fullhappy", band: 0, hunger: "full", mood: "happy", text: "出门前你喂的那顿饭，我到现在还饱饱的，心里也满满的。这一小会儿我玩了玩尾巴，又数了数窗台上的光斑。日子就是这样刚刚好，等你回家，一起慢慢过。" },
  { id: "b0-cleanrested", band: 0, clean: "clean", sleep: "rested", text: "我香香的，刚才还睡了个短短的好觉，梦见自己在一片软软的草地上。醒来没多久，就等到你回家啦，真好。" },
  { id: "b0-combo", band: 0, hunger: "peckish", mood: "missy", text: "肚子有一点点想吃小鱼干，心里有一点点想你。我趴在门口，把这两件小事一起等——等你回家，就都解决啦。" },
  { id: "b0-morning", band: 0, tod: "morning", text: "今早你回来的时候，我刚伸完懒腰，正打算去窗边看看日出。你回来得正好，我们一起看完啦。早上好，欢迎回家。" },
  // ===== Band 1 · 1–4 小时（半天） =====
  { id: "b1-g1", band: 1, text: "这半天，我先吃了几口粮，又去窗边看了会儿云，云今天走得特别慢。后来我把玩具一只一只叼出来排好，像在给它们开会，开完会又一只一只叼回窝里。你不在家的时候，我也有自己的小日子，不过最好的部分，还是等你回家。" },
  { id: "b1-g2", band: 1, text: "阳光挪到垫子上时，我趴上去晒了晒肚皮，暖得直眯眼。睡醒我去喝了口水，又绕着小窝巡逻了一圈，一切都好好的。就这样慢慢等你回家。" },
  { id: "b1-g3", band: 1, text: "这半天我做了好多小事：追了一会儿自己的影子，把食盆推正，听楼道里的人来人往。每一次脚步声，我都抬头看看。等到你的那一声，我一下子就听出来啦——你回家啦。" },
  { id: "b1-peckish1", band: 1, hunger: "peckish", text: "半天过去，我有点想吃小鱼干了。我去食盆边坐了一会儿，想象它满满的样子，又舔了舔嘴巴。没关系，我可以等——等你回家，给我开一包香香的。" },
  { id: "b1-peckish2", band: 1, hunger: "peckish", text: "我的肚子在午后轻轻唱了首小歌，是想吃点心的歌。我把最喜欢的那包零食在心里翻出来看了看，又放回去。等你回家，我们一起分享，好不好。" },
  { id: "b1-missy1", band: 1, mood: "missy", text: "这半天，我把想念过成了小日子：想你的时候就去门口趴一会儿，再想你的时候就抱一抱玩具熊。抱着抱着，就等到你回家啦。" },
  { id: "b1-missy2", band: 1, mood: "missy", text: "我数了数，这半天一共想了你好多次，多到数不清啦。每一次想你，我就往门口挪一点点。现在我已经挪到门口啦，而你，正好回家。" },
  { id: "b1-grubby", band: 1, clean: "grubby", text: "半天下来，我在垫子上滚了好几圈，毛上沾了点灰，爪子也不那么白了。我自己舔了舔，只舔干净了一半。剩下的那一半，等你回家帮我弄香香。" },
  { id: "b1-restless", band: 1, sleep: "restless", text: "这半天的午觉我睡得不太踏实，醒了好几次，每次都先看看门口。没睡好也没关系，等你回家，我挨着你补一觉，肯定香。" },
  { id: "b1-fullhappy", band: 1, hunger: "full", mood: "happy", text: "这半天我吃得饱饱的，心情也亮亮的，在阳光里打了个长长的盹。醒来伸个懒腰，又是元气满满的一只。这样的好日子，就等你回家一起过啦。" },
  { id: "b1-cleanrested", band: 1, clean: "clean", sleep: "rested", text: "我睡了个好觉，醒来毛还顺顺的、香香的，精神足得很。这半天过得又安稳又舒服，就等你回家，陪我玩一会儿。" },
  { id: "b1-combo", band: 1, hunger: "peckish", mood: "missy", text: "肚子有点想吃小鱼干，心里有点想你，我就趴在门口，把两份小期待叠在一起等。等你回家，点心和抱抱，就一起来啦。" },
  { id: "b1-fishtank", band: 1, decor: "fishtank", text: "这半天，我趴在小鱼缸前看了好久的鱼。红色的那条游得最快，我数它绕了多少圈，数着数着就忘了数到哪儿了。泡泡一串一串往上冒，我替它们加油来着。看累了，我就回垫子上趴好，等你回家。" },
  { id: "b1-sunflower-clip", band: 1, outfit: "clip-sunflower", text: "这半天，我戴着向日葵发夹在窗边晒太阳。阳光落在发夹上，也落在我身上，花儿和我一样好看，我自己都忍不住多照了照影子。晒够了，我就戴着它去门口，等你回家夸我。" },
  { id: "b1-morning", band: 1, tod: "morning", text: "今早你回来的时候，我刚伸完一个大大的懒腰，眼睛还没完全睁开呢。晨光落在我们身上，新的一天就这么开始啦——早上好呀，欢迎回家。" },
  // ===== Band 2 · 4–12 小时（大半天） =====
  { id: "b2-g1", band: 2, text: "这大半天，我把小窝过成了自己的小小王国：早上在窗台看云，中午趴在垫子上睡午觉，下午把玩具们挨个检查了一遍。王国里什么都好，就差最重要的一位——还好，你回家啦。" },
  { id: "b2-g2", band: 2, text: "你不在的这大半天，我给窗台上的光斑编了号，一号光斑、二号光斑……编到后来就睡着了。醒来天色都变了，我赶紧跑到门口坐好，等你回家。" },
  { id: "b2-g3", band: 2, text: "大半天里，我吃了饭，喝了水，把小球追到沙发边又追回来，还对着窗外飞过的小鸟说了声你好。日子过得满满当当，心里却一直留着一个位置，等你回家坐进来。" },
  { id: "b2-peckish1", band: 2, hunger: "peckish", text: "这大半天，我吃了存粮里的一点点，又有点想吃小鱼干了。我把食盆用爪子推正，摆好等你。等你回家，给我添一包香香的，好不好。" },
  { id: "b2-peckish2", band: 2, hunger: "peckish", text: "到了下午，我的肚子开始惦记点心了。我围着食盆慢慢散步，一边散步一边想：小鱼干、罐头、还有你笑着打开它们的样子。想着想着，就等到你回家啦。" },
  { id: "b2-missy1", band: 2, mood: "missy", text: "大半天没见你，我把想念摊开晒了晒，晒得暖暖的，一点也不沉。我抱着玩具熊坐在窗边，假装我们两个在等一个人。等啊等，你回家啦。" },
  { id: "b2-missy2", band: 2, mood: "missy", text: "我想你的时候，就去闻一闻你常坐的那个位置，味道还在，心就安了。这大半天，我闻了好多次，也安心了好多次。最后一次抬头，你就站在门口啦——欢迎回家。" },
  { id: "b2-grubby", band: 2, clean: "grubby", text: "这大半天我可忙了，滚垫子、钻窝角、追影子，毛上沾了不少灰，自己都闻得到。我试着舔了舔，越舔越乱。等你回家，我们一起洗个香香的澡吧。" },
  { id: "b2-restless", band: 2, sleep: "restless", text: "大半天的午觉，我睡睡醒醒，梦做到一半就睁眼看看门口。没睡踏实，不过没关系——等你回家，我挨着你睡，肯定能睡个好觉。" },
  { id: "b2-fullhappy", band: 2, hunger: "full", mood: "happy", text: "这大半天我吃得好、玩得好，阳光晒在背上，心情像晴天一样。我把最喜欢的位置留在垫子正中间——那是等你回家，挨着我坐的地方。" },
  { id: "b2-cleanrested", band: 2, clean: "clean", sleep: "rested", text: "我睡了个长长的午觉，醒来伸了个大大的懒腰，毛顺顺的，眼睛亮亮的。这大半天过得又干净又安稳，就等你回家，看看我精神的样子。" },
  { id: "b2-combo", band: 2, hunger: "peckish", mood: "missy", text: "有点想吃小鱼干，也有点想你，我就把食盆推到门口边上，一边等点心，一边等你。等你回家，这两样就一起到啦。" },
  { id: "b2-fishtank", band: 2, decor: "fishtank", text: "这大半天，我和小鱼缸里的鱼儿做了朋友。它们游一圈，我眨一下眼；我打个哈欠，它们吐个泡泡回应我。有它们陪着，时间过得快了些，不过我最想等的，还是你回家。" },
  { id: "b2-bookshelf", band: 2, decor: "bookshelf", text: "这大半天，我去小书架前站了一会儿，把歪掉的书一本本推正——虽然我看不懂字，但排整齐了，心里就舒坦。有一本掉下来，我还用脑袋把它顶了回去。收拾完书架，我就回门口等你回家。" },
  { id: "b2-sunflower-pot", band: 2, decor: "pot-sunflower", text: "这大半天，我给向日葵浇了水（用爪子把水碗往花盆边推了推，洒出去一点点，算浇过了），还跟它说了会儿话。我跟它说：'你要好好开花，等主人回家，我们一起看你。'现在你回家啦，我们一起看它吧。" },
  { id: "b2-swing", band: 2, decor: "swing-wood", text: "这大半天，我去木质小秋千上荡了一会儿，风把耳朵吹得飘起来，心情也跟着飘。荡累了我就下来，在秋千底下睡了个小午觉。一睁眼，就盼着你回家，推我荡得再高一点。" },
  { id: "b2-vest", band: 2, outfit: "vest-blue", text: "这大半天，我穿着蓝色小背心在家里跑了好几圈，跑起来风会钻进背心里，凉凉的，舒服极了。跑累了我就趴下歇着，背心还穿得整整齐齐。就等你回家，看看我精神的样子。" },
  { id: "b2-night", band: 2, tod: "night", text: "夜里你回来的时候，我其实刚做了一个有你的梦，梦里我们在一片开满花的草地上散步。睁开眼，你真的站在门口——梦和现实，今天都圆满啦。欢迎回家。" },
  // ===== Band 3 · 12–24 小时（一天） =====
  { id: "b3-g1", band: 3, text: "这一天，我把日子过得很认真：早上看日出，中午晒太阳，下午整理玩具，傍晚趴在窗边看天一点点变橘。每一个时辰，我都好好地过，也每一个时辰，都在等你回家。" },
  { id: "b3-g2", band: 3, text: "你不在的这一天，我学会了自己安排时间：吃饭、睡觉、玩一会儿、想你一会儿，轮着来。安排得可好啦，就是最后一项做得最多。现在你回家啦，我的安排圆满完成。" },
  { id: "b3-g3", band: 3, text: "这一天，阳光从窗台这头走到那头，我也跟着它挪了一天。挪到门口的时候，天快黑了，我就趴在那里，把耳朵竖得高高的。听——是你的脚步声，你回家啦。" },
  { id: "b3-peckish1", band: 3, hunger: "peckish", text: "这一天我吃了饭，又有点想吃小鱼干了。我把食盆看了一遍又一遍，在心里给你留了张小纸条：'回来记得开罐头哦。'现在你回家啦，纸条可以作废，罐头可以打开啦。" },
  { id: "b3-peckish2", band: 3, hunger: "peckish", text: "到了晚上，我的肚子轻轻提醒我：该吃点好的了。我点点头，继续趴在门口等。等你回家，我要吃一顿香香的，再挨着你打个饱嗝。" },
  { id: "b3-missy1", band: 3, mood: "missy", text: "这一天，我想你想了好多遍，早上想，中午想，傍晚也想。想念一点都不沉，它像小毯子一样裹着我，暖暖的。现在你回家啦，我把小毯子分你一半。" },
  { id: "b3-missy2", band: 3, mood: "missy", text: "我把对你的想念，叠成了一小摞，放在小窝边上，一层是早安，一层是午安，还有一层是晚安。你推开门的时候，它们全都变成了欢迎。你回家啦，真好。" },
  { id: "b3-grubby", band: 3, clean: "grubby", text: "这一天我在家里探险来着，钻了窝底，滚了垫子，还去窗台边看了好久的风景，毛上沾了薄薄一层灰。我自己收拾不干净啦，等你回家，帮我洗得香香软软的。" },
  { id: "b3-restless", band: 3, sleep: "restless", text: "这一天的觉，我睡得断断续续，老是醒来看看门口亮没亮。没睡好没关系，今晚你回家啦，我要挨着你，睡一个最踏实的觉。" },
  { id: "b3-fullhappy", band: 3, hunger: "full", mood: "happy", text: "这一天我吃得饱、睡得香，还把玩具们挨个陪了一遍。日子过得圆圆满满，就差你推开门的这一下。现在圆满啦——你回家了。" },
  { id: "b3-cleanrested", band: 3, clean: "clean", sleep: "rested", text: "我睡了个好长好长的觉，醒来天都变了个样，毛还香香的，精神也足。我把自己收拾得干干净净，就为了漂漂亮亮地等你回家。" },
  { id: "b3-combo", band: 3, hunger: "peckish", mood: "missy", text: "有点想吃小鱼干，也很想很想你，我就守在门口，把等待过成了一件正经事。等你回家，我要先蹭蹭你，再吃点心，顺序都想好啦。" },
  { id: "b3-lamp", band: 3, decor: "lamp-star-mini", text: "这一天到了晚上，我就趴在星星小夜灯旁边数星星，数它身上的，也数窗外的。数着数着就困了，可我还想再等等——万一你今晚回家呢。你看，你真的回家啦。" },
  { id: "b3-night", band: 3, tod: "night", text: "今晚你回来得晚，我做了个有你的梦，梦见你推开门，手里还拿着好吃的。梦做到一半，门真的响了。我迷迷糊糊地想：原来梦也会成真呀。你回家啦。" },
  // ===== Band 4 · >24 小时（好几天） =====
  { id: "b4-g1", band: 4, text: "这几天，我把小日子过得稳稳的：每天吃饭、睡觉、在窗台看云，每天傍晚去门口坐一会儿。日子一天一天过去，我的心一直安安稳稳地等你——因为我知道，你一定会回家。" },
  { id: "b4-g2", band: 4, text: "这几天，我数着阳光过日子。第一天的阳光、第二天的阳光，每一缕我都替你看着。看到今天这一缕的时候，门开啦——你回家啦，我数的阳光，全都值了。" },
  { id: "b4-g3", band: 4, text: "这几天我长本事啦，自己吃饭，自己睡觉，还把玩具们照顾得好好的。我一点也不慌，因为小窝的灯一直亮着，我知道你就在回家的路上。现在，你回家啦。" },
  { id: "b4-peckish1", band: 4, hunger: "peckish", text: "这几天，我按时吃着存粮，偶尔有点想吃小鱼干，就去闻闻食盆，再乖乖等下一顿。等你回家，我想吃一顿最香的，庆祝我们重新团聚。" },
  { id: "b4-peckish2", band: 4, hunger: "peckish", text: "这几天，每到饭点我都想起你开罐头的声音，'咔'的一下，香气就满屋子了。我把这份期待留了好几天，今天终于等到啦——你回家啦，开罐头吧。" },
  { id: "b4-missy1", band: 4, mood: "missy", text: "这几天，我想你想成了习惯：醒来想一想，睡前想一想，连梦里都在想。想念把我的心填得满满的，一点也不空。现在你回家啦，我的心可以先歇一歇，换成抱抱来填满。" },
  { id: "b4-missy2", band: 4, mood: "missy", text: "我每天都去门口坐一会儿，坐着坐着，就把等待坐成了一个小仪式：趴好，竖起耳朵，心里说一句'等你回家'。今天这句刚说完，门就开啦——你回家啦。" },
  { id: "b4-grubby", band: 4, clean: "grubby", text: "这几天我可没闲着，家里每个角落都巡逻到了，毛上沾了些灰，爪子也跑花了。我自己舔不干净，就先这样啦——等你回家，我们慢慢洗，洗得香香的，再一起睡个好觉。" },
  { id: "b4-restless", band: 4, sleep: "restless", text: "这几天的觉，我睡得浅浅的，夜里醒来总要看看门口。今晚你回家啦，我要把头靠在你身边，睡一个又深又甜的觉。" },
  { id: "b4-fullhappy", band: 4, hunger: "full", mood: "happy", text: "这几天我把自己照顾得很好，吃得饱，睡得香，玩具也没冷落。不是我不想你，是我把想念藏进了好好生活里。现在你回家啦，我可以把想念拿出来，换成满满的撒娇。" },
  { id: "b4-cleanrested", band: 4, clean: "clean", sleep: "rested", text: "这几天我睡了几个长长的好觉，醒来就去窗边看看天，毛一直干干净净的。我把最好的状态留着，就为了你回家时，一眼就看见精神抖擞的我。" },
  { id: "b4-combo", band: 4, hunger: "peckish", mood: "missy", text: "这几天，有点想吃小鱼干，也一直想你，我就一边好好吃饭睡觉，一边在门口留着耳朵。等你回家，是我这几天最确定的事——看，你真的回来啦。" },
  // ===== New companions (3 each, species-gated) =====
  { id: "sp-duck-1", band: 1, species: "duck-call", text: "这半天，我跟着影子走了一圈，又去水盆里扑腾了两下，羽毛都湿漉漉的。后来我站在门口练习摇摆走路，想等你回家时走得最好看。你回来啦，快看我走一个！" },
  { id: "sp-duck-2", band: 2, species: "duck-call", text: "这大半天，我把小窝巡视了三遍，水盆里的水被我扑腾得少了一半。我还对着你的拖鞋嘎嘎说了会儿话，假装你在听。听见门响，我摇摇摆摆就冲过来啦——你回家啦！" },
  { id: "sp-duck-3", band: 3, species: "duck-call", text: "这一天，我跟着太阳走：早上跟到窗边，中午跟到水盆边，傍晚跟到门口。跟屁虫的一天，就是这样过的。最后一步，我跟到了你身边——你回家啦。" },
  { id: "sp-chin-1", band: 1, species: "chinchilla-grey", text: "这半天，我在高处睡了个矜持的觉，又蹦下来检查了一遍领地。一切都好，就是……有点想你。这话我只说一遍：等你回家，陪我待一会儿。" },
  { id: "sp-chin-2", band: 2, species: "chinchilla-grey", text: "这大半天，白天我补觉，傍晚我蹦跶，把小窝的每个角落都巡视到了。夜里才是我的主场，我把最好的精神留着，等你回家一起熬个温柔的夜。" },
  { id: "sp-chin-3", band: 4, species: "chinchilla-grey", text: "这几天，我慢慢习惯了等待：白天团成灰团子睡觉，夜里起来活动，在沙盆里滚一滚。想你的时候，我就蹦到高处望望门口。今天，望到你回家啦。" },
  { id: "sp-ferret-1", band: 1, species: "ferret-sable", text: "这半天，我可忙了！探险了沙发底，巡视了柜子角，还把一件小东西叼回了秘密小窝（先保密！）。忙完我随便找了个地方睡了一觉，醒来就等你回家，一起开盲盒！" },
  { id: "sp-ferret-2", band: 2, species: "ferret-sable", text: "这大半天，我的秘密小窝又添了新宝贝，我自己都快记不清藏了几件了。我还追着自己的尾巴跑了十圈，跑累了就地睡着，睡在——嘿嘿，你猜。等你回家，我们一起清点战利品！" },
  { id: "sp-ferret-3", band: 3, species: "ferret-sable", text: "这一天，我把精力用在了正经事上：探险、藏宝、睡觉，轮着来。想你的时候，我就去小窝里抱一抱藏起来的小东西，假装是你留给我的。现在你回家啦，真人版抱抱来啦！" },
  { id: "sp-hedge-1", band: 1, species: "hedgehog-brown", text: "这半天，我先缩在角落睡了一会儿，又鼓起勇气走到小窝中间晒了晒太阳。刺晒得暖暖的，心也暖暖的。我把最勇敢的样子留着，等你回家看。" },
  { id: "sp-hedge-2", band: 2, species: "hedgehog-brown", text: "这大半天，我慢慢探索了小窝的每个角落，走到一半想缩成球，又忍住了。夜里我还会出来散步呢。等你回家，我想小声告诉你：今天的我，又勇敢了一点点。" },
  { id: "sp-hedge-3", band: 4, species: "hedgehog-brown", text: "这几天，我把日子过得轻轻的：白天睡觉，夜里散步，想你的时候就把脸埋进软垫子里。我的想念很小声，但一直都在。今天听见你的脚步声，我先探出头——你回家啦。" },
  { id: "sp-turtle-1", band: 1, species: "turtle-land", text: "这半天，我晒了太阳，吃了叶子，在窗台边慢慢看云。日子不慌不忙，心里稳稳当当。我把最好的位置留着，等你回家，挨着我坐一会儿。" },
  { id: "sp-turtle-2", band: 2, species: "turtle-land", text: "这大半天，阳光从这头走到那头，我也慢慢跟了过去。吃饱了，晒暖了，还打了个盹。陪伴是长长久久的事，我不着急——等你回家，我们慢慢说。" },
  { id: "sp-turtle-3", band: 4, species: "turtle-land", text: "这几天，我把日子过得稳稳的：每天晒太阳、吃叶子、睡个好觉。我的衰老很慢，想念也很慢，慢到可以陪你很久很久。今天你回家啦，我们的日子，又添了一天。" },
  { id: "sp-fish-1", band: 1, species: "goldfish-red", text: "这半天，我在水里慢慢游，绕着沉木转了几圈，又浮到水面吐了串泡泡。隔着玻璃看世界，世界也隔着玻璃看我。等你回家，玻璃两边，就团圆啦。" },
  { id: "sp-fish-2", band: 2, species: "goldfish-red", text: "这大半天，我把鱼缸游了个遍：城堡穿过去，水草绕过来。看着光在水里晃，心就静下来了。我把这份安静留着，等你回家，一起发发呆。" },
  { id: "sp-fish-3", band: 3, species: "goldfish-red", text: "这一天，水里的光换了好几种颜色，我也换了好几种心情，最后都归于安静地想你。我游到缸边等了好多次，这一次，真的等到你回家啦。" },
];

/** Which absence-length band an elapsed time falls into. */
export function offlineBand(elapsedMs: number): OfflineBand {
  const h = elapsedMs / 3600000;
  if (h < 1) return 0;
  if (h < 4) return 1;
  if (h < 12) return 2;
  if (h < 24) return 3;
  return 4;
}

/** The pet's state classes at return time, from its post-decay stats.
 *  Thresholds are deliberately gentle: "peckish / missy / grubby /
 *  restless" only ever flavour the story's wording — the pet is always
 *  fundamentally fine (the decay floor guarantees it). */
export function offlineStateOf(pet: PetSave): {
  hunger: HungerMood; mood: MoodMood; clean: CleanMood; sleep: SleepMood;
} {
  return {
    hunger: pet.hunger >= 55 ? "full" : "peckish",
    mood: pet.mood >= 55 ? "happy" : "missy",
    clean: pet.clean >= 55 ? "clean" : "grubby",
    sleep: pet.sleeping || pet.energy >= 55 ? "rested" : "restless",
  };
}

/** Whether a story's conditions all hold for this save right now. */
export function offlineStoryEligible(save: SaveData, def: OfflineStoryDef, now: number): boolean {
  const pet = save.pet;
  if (!pet) return false;
  const st = offlineStateOf(pet);
  if (def.hunger && def.hunger !== st.hunger) return false;
  if (def.mood && def.mood !== st.mood) return false;
  if (def.clean && def.clean !== st.clean) return false;
  if (def.sleep && def.sleep !== st.sleep) return false;
  if (def.decor && !(save.placedDecor ?? []).includes(def.decor)) return false;
  if (def.outfit) {
    const worn = [pet.outfit.hat, pet.outfit.scarf, pet.outfit.collar, pet.outfit.bow, pet.outfit.body];
    if (!worn.includes(def.outfit)) return false;
  }
  if (def.species && def.species !== pet.speciesId) return false;
  if (def.tod) {
    const h = shanghaiHour(now);
    const tod = h >= 6 && h < 9 ? "morning" : h >= 22 || h < 2 ? "night" : null;
    if (def.tod !== tod) return false;
  }
  return true;
}

/**
 * Picks this return's offline story: the band for the absence length,
 * filtered to stories whose conditions all hold, rotated through
 * `save.offlineStorySeen` so nothing repeats until every eligible story
 * has been told once. Returns the story with {name} substituted, or
 * null when there is no pet.
 */
export function pickOfflineStory(
  save: SaveData, now: number, elapsedMs: number,
): { id: string; text: string } | null {
  const pet = save.pet;
  if (!pet) return null;
  const band = offlineBand(elapsedMs);
  const eligible = OFFLINE_STORIES.filter(
    (d) => d.band === band && offlineStoryEligible(save, d, now),
  );
  if (eligible.length === 0) return null;
  if (!save.offlineStorySeen) save.offlineStorySeen = [];
  let pool = eligible.filter((d) => !save.offlineStorySeen.includes(d.id));
  if (pool.length === 0) {
    // Full circle for this eligible set — start a fresh cycle,
    // forgetting only the stories that are eligible right now.
    save.offlineStorySeen = save.offlineStorySeen.filter(
      (id) => !eligible.some((d) => d.id === id),
    );
    pool = eligible;
  }
  const seed = Math.floor(now / 60000) + save.offlineStorySeen.length * 7;
  const def = pick(pool, seed);
  save.offlineStorySeen.push(def.id);
  return { id: def.id, text: def.text.replaceAll("{name}", pet.name) };
}

// "I missed you" bubble lines for a long absence (>= 12h). First person,
// pure affection — the pet is never angry, never sad-punishing; missing the
// owner is framed as love, and the return itself is the celebration.
export const MISS_LINES = [
  "你回来啦，我可想你了。",
  "刚才我趴在门口等了你好一会儿呢，一听见你的脚步声，心就跳起来了。",
  "你不在的时候，我把想念叠好放在小窝边上——你看，都堆成小山啦。",
  "我对着窗外数云朵，数着数着就想你了。还好，你回来啦。",
  "睡醒第一件事就是看看你在不在。今天一睁眼，你就在，真好。",
  "我把最喜欢的玩具叼到门口等你，这样你一回来就能陪我玩。",
];

// Long-absence "miss you" tuning: after MISS_AFTER_MS away, the return is a
// reunion — a warm bubble line plus a one-off intimacy bonus. No stat ever
// drops for absence beyond the normal (mercy-capped) decay.
export const MISS_AFTER_MS = 12 * 3600000;
export const MISS_REWARD_XP = 2;

// ---------- Personality copy pools (性格台词) ----------
//
// Petting lines: each body zone has a generic pool of 6 warm lines, and
// each personality adds 2 more lines per zone — the pet's own voice. All
// lines are new copy (none repeats the original four petting messages).
// Favourite-food lines: feeding the pet its personality favourite snack
// answers with one of these instead of the generic message. Pure copy —
// personalities never change any number anywhere.

export type PetPart = "head" | "chin" | "belly";

export const PET_PART_LINES: Record<PetPart, string[]> = {
  head: [
    "它把脑袋往你手心里拱了拱，眼睛眯成一条缝，舒服得直哼哼。",
    "摸摸头，它的小耳朵轻轻塌下来——这是它最放松的样子。",
    "它抬起下巴蹭你的手指，喉咙里滚出一串小小的呼噜。",
    "你的手一落下来，它就把眼睛闭上了，满脸都写着安心。",
    "它把额头贴在你掌心停了好久，像在悄悄充电。",
    "摸头的时候，它的尾巴尖轻轻晃着，开心藏都藏不住。",
  ],
  chin: [
    "挠到下巴，它舒服得仰起头，眼睛眯成了月牙。",
    "它把下巴搁在你的指尖上，意思是：对，就是这里，别停。",
    "下巴被挠得痒痒的，它眯着眼直哼哼，胡须都在轻轻抖。",
    "它仰着小脸配合你，喉咙里的呼噜声越来越响。",
    "挠下巴的时候，它整只都软下来，像一块晒化的年糕。",
    "它偏着头把下巴送过来，眼睛亮晶晶地看着你：继续嘛。",
  ],
  belly: [
    "摸到肚皮啦，它四只小爪子都放松地摊开，像一张小毯子。",
    "它假装推了推你的手，又忍不住把肚皮往你手边送。",
    "软乎乎的肚皮被揉得暖暖的，它开心得直蹬小腿。",
    "它把最柔软的地方交给你，眯着眼睛，一脸满足。",
    "揉肚子的时候，它笑得直打颤，尾巴在地上扫来扫去。",
    "它在你手边滚了半圈，又滚回来，快乐得停不下来。",
  ],
};

export const PERSONALITY_PET_LINES: Partial<Record<Personality, Record<PetPart, string[]>>> = {
  "粘人": {
    head: [
      "你刚抬手，它就把脑袋送过来了——它等这一摸，等了好一会儿啦。",
      "它黏着你的手不肯放，脑袋跟着你的掌心转，像一颗小卫星。",
    ],
    chin: [
      "挠着下巴，它顺势往你怀里钻，恨不得整只挂在你身上。",
      "它把下巴搁在你手上就不动了：今天也想和你黏在一起。",
    ],
    belly: [
      "它翻出肚皮，还要用小爪子勾住你的袖子：不许走哦。",
      "摸肚子的时候它一直看着你，眼睛里全是‘再陪我一会儿’。",
    ],
  },
  "傲娇": {
    head: [
      "它把头扭到一边，耳朵却偷偷朝你转过来——口是心非的小家伙。",
      "哼，它才没有很喜欢被摸头呢……就是刚好没躲开而已。",
    ],
    chin: [
      "它仰着下巴装矜持，尾巴却诚实地摇了起来。",
      "挠吧挠吧，它勉为其难地想——其实眼睛早就眯成缝了。",
    ],
    belly: [
      "它犹豫了三秒，还是慢慢露出了肚皮：就、就摸一下哦。",
      "它假装在看别处，肚皮却一点点往你手边挪。",
    ],
  },
  "贪吃": {
    head: [
      "摸着摸着，它的眼神飘向了食盆：摸完……是不是该开饭了？",
      "它蹭了蹭你的手，又舔了舔嘴巴，满脑子都是好吃的。",
    ],
    chin: [
      "挠下巴的时候，它砸吧了两下嘴，像在回味上一顿饭。",
      "它眯着眼享受着，梦里大概已经摆满了一桌子罐头。",
    ],
    belly: [
      "圆滚滚的小肚皮被你揉着，它满足地想：今天的饭没白吃。",
      "它拍了拍自己的肚皮，像在说：这里面装的全是幸福。",
    ],
  },
  "好奇": {
    head: [
      "你摸它的头，它的眼睛还忍不住往窗外瞟：刚才飞过去的是什么呀？",
      "它一边享受摸头，一边竖着耳朵听动静，新鲜事一件都不想错过。",
    ],
    chin: [
      "挠到下巴，它突然睁大眼睛：咦，刚才那个声音，是小鸟吗？",
      "它仰着头让你挠，眼睛却骨碌碌转着，不知道又在琢磨什么。",
    ],
    belly: [
      "它露着肚皮，还不忘伸长脖子去看你口袋里藏了什么。",
      "摸肚子到一半，它翻身去够一片飘进来的叶子——好奇心比瞌睡大。",
    ],
  },
  "安静": {
    head: [
      "它轻轻把头靠在你手里，不吵不闹，连呼吸都放轻了。",
      "摸头的时候，它安安静静地眯着眼，像一首慢慢的歌。",
    ],
    chin: [
      "挠着下巴，它发出细细的呼噜声，轻得像怕吵醒云朵。",
      "它仰起小脸，眼睛慢慢合上，把这一刻悄悄收好。",
    ],
    belly: [
      "它慢慢翻了个身，把肚皮露给你，动作轻得像怕惊动了风。",
      "它摊在你手边晒太阳，肚皮一起一伏，岁月静好就是这样吧。",
    ],
  },
  "活泼": {
    head: [
      "摸头也闲不住，它摇头晃脑的，快乐得像在跳一支舞。",
      "它兴奋地把脑袋往你手里撞，力气大得像在跟你击掌。",
    ],
    chin: [
      "挠两下它就乐得直蹬腿，下巴只是开始，它还想接着玩！",
      "它仰着头笑，笑着笑着就滚进了你的怀里。",
    ],
    belly: [
      "肚皮刚被碰到，它就蹬着腿笑个不停，差点滚下小垫子。",
      "它翻来滚去地配合你揉，快乐得像一颗停不下来的小皮球。",
    ],
  },
};

export const EXTRA_PERSONALITY_PET_LINES: Record<string, Record<PetPart, string[]>> = {
  "跟屁虫": {
    head: ["你刚抬手，它已经把脑袋塞进你手心了——跟屁虫的雷达，专测你的手在哪。", "它跟着你的手转来转去：摸这里！还有这里！我都给你带路啦。"],
    chin: ["挠着下巴，它索性整只贴上来，嘎了一声：认定你啦。", "它仰着扁扁的小嘴让你挠，眼睛幸福得眯成缝。"],
    belly: ["它翻出白白的小肚子，还要用脚蹼勾住你：不许走哦。", "摸肚子的时候它一直看着你，满眼都是‘再陪我一会儿’。"],
  },
  "高冷": {
    head: ["它端坐着没动，只把耳朵朝你转了转——这就是龙猫的‘随便摸’。", "哼，它才没有在等你摸。……手别拿开。"],
    chin: ["挠到下巴，它矜持地抬了抬头：……还、还算舒服。", "它眯起眼，尾巴尖却诚实地蓬了一下。"],
    belly: ["龙猫的肚子不是谁都能摸的。它看了你三秒：……就一下。", "它慢慢侧过身——这是它给你的，最高规格的信任。"],
  },
  "捣蛋": {
    head: ["摸头到一半，它叼起你的袖口就想跑——被你一把按住啦。", "它在你手底下扭来扭去，长长一条，根本按不住快乐。"],
    chin: ["挠两下它就乐得打滚，下巴只是开始，它已经想好下一个恶作剧了。", "它仰着头笑，眼睛骨碌一转：你的袜子，今晚可能要失踪。"],
    belly: ["肚皮刚碰到，它就蹬着腿笑，还想顺势钻进你的口袋。", "它翻来滚去，长尾巴扫来扫去，像一条快乐的小闪电。"],
  },
  "害羞": {
    head: ["你轻轻摸它的头，它先缩了缩，又慢慢把脸凑过来。", "它的刺软软地伏下去——这是栗子说‘可以哦’的方式。"],
    chin: ["挠下巴要很轻很轻。它眯起眼，小鼻子一动一动的。", "它犹豫了一下，把下巴轻轻搁在你的指尖上。"],
    belly: ["它看了你好久，才慢慢摊开，露出白白的小肚皮：只、只给你看哦。", "露肚皮是栗子最大的信任。它闭着眼睛，把最软的地方交给你。"],
  },
  "佛系": {
    head: ["你慢慢摸它的头，它慢慢眯起眼：不急，我们有的是时间。", "它把脑袋轻轻靠过来，像一位老朋友在说：坐，喝杯茶。"],
    chin: ["挠着下巴，它发出一声长长的、满足的叹息。", "它仰着头晒着太阳让你挠：日子，就该这么过。"],
    belly: ["它大大方方摊开晒肚皮：信任这件事，慢慢来，最长久。", "揉着它的肚皮，连时间都好像慢了下来。"],
  },
  "观察者": {
    head: ["你把手贴在鱼缸上，它游过来，隔着玻璃碰了碰你的指尖。", "它在水里转了个圈，眼睛一直看着你——它都记着呢。"],
    chin: ["它游到缸边，吐了个小泡泡：这是红豆打招呼的方式。", "你的手指点在哪里，它就跟到哪里，像在读你的心。"],
    belly: ["它翻了个身，露出银白的小肚皮，在水里闪了一下光。", "它慢慢摆着尾巴，把最放松的样子游给你看。"],
  },
};

/** Picks a petting line for this pet: the zone's generic pool plus the
 *  pet's personality lines and its current growth stage's lines for that
 *  zone — a baby answers in baby talk, an adult in gentle hindsight. */
export function petReactionLine(personality: string, part: PetPart, seed: number, stage: Stage = "adult"): string {
  const generic = PET_PART_LINES[part];
  const extra = (PERSONALITY_PET_LINES as Record<string, Record<PetPart, string[]>>)[personality]?.[part] ?? EXTRA_PERSONALITY_PET_LINES[personality]?.[part] ?? [];
  const stageLines = STAGE_PET_LINES[stage][part];
  return pick([...generic, ...extra, ...stageLines], seed);
}

// ---------- Growth-stage lines (成长阶段台词) ----------
//
// Every growth stage speaks in its own voice, and lines never leak
// across stages: babies babble in short doubled words and simple
// questions, juveniles show off and ask about everything, adults speak
// slowly, look after the owner, and remember being small. Two stage
// lines per petting zone, three per feeding/bathing, and a win/fun pair
// per mini-game give every stage an interaction pool well past eight
// lines on top of its idle pool. Pure copy — stages never change a
// number, a reward or a lock anywhere.

export const STAGE_PET_LINES: Record<Stage, Record<PetPart, string[]>> = {
  baby: {
    head: [
      "它把脑袋拱进你手心，拱着拱着，差点睡着啦。",
      "摸摸头，它奶声奶气地哼了一声：还要，还要嘛。",
    ],
    chin: [
      "挠下巴，它痒得直缩脖子，笑出了一串小奶音。",
      "它仰起小脸，眼睛眯成缝：这里这里，就是这里。",
    ],
    belly: [
      "圆滚滚的小肚皮一摸就咯咯笑，它还不会翻身躲呢。",
      "它抱住你的手指不撒手，肚皮软得像刚出炉的小面包。",
    ],
  },
  juvenile: {
    head: [
      "它骄傲地挺起胸：摸吧摸吧，我今天又长大了一点点！",
      "摸头的时候它眼睛亮亮的：你看，我是不是比昨天高啦？",
    ],
    chin: [
      "挠下巴，它得意地晃脑袋：这个本事，我昨天刚学会享受。",
      "它仰着头直乐：再挠两下，我就告诉你我今天发现的秘密。",
    ],
    belly: [
      "它先假装躲一下，又自己滚回来：嘿嘿，被你发现啦。",
      "揉肚皮，它笑得直蹬腿：我现在翻滚可比小时候利索多啦！",
    ],
  },
  adult: {
    head: [
      "它把头轻轻靠在你掌心，像小时候那样——只是现在，它更想替你挡风了。",
      "摸摸头，它安稳地闭上眼：不管长多大，这里永远是它最安心的地方。",
    ],
    chin: [
      "挠下巴，它发出低低的呼噜，慢条斯理，像在说：日子就该这样慢慢过。",
      "它仰起脸，眼睛里全是温柔：你也累了吧，靠过来歇一会儿。",
    ],
    belly: [
      "它大大方方翻出肚皮：这是只留给你的信任，从小到大，一直没变。",
      "揉着肚皮，它舒服地叹了口气：小时候你这样揉我，现在还是这个力道。",
    ],
  },
};

export const STAGE_FEED_LINES: Record<Stage, string[]> = {
  baby: [
    "{name}小口小口吃着{food}，吃两口就要抬头确认你还在。",
    "{food}来啦！{name}迈着小短腿跑过来，跑太急还打了个小喷嚏。",
    "{name}把{food}叼起来闻了又闻，才小心翼翼地咬了一小口。",
  ],
  juvenile: [
    "{name}三两口吃完{food}，还意犹未尽地舔了舔盘子：我还能再吃一点点！",
    "开饭啦！{name}端端正正坐好等{food}——这是它新学的餐桌礼仪。",
    "{name}吃{food}吃得摇头晃脑，还不忘抬头冲你炫耀：我吃得可香啦。",
  ],
  adult: [
    "{name}不紧不慢地吃完{food}，又把盘子往你这边推了推：你也吃一点。",
    "还是小时候的味道。{name}吃着{food}，眼睛里闪过一丝怀念，又满是满足。",
    "{name}吃完{food}，安安静静地陪你坐了一会儿：吃饱了，日子就稳了。",
  ],
};

export const STAGE_BATH_LINES: Record<Stage, string[]> = {
  baby: [
    "洗完啦！{name}裹在小毛巾里，只露出一个小脑袋，香香的，软软的。",
    "泡泡浴结束，{name}抖了抖小耳朵上的水珠，整只都蓬松了一圈。",
    "{name}洗得香喷喷，抱着你的手指闻了闻：嗯，是安心的味道。",
  ],
  juvenile: [
    "洗完啦！{name}甩干毛发，还自己闻了闻：香！这是它新学会的臭美。",
    "出浴！{name}抖出一场小小的水花雨，然后骄傲地在小窝里走了一圈。",
    "{name}洗完澡神清气爽，迫不及待想出去跑两圈，展示它的新造型。",
  ],
  adult: [
    "洗完啦。{name}慢条斯理地舔顺毛发，香香的它，连步子都变得优雅了。",
    "泡完澡的{name}像一朵晒干的云，靠在你身边，安心地打起了盹。",
    "{name}洗得干干净净，它靠着你坐下：小时候你给我洗澡，现在我陪你慢慢变老。",
  ],
};

export const STAGE_GAME_LINES: Record<Stage, { win: string[]; fun: string[] }> = {
  baby: {
    win: [
      "哇！{name}扑中了好多，它自己都不敢相信，抱着你的夸奖原地转圈圈。",
      "{name}赢啦！它奶声奶气地欢呼，还不忘跑回来蹭蹭你：是主人陪我玩，我才这么厉害。",
    ],
    fun: [
      "{name}玩得满头大汗，输赢早就忘啦——跟你一起跑来跑去，就是最开心的事。",
      "它累得趴在你脚边直喘气，眼睛却亮晶晶的：明天……明天还要玩哦。",
    ],
  },
  juvenile: {
    win: [
      "漂亮！{name}这一局发挥超常，它得意地挺起胸：看到没，我的新本事！",
      "{name}赢得干脆利落，它绕着你跑了一圈庆祝：我现在可是小高手啦。",
    ],
    fun: [
      "{name}玩得直冒汗，它擦擦脸：没关系，我已经想好下一局怎么赢回来啦。",
      "它累得舌头都伸出来了，还意犹未尽：再陪我玩一会儿嘛，就一小会儿。",
    ],
  },
  adult: {
    win: [
      "稳稳地拿下。{name}赢了也不张扬，只是靠过来蹭蹭你：有你陪着，输赢都是好日子。",
      "{name}这一局赢得从容，它回头看看你：小时候你教我的，我可都记着呢。",
    ],
    fun: [
      "{name}玩得微微喘气，它笑着摇摇头：陪你玩的心，从小到大一点没变。",
      "它慢慢趴下来歇气，眼睛弯成月牙：不急，陪你慢慢玩，也是一种赢。",
    ],
  },
};

/** The stage-voiced line for an ordinary (not favourite) feed. */
export function stageFeedLine(stage: Stage, foodName: string, petName: string, seed: number): string {
  return pick(STAGE_FEED_LINES[stage], seed)
    .replaceAll("{food}", foodName)
    .replaceAll("{name}", petName);
}

/** The stage-voiced line for a finished bath. */
export function stageBathLine(stage: Stage, petName: string, seed: number): string {
  return pick(STAGE_BATH_LINES[stage], seed).replaceAll("{name}", petName);
}

/** The stage-voiced line for a finished mini-game. */
export function stageGameLine(stage: Stage, win: boolean, petName: string, seed: number): string {
  const pool = win ? STAGE_GAME_LINES[stage].win : STAGE_GAME_LINES[stage].fun;
  return pick(pool, seed).replaceAll("{name}", petName);
}

export const FAV_FEED_LINES: Partial<Record<Personality, string[]>> = {
  "粘人": [
    "是{food}！它吃一口就回头看你一眼，像在说：你喂的，就是最好吃的。",
    "它最爱的{food}来啦！它黏在你脚边吃完了，还舍不得走开。",
  ],
  "傲娇": [
    "哼，{food}而已……它嘴上这么说，身体却很诚实，吃得干干净净。",
    "是{food}呀。它矜持地闻了闻，然后一口比一口吃得认真。",
  ],
  "贪吃": [
    "是它心心念念的{food}！它吃得摇头晃脑，幸福得快要冒泡泡了。",
    "{food}！它的眼睛一下子亮了，埋头吃得连尾巴都在打节拍。",
  ],
  "好奇": [
    "咦，今天的{food}好像格外香！它先研究了三秒，然后一口比一口香。",
    "是{food}！它围着食盆转了一圈，像在举行一个小小的开饭仪式。",
  ],
  "安静": [
    "是它最喜欢的{food}。它安安静静地吃着，眼睛却亮得像星星。",
    "{food}的香气飘过来，它轻轻走近，慢慢吃，每一口都很珍惜。",
  ],
  "活泼": [
    "{food}！它兴奋地原地转了个圈，才扑到食盆前大口大口吃起来。",
    "是{food}！它快乐得蹦了一下，吃两口还要回头冲你摇尾巴。",
  ],
};

export const EXTRA_FAV_FEED_LINES: Record<string, string[]> = {
  "跟屁虫": ["是{food}！雪球摇摇摆摆冲过来，嘎嘎两声：开饭的队伍，它永远排第一。", "{food}来啦！它跟在食盆后面小跑，扁嘴巴笑得合不拢。"],
  "高冷": ["是{food}。灰灰矜持地抱起来，背过身啃了两口，又忍不住回头：……还有吗。", "{food}的香气飘过来，它假装不在意，耳朵却先竖起来了。"],
  "捣蛋": ["是{food}！闪电侠叼起来就窜，满屋子都是它快乐的残影。", "{food}！它先藏一半进小窝，又跑回来把另一半当场吃掉。"],
  "害羞": ["是{food}……栗子先闻了闻，眼睛一下子亮了，小口小口吃得珍惜。", "{food}的香味让它慢慢展开，刺都软了：是、是我最喜欢的。"],
  "佛系": ["是{food}。慢慢不紧不慢地嚼着，每一口都像在品一整个下午。", "{food}摆好，它先晒了会儿太阳，才慢悠悠开动：好东西，不着急。"],
  "观察者": ["是{food}！红豆追着飘落的鱼食，一口一个，游得比平时快了一倍。", "{food}像小雪花一样落下来，它在水里画着圈吃，优雅又认真。"],
};

/** The special line for feeding the pet its personality favourite snack. */
export function favFeedLine(personality: string, foodName: string, seed: number): string {
  const pool = (FAV_FEED_LINES as Record<string, string[]>)[personality] ?? EXTRA_FAV_FEED_LINES[personality] ?? FAV_FEED_LINES["粘人"] ?? [];
  return pick(pool, seed).replaceAll("{food}", foodName);
}

let uidCounter = 0;
export function uid(prefix: string): string {
  uidCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${uidCounter}`;
}

function pick<T>(arr: T[], seed: number): T {
  return arr[Math.abs(seed) % arr.length] as T;
}

// ---------- Settlement ----------

const FLOOR = 8; // stats never fall below this — no punishment, ever.

function clampStat(v: number): number {
  return Math.max(FLOOR, Math.min(100, Math.round(v * 10) / 10));
}

// ---------- Segmented absence decay (离线分段衰减) ----------
//
// Time away is priced in segments, so a short errand barely registers,
// a workday away is noticeable but one care round fixes it, and even
// days away land softly:
//   0–2h: 2 points/hour · 2–8h: 4 points/hour · 8h+: 5 points/hour
// A single absence can never take more than OFFLINE_DECAY_CAP points
// off any one stat, and absence decay alone never pushes a stat below
// OFFLINE_FLOOR — coming home always reveals a pet that is a bit
// hungry and very glad to see you, never a collapsed one. (The app has
// a single settle path: elapsed real time between opens is priced by
// this curve, so short in-and-out visits ride the gentle first
// segment.) Sleeping is the one exception for energy: a sleeping pet
// still restores energy instead of draining it.
export const OFFLINE_DECAY_CAP = 45;
export const OFFLINE_FLOOR = 20;

/** Total points one absence of `hours` takes off each need stat. */
export function offlineDecay(hours: number): number {
  const first = Math.min(hours, 2) * 2;
  const middle = Math.min(Math.max(hours - 2, 0), 6) * 4;
  const late = Math.max(hours - 8, 0) * 5;
  return Math.min(OFFLINE_DECAY_CAP, first + middle + late);
}

/**
 * How many of the absence's hours a stat starting at `start` spends
 * below 25, following the segmented decay curve. The curve is
 * monotonically non-increasing (and the mercy floor only holds it
 * higher), so the below-25 stretch is always a suffix of the absence:
 * solve offlineDecay(t) = start − 25 for the crossing time.
 */
export function hoursBelow25(start: number, hours: number): number {
  if (start < 25) return hours; // already low when the owner left
  const need = start - 25;
  if (offlineDecay(hours) <= need) return 0; // never dips that far
  let cross: number;
  if (need <= 4) cross = need / 2;
  else if (need <= 28) cross = 2 + (need - 4) / 4;
  else cross = 8 + (need - 28) / 5;
  return Math.max(0, hours - cross);
}

function album(save: SaveData, at: number, title: string, text: string, kind: string) {
  save.album.unshift({ id: uid("alb"), at, title, text, kind });
}

/**
 * Rolls for a "little find" drop. `roll` is a caller-supplied value in
 * [0, 1) (Math.random in actions, a time-derived value in settle, an
 * explicit value in tests); a drop happens when roll < chance, and the
 * same roll picks which treasure turned up. On a drop the find is recorded
 * in the collection — a first-time find also gets a keepsake entry in the
 * album — and the drop is returned; otherwise returns null. Pure
 * collection: no stats, no tasks, no guarantees.
 */
export function rollFind(
  save: SaveData, now: number, chance: number, roll: number,
): { id: string; name: string; isNew: boolean } | null {
  const pet = save.pet;
  if (!pet || roll >= chance) return null;
  if (!save.finds) save.finds = {};
  const idx = Math.min(TREASURES.length - 1, Math.floor((roll / chance) * TREASURES.length));
  const def = TREASURES[idx] as TreasureDef;
  // The first find the pet ever brings home joins the "第一次…" timeline.
  // firstTime() no-ops once recorded, so older saves that already found
  // things simply record it on their next find — no backfill, no error.
  firstTime(
    save, "find", now, "第一次收到小发现",
    `${pet.name} 第一次把找到的小宝贝郑重地送给你，眼睛亮晶晶的，像在说：这个，给你。`,
  );
  const existing = save.finds[def.id];
  if (existing) {
    existing.count += 1;
    bumpWeekly(save, "find", now);
    return { id: def.id, name: def.name, isNew: false };
  }
  save.finds[def.id] = { firstAt: now, count: 1 };
  album(
    save, now, `小发现 · ${def.name}`,
    `${pet.name}把${def.name}送给了你。${def.origin.replaceAll("{name}", pet.name)}`,
    "find",
  );
  bumpWeekly(save, "find", now);
  return { id: def.id, name: def.name, isNew: true };
}

/** Summary lines of the two report variants a visitor-connected return
 *  generates: the friend still in the room, and the friend already gone
 *  with their gift in the door basket. They double as the markers that
 *  let a later settle recognise (and refresh) such a report when the
 *  visit it describes goes stale — see the stale-visitor branch inside
 *  settle(). */
const VISITOR_REPORT_SUMMARY = "先去和客人打个招呼吧，它等你好一会儿啦。";
const VISITOR_BASKET_REPORT_SUMMARY = "礼物就放在门口的小篮子里，记得收下哦。";

/**
 * Applies elapsed-time decay, offline report, daily reset, milestone
 * detection, diary generation and visitor rolls. Mutates `save`.
 * `now` is epoch ms. Safe to call on every action.
 */
export function settle(save: SaveData, now: number): void {
  // Daily task reset (Asia/Shanghai calendar day).
  const today = shanghaiDate(now);
  if (save.daily.date !== today) {
    save.daily = { date: today, progress: {}, claimed: [] };
  }

  const pet = save.pet;
  if (!pet || save.phase !== "home") {
    save.lastSeenAt = now;
    return;
  }

  // Weekly gentle goal: a fresh one is rolled every Monday (Shanghai);
  // the outgoing goal lapses silently, finished or not.
  rollWeeklyGoal(save, now);

  // Today's little wish （宠物心声）: a fresh one every Shanghai day,
  // and the achievement wall quietly checks itself — both are pure
  // warmth, no timers, no failure states.
  rollWish(save, now);
  checkAchievements(save, now);

  const elapsedMs = Math.max(0, now - save.lastSeenAt);
  const hours = elapsedMs / 3600000;

  // Pre-decay snapshot: the mercy rules below measure every drop
  // against these values, so no matter how long the owner is away, a
  // single absence can never knock more than OFFLINE_DECAY_CAP points
  // off any stat or push one below OFFLINE_FLOOR.
  const before = {
    hunger: pet.hunger, mood: pet.mood, clean: pet.clean,
    energy: pet.energy, health: pet.health,
  };

  if (hours > 0.01) {
    // Segmented absence decay (see offlineDecay): the same drop for
    // every need stat; a sleeping pet restores energy instead of
    // draining it, but still gets hungry and grubby at the same pace.
    let drop = offlineDecay(hours);
    // The land turtle lives slowly: its needs fade at half the pace —
    // the low-maintenance champion, kind to busy owners.
    if (pet.speciesId === "turtle-land") drop = drop * 0.5;
    // Nocturnal companions (chinchilla, hedgehog) spend the night
    // awake and content: a night-time return finds them brighter.
    const returnHour = shanghaiHour(now);
    if (isNocturnal(save.pet) && (returnHour >= 20 || returnHour < 6)) {
      drop = Math.max(0, drop - 4);
    }
    if (pet.sleeping) {
      pet.energy = clampStat(pet.energy + hours * 16);
      pet.hunger = clampStat(pet.hunger - drop);
      pet.clean = clampStat(pet.clean - drop);
      pet.mood = clampStat(pet.mood - drop);
    } else {
      pet.hunger = clampStat(pet.hunger - drop);
      pet.mood = clampStat(pet.mood - drop);
      pet.clean = clampStat(pet.clean - drop);
      pet.energy = clampStat(pet.energy - drop);
    }
    // Health is the gentlest stat of all: it only ever dips for the
    // hours the pet actually spends hungry or sad (饱食 or 心情 below
    // 25 along the decay curve), at 1 point per such hour; for the
    // hours it spends comfortable it quietly recovers instead. A pet
    // that is fed twice a day never has an uncomfortable hour, so its
    // health simply stays put — never an illness, never a scare.
    const belowH = Math.max(
      hoursBelow25(before.hunger, hours),
      hoursBelow25(before.mood, hours),
    );
    pet.health = clampStat(pet.health + (hours - belowH) * 1.5 - belowH * 1);

    // Apply the mercy rules: gains are untouched; drops are floored at
    // before − OFFLINE_DECAY_CAP and never below OFFLINE_FLOOR (a stat
    // already under the floor from play is left exactly where it was).
    for (const key of ["hunger", "mood", "clean", "energy", "health"] as const) {
      const floor = Math.max(before[key] - OFFLINE_DECAY_CAP, Math.min(before[key], OFFLINE_FLOOR));
      if (pet[key] < floor) pet[key] = floor;
    }
  }

  // Visitors: at most one visit per Shanghai day, at least 6 hours
  // between visits, never 22:00–07:00. A waiting visitor whose day has
  // passed leaves their gift in the door basket rather than vanishing;
  // legacy guests from older saves retire quietly. This runs BEFORE
  // the offline report below, and captures any visit connected with
  // this return, so the report can fold it into the return's single
  // main story instead of the two competing for the screen.
  let visitorCame: { name: string; giftName: string; basketed: boolean } | null = null;
  if (save.visitor && !("visitorId" in save.visitor)) save.visitor = null;
  if (save.visitor && shanghaiDate(save.visitor.arrivedAt) !== today) {
    const stale = save.visitor;
    moveVisitorToBasket(save, now);
    visitorCame = {
      name: VISITORS.find((d) => d.id === stale.visitorId)?.name ?? "一位朋友",
      giftName: VISITOR_GIFTS.find((g) => g.id === stale.giftId)?.name ?? "小礼物",
      basketed: true,
    };
    // If the still-unread report is the one this very visit generated
    // ("…还在小窝里等你打招呼"), it has just become untrue — the friend
    // has left and the gift sits in the door basket now. Drop it so the
    // report step below re-tells this return with the basketed greeting
    // (or with a fresh arrival's greeting, should one also come today).
    // A story report from an unrelated return keeps its text untouched.
    if (save.pendingReport?.summary === VISITOR_REPORT_SUMMARY
      || save.pendingReport?.summary === VISITOR_BASKET_REPORT_SUMMARY) {
      save.pendingReport = null;
    }
  }
  if (!save.visitor) {
    const hour = shanghaiHour(now);
    const visits = save.visitorVisits ?? {};
    const eligibleNow = hour >= 7 && hour < 22
      && save.lastVisitorDate !== today
      && now - (save.lastVisitorAt ?? 0) >= 6 * 3600000;
    if (eligibleNow) {
      const roll = ((Math.floor(now / 3600000) * 2654435761 + 97) % 100) / 100;
      if (roll < 0.55) {
        // The least-visited friend comes first; ties break by the day,
        // so all four friends rotate through over time.
        const sorted = [...VISITORS].sort((a, b) => (visits[a.id] ?? 0) - (visits[b.id] ?? 0));
        const minVisits = visits[sorted[0]?.id ?? ""] ?? 0;
        const candidates = sorted.filter((v) => (visits[v.id] ?? 0) === minVisits);
        const guest = pick(candidates, Math.floor(now / 86400000));
        const giftId = guest.gifts[(visits[guest.id] ?? 0) % guest.gifts.length] as string;
        save.visitor = { visitorId: guest.id, arrivedAt: now, giftId };
        save.lastVisitorAt = now;
        save.lastVisitorDate = today;
        visitorCame = {
          name: guest.name,
          giftName: VISITOR_GIFTS.find((g) => g.id === giftId)?.name ?? "小礼物",
          basketed: false,
        };
      }
    }
  }

  // Reunion ("miss you") moment: a long absence (>= 12h) is never a
  // punishment — the pet simply missed you. It earns a small one-off
  // intimacy bonus (at most once per Shanghai calendar day) and a warm
  // line. The line folds into the offline report below as its closing
  // line, so a return still tells ONE main story; only when an older
  // report is still waiting on screen does the line keep its own
  // one-shot bubble instead, so it is never lost.
  let missFired = false;
  let missLine: string | null = null;
  if (elapsedMs >= MISS_AFTER_MS) {
    if (save.lastMissRewardDate !== today) {
      save.lastMissRewardDate = today;
      pet.intimacyXp += MISS_REWARD_XP;
    }
    missLine = pick(MISS_LINES, Math.floor(now / 3600000));
    missFired = true;
  }

  // Offline report: only for real absences (>= 45 min), consumed by the
  // client. One return, one main story:
  //  - a friend connected with this return is the main event — the
  //    report shrinks to a short greeting that mentions the visit (the
  //    very visit record the visitor system just wrote; nothing is
  //    invented), and the friend's own event card carries the rest.
  //    Their gift waits in the room or the door basket, never lost.
  //  - otherwise the pet tells its full story from the library, picked
  //    for this absence's length band and the pet's state right now.
  const reportDue = elapsedMs >= 45 * 60000 && !save.pendingReport;
  if (missFired && !reportDue && !save.pendingMiss && missLine) {
    save.pendingMiss = missLine;
  }
  if (reportDue) {
    const minutes = Math.round(elapsedMs / 60000);
    if (visitorCame) {
      const greet = visitorCame.basketed
        ? `你回来啦！我一直乖乖在家等你。${visitorCame.name}来过了，给你留了${visitorCame.giftName}，放在门口的小篮子里啦。`
        : `你回来啦！我一直乖乖在家等你。${visitorCame.name}来过了，给你留了${visitorCame.giftName}——它还在小窝里等你打招呼呢。`;
      save.pendingReport = {
        minutes,
        stories: [greet],
        summary: visitorCame.basketed ? VISITOR_BASKET_REPORT_SUMMARY : VISITOR_REPORT_SUMMARY,
      };
    } else {
      const story = pickOfflineStory(save, now, elapsedMs);
      const summary = missLine ?? (pet.sleeping
        ? "你不在的时候，它睡了个长长的觉，睡醒正伸懒腰等你。"
        : minutes >= 240
          ? "你不在的时候，它自己玩了一会儿，就趴在门口的方向等你回来。"
          : "你不在的时候，它乖乖待着，听到动静就抬头看是不是你。");
      save.pendingReport = {
        minutes,
        stories: story ? [story.text] : [],
        summary,
      };
    }
  }

  // Little find on return: after a real absence (>= 45 min) the pet may
  // have picked up a small treasure while waiting, presented once via
  // pendingFind when the owner is back. Independent of the report/miss
  // above — it is a gift, not a message, so it never competes with them.
  // The ferret spirits little things away while you're out: they wait
  // in its secret nest until the owner checks 失物招领 on the home screen.
  if (pet.speciesId === "ferret-sable" && elapsedMs >= 45 * 60000) {
    if (!save.ferretStash) save.ferretStash = [];
    if (save.ferretStash.length < 3) {
      const stashRoll = ((Math.floor(now / 3600000) * 2246822519 + 13) % 100) / 100;
      if (stashRoll < 0.5) {
        const pool = STOLEN_TREASURES.filter((s) => !save.ferretStash!.some((x) => x.itemId === s.id));
        if (pool.length > 0) {
          save.ferretStash.push({ itemId: (pool[Math.floor(now / 3600000) % pool.length] as TreasureDef).id, at: now });
        }
      }
    }
  }
  if (elapsedMs >= 45 * 60000 && !save.pendingFind) {
    const findRoll = ((Math.floor(now / 60000) * 1103515245 + 12345) % 1000) / 1000;
    const found = rollFind(save, now, FIND_RETURN_CHANCE, findRoll);
    if (found) save.pendingFind = found;
  }

  // Winter hibernation nap (land turtle only): in the cold months
  // (December–February, Shanghai), a long absence (≥6h) may find the
  // turtle curled into a deep, cosy hibernation sleep — at most once
  // per Shanghai day, ~60% seeded roll. It is pure rest, never a
  // penalty: the turtle wakes fully rested (energy restored), and the
  // one-shot pendingHibernation card on the home screen explains why
  // it is sleeping and lets the owner wake it gently. Sunbathing is
  // its favourite antidote (see the winter line in specialInteract).
  if (pet.speciesId === "turtle-land" && elapsedMs >= 6 * 3600000) {
    const month = Number(today.slice(5, 7));
    if ([12, 1, 2].includes(month) && save.lastHibernationDate !== today && !save.pendingHibernation) {
      const hibRoll = ((Math.floor(now / 3600000) * 2654435761 + 31) % 100) / 100;
      if (hibRoll < 0.6) {
        save.lastHibernationDate = today;
        save.pendingHibernation = { at: now, hours: Math.round(hours) };
        pet.sleeping = true;
        pet.sleepStartedAt = now;
        pet.energy = clampStat(Math.max(pet.energy, 92));
        pet.mood = clampStat(pet.mood + 3);
      }
    }
  }

  // Time-of-day greeting: the first settle inside a day-period raises a
  // one-shot greeting for that period (once per period per day). It is a
  // bubble line only — no stats, no rewards — and it never replaces the
  // pet or hides the room; the pet is always home. The night greeting also
  // opens tonight's bedtime-story entry; a later non-night period quietly
  // closes an untold story (missing it costs nothing).
  const period = greetingPeriod(now);
  if (period) {
    if (period.kind !== "night" && save.storyReady) save.storyReady = false;
    if (save.lastGreetingKey !== period.key && !save.pendingGreeting) {
      save.lastGreetingKey = period.key;
      const pool = GREETING_LINES[period.kind];
      // Day-based seed (plus a per-period offset) so the line rotates from
      // day to day instead of repeating on a 24h cycle.
      const kindOffset = { morning: 0, day: 1, dusk: 2, night: 3 }[period.kind];
      const line = pick(pool, Math.floor(now / 86400000) + kindOffset).replaceAll("{name}", pet.name);
      save.pendingGreeting = { kind: period.kind, line };
      if (period.kind === "night") save.storyReady = true;
    }
  } else if (save.storyReady) {
    // 02:00–06:00: the night window has closed, so an untold story from
    // last night quietly expires instead of lingering into the small hours.
    save.storyReady = false;
  }

  // Growth stage milestone — a golden entry of its own, plus the
  // personality title the advance awards (kept as its own keepsake).
  // Pets adopted before milestones existed simply earn theirs at their
  // next advance — nothing is backfilled and nothing errors.
  const stage = stageOf(pet.adoptedAt, now, pet.speciesId);
  if (stage !== pet.recordedStage) {
    const fromLabel = pet.recordedStage === "baby" ? "幼崽期" : "少年期";
    pet.recordedStage = stage;
    const label = stage === "juvenile" ? "少年期" : "成年期";
    const stageTitle = stage === "juvenile" ? "小小少年" : "稳重的大孩子";
    const award = titleFor(pet);
    pet.title = { id: award.id, reason: award.reason, at: now };
    const titleName = TITLES.find((t) => t.id === award.id)?.name ?? "全能小伙伴";
    // The home screen plays its one-off "长大啦" celebration (spin,
    // stars, bubble) from this flag; it stays up until the client has
    // shown it once and dismisses it — never repeated on later opens.
    save.pendingStageUp = { stage, titleName };
    recordMilestone(
      save, now, `stage-${stage}`, `长大啦 · 进入${label}`,
      `${pet.name}从${fromLabel}长进${label}啦，个头悄悄窜了一截，眼睛里还是小时候的亮光。新阶段称号：「${stageTitle}」，还获得了成长称号「${titleName}」。`,
      30,
    );
    album(save, now, `长大啦，获得称号「${titleName}」`, award.reason, "title");
  }

  // Intimacy level milestones: one golden entry per level gained, each
  // with its own "why you grew closer" line and a small coin reward.
  let leveledUp = false;
  const level = intimacyLevel(pet.intimacyXp);
  if (level > pet.recordedLevel) {
    leveledUp = true;
    for (let lv = pet.recordedLevel + 1; lv <= level; lv++) {
      save.coins += 10;
      milestone(
        save, now, `亲密度 Lv${lv}`,
        `${LEVEL_REASONS[lv] ?? `你和${pet.name}的心又靠近了一点。`}（里程碑小奖励：+10 骨头币）`,
      );
    }
    pet.recordedLevel = level;
  }

  // Days-together milestones (7 / 30 / 100 / 365). At most one node is
  // written per settle: a node reached today is celebrated as-is, and a
  // node an older save already passed is written once, gently, as a
  // 「迟来的纪念」 — catch-up without a flood of entries.
  let dayMilestone = false;
  const days = Math.floor((now - pet.adoptedAt) / 86400000) + 1;
  for (const def of DAY_MILESTONES) {
    if (days >= def.days && !pet.recordedDays.includes(def.days)) {
      pet.recordedDays.push(def.days);
      dayMilestone = true;
      save.coins += def.coins;
      if (days > def.days) {
        milestone(
          save, now, `迟来的纪念 · ${def.title}`,
          `这份纪念来得稍晚了一点——你们相伴的日子早就超过 ${def.days} 天啦。迟到没关系，陪伴的每一天都算数。（里程碑小奖励：+${def.coins} 骨头币）`,
        );
      } else {
        milestone(
          save, now, `陪伴里程碑 · ${def.title}`,
          `${def.text}（里程碑小奖励：+${def.coins} 骨头币）`,
        );
      }
      break;
    }
  }

  // Diary: at most one entry per Shanghai calendar day, written on the
  // day's first settle. Conditional angles join the eligible pool only
  // when their moment is real — "chosen" on anniversary / milestone /
  // level-up days, "heal" when a need is genuinely low — and the pick
  // rotates through the pool without repeating until every eligible
  // entry has been used once.
  if (save.lastDiaryDate !== today) {
    const mdFmt = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Shanghai", month: "2-digit", day: "2-digit",
    });
    const isAnniversary = days > 1
      && mdFmt.format(new Date(pet.adoptedAt)) === mdFmt.format(new Date(now));
    const specialDay = leveledUp || dayMilestone || isAnniversary;
    const lowNow = [pet.hunger, pet.mood, pet.clean, pet.energy].some((v) => v < 35);
    const eligible = DIARY_ENTRIES.filter((e) =>
      !e.when || (e.when === "special" && specialDay) || (e.when === "low" && lowNow));
    if (!save.diarySeen) save.diarySeen = [];
    let pool = eligible.filter((e) => !save.diarySeen.includes(e.id));
    if (pool.length === 0) {
      // The eligible pool has gone full circle — start a fresh cycle,
      // forgetting only the entries that are eligible today.
      save.diarySeen = save.diarySeen.filter((id) => !eligible.some((e) => e.id === id));
      pool = eligible;
    }
    if (pool.length > 0) {
      const entry = pick(pool, Math.floor(now / 86400000));
      save.diarySeen.push(entry.id);
      save.lastDiaryDate = today;
      save.lastDiaryAt = now;
      save.diary.unshift({ id: uid("dia"), at: now, text: entry.text });
      if (save.diary.length > 60) save.diary.length = 60;
      // A fresh diary entry also counts toward a "diary" weekly goal.
      bumpWeekly(save, "diary", now);
    }
  }

  // Special days: the pet's birthday (chosen at adoption, or the
  // adoption month-day when none was chosen) and the adoption
  // anniversary. On the day itself, settle() raises a one-shot
  // celebration for the home screen, presses the never-sold party
  // crown into the pet's wardrobe, and writes a golden album page.
  // Once per year per kind — the key remembers, so reopening the game
  // all day never replays it.
  {
    const mdFmt = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Shanghai", month: "2-digit", day: "2-digit",
    });
    const todayMd = mdFmt.format(new Date(now)).replace("/", "-");
    const adoptedMd = mdFmt.format(new Date(pet.adoptedAt)).replace("/", "-");
    // Full calendar years together: when the month-day matches, the
    // Shanghai year difference IS the anniversary count (a raw
    // 365.25-day divisor would miss the day itself by a day).
    const yearFmt = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Shanghai", year: "numeric" });
    const years = Number(yearFmt.format(new Date(now))) - Number(yearFmt.format(new Date(pet.adoptedAt)));
    const birthdayMd = pet.birthday ?? adoptedMd;
    let kind: "birthday" | "anniversary" | null = null;
    if (todayMd === adoptedMd && years >= 1) kind = "anniversary";
    else if (todayMd === birthdayMd && birthdayMd !== adoptedMd) kind = "birthday";
    if (kind) {
      const key = `${today.slice(0, 4)}:${kind}`;
      if (save.lastCelebrationKey !== key && !save.pendingCelebration) {
        save.lastCelebrationKey = key;
        save.pendingCelebration = { kind };
        if (!save.ownedDecor.includes("party-hat")) save.ownedDecor.push("party-hat");
        if (kind === "anniversary") {
          milestone(
            save, now, `领养纪念日 · 陪伴满 ${years} 年啦`,
            `去年的今天，${pet.name}住进了小窝。一年又一年，日子过成了纪念日——小寿星的「派对小皇冠」已经悄悄放进衣柜啦，今天记得给它戴上。`,
          );
        } else {
          milestone(
            save, now, `生日快乐 · ${pet.name}的生日`,
            `今天是${pet.name}的生日！小窝挂上了彩带，蛋糕也准备好了，还有一顶只在特别的日子才出现的「派对小皇冠」，已经放进它的衣柜里啦。`,
          );
        }
      }
    }
  }

  // A small cold, now and then: on a day-seeded gentle roll (about one
  // day in ten, never in the first two days together, never within
  // three days of the last recovery, at most one start per day), the
  // pet wakes up sniffly. It changes NO stat and blocks nothing — it
  // only asks for warm water and a tiny pill, and then it is better.
  if (!pet.sick && (save.lastSickDate ?? null) !== today) {
    const daysTogetherNow = Math.floor((now - pet.adoptedAt) / 86400000) + 1;
    const sinceRecovery = now - (pet.lastSickEndAt ?? 0);
    if (daysTogetherNow >= 3 && sinceRecovery > 3 * 86400000) {
      const roll = ((Math.floor(now / 86400000) * 1103515245 + 67890) % 1000) / 1000;
      if (roll < 0.10) {
        pet.sick = { since: now, watered: false, pilled: false };
        save.lastSickDate = today;
      }
    }
  }

  save.lastSeenAt = now;
}

export function bumpTask(save: SaveData, taskId: string, by = 1): void {
  const def = DAILY_TASKS.find((t) => t.id === taskId);
  if (!def) return;
  const cur = save.daily.progress[taskId] ?? 0;
  save.daily.progress[taskId] = Math.min(def.target, cur + by);
}

export function firstTime(save: SaveData, key: string, at: number, title: string, text: string): void {
  const pet = save.pet;
  if (!pet || pet.firsts[key]) return;
  pet.firsts[key] = true;
  album(save, at, title, text, "first");
}

// ---------- Milestones (纪念册里程碑) ----------
//
// Golden album entries (kind "milestone") for the moments worth framing:
// days together, growth-stage advances, intimacy level-ups and little
// game achievements. Every milestone also carries a small celebration
// reward — a few bone coins, always noted in the entry text. Rewards
// only: milestones never gate, lock or punish anything.
//
// Old saves never backfill: a node is written when its condition is
// next met. A days-node that was already passed is written once, gently
// labelled 「迟来的纪念」, and at most one such late node is written per
// settle so a returning player is never flooded.

export interface DayMilestoneDef { days: number; title: string; text: string; coins: number }

export const DAY_MILESTONES: DayMilestoneDef[] = [
  { days: 7, title: "一周啦", coins: 20, text: "一周啦。从第一天的有点陌生，到现在的心有灵犀——七天，你们已经攒下好多小故事了。" },
  { days: 30, title: "满月啦", coins: 50, text: "满月啦。一个月的日子，被吃饭、玩耍和抱抱填得满满当当，这就是最踏实的幸福。" },
  { days: 100, title: "一百天啦", coins: 100, text: "一百天啦！一百个日夜，它从没缺席过你的生活，你也一样。这份陪伴，值得好好纪念。" },
  { days: 365, title: "一周年啦", coins: 200, text: "一周年啦！整整一年，四季都走过了一遍。谢谢你们，把彼此的每一天都过成了纪念日。" },
];

/** Warm "why you grew closer" lines for intimacy level-up milestones,
 *  keyed by the level just reached (Lv2..Lv10). */
export const LEVEL_REASONS: Record<number, string> = {
  2: "因为你每天都来陪它，它已经把你的脚步声记在了心里。",
  3: "因为你总记得喂它吃饭、陪它玩耍，它看你的眼神越来越黏。",
  4: "因为你陪它洗过香香的澡、讲过睡前的话，它把你当成最亲的人。",
  5: "因为你们一起玩过好多游戏，它的快乐里，全是你的影子。",
  6: "因为你从没缺席过它的每一天，这份安心，比什么都珍贵。",
  7: "因为你的手心总是暖的，它一靠过来，心就安定了。",
  8: "因为你们的故事已经攒了厚厚一本，它最喜欢的那一页，写的是你。",
  9: "因为陪伴从来不是一阵子，你们早就把彼此放进了一辈子里。",
  10: "因为你用每一天告诉它：被爱，是最平常也最了不起的事。你们的心，贴得紧紧的啦。",
};

/** Writes a golden milestone entry (kind "milestone") to the album. */
function milestone(save: SaveData, at: number, title: string, text: string): void {
  album(save, at, title, text, "milestone");
}

/**
 * Records a one-off milestone by id: writes the golden entry and grants
 * the small coin reward the first time only. Returns true when it fired.
 * Used for stage advances and game achievements, whose dedupe lives in
 * `pet.milestones` — older saves simply record each node the next time
 * its condition is met, never retroactively.
 */
export function recordMilestone(
  save: SaveData, now: number, id: string, title: string, text: string, coins: number,
): boolean {
  const pet = save.pet;
  if (!pet) return false;
  if (!pet.milestones) pet.milestones = [];
  if (pet.milestones.includes(id)) return false;
  pet.milestones.push(id);
  if (coins > 0) save.coins += coins;
  milestone(save, now, title, `${text}（里程碑小奖励：+${coins} 骨头币）`);
  return true;
}

// ---------- Mini-game achievements & the gentle daily coin cap ----------
//
// Game achievements are milestones too: the first game ever, a strong
// catch round, a 50-pounce teaser round, a flawless cups run, and the
// third play of any one game. Each fires exactly once, ever.
//
// The daily cap is deliberately generous — 200 bone coins a day from
// mini-games (about five perfect rounds). Reaching it never blocks
// play: games still settle, still grant a little intimacy (+2), and the
// warm cap line is shown only the first time the cap is touched that
// day. Only coins are capped — companionship never is.

export const GAME_DAILY_COIN_CAP = 200;
export const GAME_NAMES: Record<string, string> = { catch: "接零食", teaser: "逗宠棒", cups: "找零食", ball: "接球大赛" };

/**
 * Applies the daily game-coin cap to one finished game's raw coin
 * reward and books it into today's ledger (Asia/Shanghai day). Returns
 * the coins actually granted, the intimacy this game grants (+5
 * normally, +2 once today's coins are full), and whether this settle is
 * the day's first touch of the cap (the client shows the gentle line
 * only then).
 */
export function gameCoinReward(
  save: SaveData, rawCoins: number, now: number,
): { coins: number; intimacy: number; capNotice: boolean } {
  const today = shanghaiDate(now);
  if (!save.gameDay || save.gameDay.date !== today) {
    save.gameDay = { date: today, coins: 0, capNotified: false };
  }
  const gd = save.gameDay;
  const room = Math.max(0, GAME_DAILY_COIN_CAP - gd.coins);
  const coins = Math.min(rawCoins, room);
  const intimacy = room === 0 ? 2 : 5;
  gd.coins += coins;
  let capNotice = false;
  if (gd.coins >= GAME_DAILY_COIN_CAP && !gd.capNotified) {
    gd.capNotified = true;
    capNotice = true;
  }
  return { coins, intimacy, capNotice };
}

/**
 * Records one finished mini-game in the pet's lifetime game record and
 * fires any game-achievement milestones it earns (each exactly once).
 * Call AFTER pet.counts.games has been incremented for this game.
 * Returns the titles of the milestones that fired, for the result
 * screen. Milestone coins are granted inside recordMilestone.
 */
export function recordGameMilestones(
  save: SaveData, game: string, score: number, wrongs: number | null, now: number,
): string[] {
  const pet = save.pet;
  if (!pet) return [];
  if (!pet.gameRecords) pet.gameRecords = {};
  const rec = pet.gameRecords[game] ?? { plays: 0, best: 0 };
  rec.plays += 1;
  rec.best = Math.max(rec.best, score);
  pet.gameRecords[game] = rec;
  const fired: string[] = [];
  const fire = (id: string, title: string, text: string) => {
    if (recordMilestone(save, now, id, title, text.replaceAll("{name}", pet.name), 15)) {
      fired.push(title);
    }
  };
  if (pet.counts.games === 1) {
    fire("game-first", "第一次玩小游戏", "第一次和{name}一起玩游戏！它认真得不得了，眼睛追着你的手转，快乐得尾巴都停不下来。");
  }
  if (game === "catch" && score >= 30) {
    fire("catch-30", "接零食 · 小高手", "接零食单局拿下 30+ 分！{name}的眼睛快得像小雷达，一颗零食都没放过。");
  }
  if (game === "teaser" && score >= 50) {
    fire("teaser-50", "逗宠棒 · 扑中 50 次", "逗宠棒单局扑中 50+ 次！{name}扑得满头大汗，快乐得停不下来。");
  }
  if (game === "cups" && score >= 3 && wrongs === 0) {
    fire("cups-perfect", "找零食 · 全对", "找零食一次都没猜错，全对！{name}的小鼻子，就是最厉害的寻宝仪。");
  }
  if (game === "ball" && score >= 20) {
    fire("ball-20", "接球大赛 · 眼疾手快", "接球大赛单局接住 20+ 个球！{name}的眼睛追着球跑，连击连得像一串小鞭炮。");
  }
  if (rec.plays >= 3) {
    const gameName = GAME_NAMES[game] ?? "小游戏";
    fire(`plays3-${game}`, `${gameName} · 玩满三次`, `${gameName}已经陪{name}玩满 3 次啦——这个游戏，慢慢成了你们的小传统。`);
  }
  return fired;
}

// ---------- Weekly gentle goals (每周小目标) ----------
//
// One soft little goal per week, rolled every Monday 00:00
// (Asia/Shanghai) in settle(). The pool has sixteen goals; the rotation
// never repeats a goal while it sits in the recent-history window, so
// eight consecutive weeks always see eight different goals. Progress
// is shown lightly on the home and tasks screens — no countdown, no
// nagging. Finishing a goal grants its memory keepsake into the finds
// album's 「每周回忆」 section plus a golden album note; a repeat
// keepsake converts to intimacy +2 instead of taking a second cell
// (the same duplicate rule as visitor trinkets). An unfinished goal
// lapses silently on Monday — no failure copy, ever.

export type WeeklyKind =
  | "window" | "feedKinds" | "visitor" | "gameKinds" | "outfit"
  | "sleep" | "find" | "diary" | "bath" | "pet"
  | "brush" | "walk" | "story";

export interface WeeklyGoalDef {
  id: string;
  kind: WeeklyKind;
  name: string;
  /** Progress line shown on the cards; "{name}" is the pet's name. */
  desc: string;
  target: number;
  memoryId: string;
}

export const WEEKLY_GOALS: WeeklyGoalDef[] = [
  { id: "w-window", kind: "window", name: "窗边的约会", desc: "和{name}一起看 3 次窗外", target: 3, memoryId: "mem-cloud" },
  { id: "w-feed", kind: "feedKinds", name: "尝新小食光", desc: "给{name}喂 3 种不一样的零食", target: 3, memoryId: "mem-plate" },
  { id: "w-visitor", kind: "visitor", name: "老朋友你好", desc: "和来串门的访客打 1 次招呼", target: 1, memoryId: "mem-letter" },
  { id: "w-games", kind: "gameKinds", name: "花样玩耍日", desc: "陪{name}玩 2 种不一样的小游戏", target: 2, memoryId: "mem-ball" },
  { id: "w-outfit", kind: "outfit", name: "今日造型师", desc: "给{name}换 1 次装扮", target: 1, memoryId: "mem-ribbon" },
  { id: "w-sleep", kind: "sleep", name: "好梦计划", desc: "哄{name}睡 1 个好觉", target: 1, memoryId: "mem-moon" },
  { id: "w-find", kind: "find", name: "寻宝小分队", desc: "陪{name}收集 1 件小发现", target: 1, memoryId: "mem-shell" },
  { id: "w-diary", kind: "diary", name: "日记小角落", desc: "等{name}写满 3 篇日记", target: 3, memoryId: "mem-diary" },
  { id: "w-bath", kind: "bath", name: "泡泡浴时光", desc: "给{name}洗 2 次香香澡", target: 2, memoryId: "mem-bubble" },
  { id: "w-pet", kind: "pet", name: "摸摸头时光", desc: "摸摸{name} 10 次", target: 10, memoryId: "mem-pawprint" },
  { id: "w-brush", kind: "brush", name: "梳毛小时光", desc: "给{name}梳 2 次毛，梳得顺顺的", target: 2, memoryId: "mem-furcloud" },
  { id: "w-walk", kind: "walk", name: "公园漫步日", desc: "带{name}去公园散 2 次步", target: 2, memoryId: "mem-walkleaf" },
  { id: "w-story", kind: "story", name: "睡前故事会", desc: "给{name}讲 2 个睡前小故事", target: 2, memoryId: "mem-storybook" },
  { id: "w-sleep2", kind: "sleep", name: "好梦连连", desc: "哄{name}睡 3 个好觉", target: 3, memoryId: "mem-dreamstar" },
  { id: "w-feed2", kind: "feedKinds", name: "零食大巡游", desc: "给{name}喂 5 种不一样的零食", target: 5, memoryId: "mem-menu" },
  { id: "w-window2", kind: "window", name: "云朵观察员", desc: "和{name}一起看 5 次窗外", target: 5, memoryId: "mem-raindrop" },
];

/** The memory keepsakes weekly goals grant — the finds album's
 *  「每周回忆」 section. One per goal, in the same order. */
export const WEEKLY_MEMORIES: TreasureDef[] = [
  { id: "mem-cloud", name: "窗外的小云朵", icon: "cloud", origin: "和{name}一起看窗外时，有一朵云停了好久好久，像在陪你们一起发呆。把它收进图鉴，晴天雨天都能想起那个午后。" },
  { id: "mem-plate", name: "三种零食的空盘子", icon: "plate", origin: "三种零食都吃得干干净净，空盘子亮晶晶的——{name}用行动投了票：都好吃！" },
  { id: "mem-letter", name: "访客的回礼信", icon: "letter2", origin: "访客回去后托咕咕捎来的回礼信，字歪歪扭扭的，写着：下次还要来你们家玩。" },
  { id: "mem-ball", name: "玩累的小皮球", icon: "ball", origin: "陪{name}玩到滚不动的小皮球，上面还沾着一点点快乐的灰尘。" },
  { id: "mem-ribbon", name: "换下来的小丝带", icon: "ribbon", origin: "给{name}换装扮时留下的小丝带，它说：下次还要打扮得漂漂亮亮的。" },
  { id: "mem-moon", name: "一弯小月亮", icon: "moon2", origin: "{name}睡了个好觉，梦里摘下一弯小月亮，醒来送给你，说：晚安要分你一半。" },
  { id: "mem-shell", name: "寻宝的小贝壳", icon: "shell2", origin: "寻宝路上找到的小贝壳，贴在耳朵上，能听见{name}快乐的呼噜声。" },
  { id: "mem-diary", name: "日记本的书签", icon: "bookmark2", origin: "{name}写日记时用的小书签，夹在哪一页，哪一页就都是你们的故事。" },
  { id: "mem-bubble", name: "香香的泡泡", icon: "bubble", origin: "洗澡时最大最圆的那颗泡泡，被{name}小心地留了下来，阳光下是彩虹色的。" },
  { id: "mem-pawprint", name: "一枚小爪印", icon: "pawprint2", origin: "摸摸头摸到第十下时，{name}把小爪子按在你手心里，留下这枚软软的印章。" },
  { id: "mem-furcloud", name: "一团云朵毛", icon: "furcloud", origin: "给{name}梳毛时攒下的一团软毛，蓬蓬的像一朵小云，捏一捏，心里也跟着软软的。" },
  { id: "mem-walkleaf", name: "散步捡到的叶子", icon: "walkleaf", origin: "去公园散步时，{name}在落叶堆里挑中了这一片，叼回来放在你鞋边：这个季节，送你啦。" },
  { id: "mem-storybook", name: "一本故事小册子", icon: "storybook", origin: "讲过的睡前故事都记在这本小册子里，{name}最喜欢的那一篇，书角都听卷了。" },
  { id: "mem-dreamstar", name: "梦里的小星星", icon: "dreamstar", origin: "连做好梦的日子里，{name}从梦里带回一颗小星星，亮晶晶的，说要挂在你们的小窝里。" },
  { id: "mem-menu", name: "一张小食光菜单", icon: "snackmenu", origin: "五种零食都尝过啦，这是{name}亲爪盖章的小菜单：每一道，都是五星好评。" },
  { id: "mem-raindrop", name: "窗上的一滴小雨", icon: "raindrop", origin: "一起看窗外那天，玻璃上有一滴小雨慢慢滑下来，{name}用鼻尖追着它看了好久好久。" },
];

/** The Asia/Shanghai week key: the Monday (YYYY-MM-DD) of the week
 *  containing `now`. Weeks roll at Monday 00:00 Shanghai time. */
export function shanghaiWeekKey(now: number): string {
  const [y = 1970, m = 1, d = 1] = shanghaiDate(now).split("-").map(Number);
  const utc = Date.UTC(y, m - 1, d);
  const dow = new Date(utc).getUTCDay(); // 0 = Sunday
  const monday = utc - ((dow + 6) % 7) * 86400000;
  const md = new Date(monday);
  const mm = `${md.getUTCMonth() + 1}`.padStart(2, "0");
  const dd = `${md.getUTCDate()}`.padStart(2, "0");
  return `${md.getUTCFullYear()}-${mm}-${dd}`;
}

/**
 * Picks the goal for a week: deterministic per week key, and never a
 * goal that appears in the recent history window (the last 7 handed
 * out), so any 8 consecutive weeks are all different.
 */
export function pickWeeklyGoal(weekKey: string, history: string[]): string {
  const recent = history.slice(-7);
  let candidates = WEEKLY_GOALS.filter((g) => !recent.includes(g.id));
  if (candidates.length === 0) candidates = WEEKLY_GOALS;
  let hash = 0;
  for (const ch of weekKey) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return (candidates[hash % candidates.length] as WeeklyGoalDef).id;
}

/** Rolls the weekly goal for the current week when the stored one is
 *  stale (or missing, on older saves). The outgoing goal — finished or
 *  not — is simply remembered in the rotation history; an unfinished
 *  one lapses without a word. Called from settle(). */
function rollWeeklyGoal(save: SaveData, now: number): void {
  const wk = shanghaiWeekKey(now);
  if (!save.weeklyGoalHistory) save.weeklyGoalHistory = [];
  const cur = save.weekly;
  if (cur && cur.weekKey === wk) return;
  if (cur && cur.weekKey < wk) {
    save.weeklyGoalHistory.push(cur.goalId);
    if (save.weeklyGoalHistory.length > 12) {
      save.weeklyGoalHistory = save.weeklyGoalHistory.slice(-12);
    }
  }
  const goalId = pickWeeklyGoal(wk, save.weeklyGoalHistory);
  save.weekly = { weekKey: wk, goalId, progress: 0, seen: [], done: false };
}

/** Grants a completed goal's memory keepsake (or the +2 intimacy
 *  duplicate conversion) and writes the album note + one-shot line. */
function completeWeeklyGoal(save: SaveData, def: WeeklyGoalDef, now: number): void {
  const pet = save.pet;
  if (!pet) return;
  const mem = WEEKLY_MEMORIES.find((t) => t.id === def.memoryId) as TreasureDef;
  if (!save.finds) save.finds = {};
  let message: string;
  if (save.finds[mem.id]) {
    pet.intimacyXp += 2;
    message = `本周小目标完成啦！「${mem.name}」图鉴里已经有一件啦，这份心意变成了亲密度 +2。`;
  } else {
    save.finds[mem.id] = { firstAt: now, count: 1 };
    firstTime(
      save, "find", now, "第一次收到小发现",
      `${pet.name} 第一次把找到的小宝贝郑重地送给你，眼睛亮晶晶的，像在说：这个，给你。`,
    );
    message = `本周小目标完成啦！回忆物品「${mem.name}」收进图鉴的「每周回忆」里啦。`;
  }
  album(
    save, now, `本周小目标 · ${def.name}`,
    `${def.desc.replaceAll("{name}", pet.name)}——完成啦！${message}`,
    "weekly",
  );
  save.pendingWeeklyDone = message;
}

/**
 * Advances the current weekly goal when an event of `kind` happens.
 * Distinct-kinds goals (feedKinds / gameKinds) count each `distinctKey`
 * once. A no-op when there is no goal, the goal is done, or the kind
 * doesn't match. On completion the memory keepsake is granted at once.
 */
export function bumpWeekly(
  save: SaveData, kind: WeeklyKind, now: number, distinctKey?: string,
): void {
  const w = save.weekly;
  const pet = save.pet;
  if (!w || !pet || w.done) return;
  const def = WEEKLY_GOALS.find((g) => g.id === w.goalId);
  if (!def || def.kind !== kind) return;
  if (kind === "feedKinds" || kind === "gameKinds") {
    if (!distinctKey || w.seen.includes(distinctKey)) return;
    w.seen.push(distinctKey);
    w.progress = w.seen.length;
  } else {
    w.progress += 1;
  }
  if (w.progress >= def.target) {
    w.progress = def.target;
    w.done = true;
    completeWeeklyGoal(save, def, now);
  }
}

// ---------- Daily wishes （宠物心声） ----------
//
// Every Shanghai day the pet has one small wish of its own — a snack it
// fancies, a brushing, a game, a walk in the park. The wish is rolled
// deterministically from the date in settle(), shown on the home
// screen's 心声 card, and fulfilled by simply doing that everyday thing
// (the matching action calls fulfillWish). Fulfilling grants a little
// extra intimacy (+4, temperament-scaled), 10 bone coins, and an album
// keepsake 「实现心愿」. An unfulfilled wish is never mentioned again —
// tomorrow brings a new one, and nothing is ever lost or owed.

export type WishKind =
  | "food" | "brush" | "pet" | "play" | "bath"
  | "walk" | "window" | "special" | "sleep";

export interface WishSave { date: string; kind: WishKind; foodId: string | null; done: boolean }

/** Kinds whose fulfilment is a species-unique interaction; only pets
 *  with such an interaction can wish for it. */
const SPECIAL_WISH_KINDS: SpeciesKind[] = ["duck", "turtle", "goldfish", "chinchilla"];

function wishPool(save: SaveData): WishKind[] {
  const pool: WishKind[] = ["pet", "play", "bath", "walk", "window", "sleep", "brush", "food"];
  const kind = speciesKindOf(save.pet);
  if (kind && SPECIAL_WISH_KINDS.includes(kind)) pool.push("special");
  return pool;
}

/** Rolls today's wish when the stored one is stale (or missing, on
 *  older saves). Deterministic per Shanghai date, so reopening the
 *  page never re-rolls; the food wish rotates through the shop's
 *  ordinary snacks, landing on the pet's own favourite about a third
 *  of the time. Called from settle(). */
export function rollWish(save: SaveData, now: number): void {
  const pet = save.pet;
  if (!pet) return;
  const today = shanghaiDate(now);
  if (save.wish && save.wish.date === today) return;
  let hash = 0;
  for (const ch of today) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  hash = (hash + pet.adoptedAt) >>> 0;
  const pool = wishPool(save);
  const kind = pool[hash % pool.length] as WishKind;
  let foodId: string | null = null;
  if (kind === "food") {
    const species = SPECIES.find((s) => s.id === pet.speciesId);
    const foods = FOODS.filter((f) => !f.giftOnly);
    foodId = hash % 3 === 0 && species
      ? species.favFood
      : (foods[Math.floor(hash / 7) % foods.length] as FoodDef).id;
  }
  save.wish = { date: today, kind, foodId, done: false };
}

/** The wish in the pet's own words, for the home screen's 心声 card. */
export function wishLabel(wish: WishSave, pet: PetSave): string {
  const kind = speciesKindOf(pet);
  switch (wish.kind) {
    case "food": {
      const food = FOODS.find((f) => f.id === wish.foodId);
      return `今天好想吃一口${food ? food.name : "好吃的"}呀，闻到香味我就会跑过来。`;
    }
    case "brush": return "毛毛有点乱啦，想被你拿小梳子慢慢梳一梳，梳得顺顺的。";
    case "pet": return "想被你摸摸头，再挠挠下巴——就一小会儿，好不好？";
    case "play": return "今天想和你玩一局游戏！输赢不重要，我就想追着你跑。";
    case "bath":
      return kind === "chinchilla"
        ? "想在火山灰沙盆里滚一滚，把毛滚得蓬蓬松松。"
        : kind === "goldfish"
          ? "想换一缸清清亮亮的水，在新水里游两圈给你看。"
          : "想洗个香香的泡泡澡，洗完钻进你怀里。";
    case "walk": return "想去小公园走一走，闻闻风里的味道，说不定能遇见朋友。";
    case "window": return "想和你一起看看窗外——云也好，雨也好，有你陪着就好。";
    case "sleep": return "玩累了的时候，想被你哄着睡一个香香的午觉。";
    case "special":
      return kind === "duck" ? "想去小水盆里游泳！扑腾扑腾，快乐会冒泡的。"
        : kind === "turtle" ? "想趴在窗台上晒晒太阳，把壳晒得暖暖的。"
          : kind === "goldfish" ? "想你轻轻敲敲鱼缸，我游过来碰碰你的指尖。"
            : "想在沙盆里打个滚，把自己滚成一朵蓬松的云。";
  }
}

/** A short name for the fulfilled wish, used in the album title. */
export function wishShort(wish: WishSave, pet: PetSave): string {
  switch (wish.kind) {
    case "food": return `吃到${FOODS.find((f) => f.id === wish.foodId)?.name ?? "心心念念的零食"}`;
    case "brush": return "梳梳毛";
    case "pet": return "摸摸头";
    case "play": return "一起玩游戏";
    case "bath": return speciesKindOf(pet) === "chinchilla" ? "滚沙浴" : speciesKindOf(pet) === "goldfish" ? "换清水" : "洗香香澡";
    case "walk": return "去公园散步";
    case "window": return "一起看窗外";
    case "sleep": return "睡个好觉";
    case "special": return "专属时光";
  }
}

export const WISH_REWARD_XP = 4;
export const WISH_REWARD_COINS = 10;

/**
 * Fulfils today's wish when the action just performed matches it.
 * Returns true when this call was the fulfilling one. Food wishes
 * match only their exact food; every other kind matches its action.
 * The reward lands immediately (intimacy + coins), the album gains a
 * 「实现心愿」 keepsake, and a one-shot celebration line waits for the
 * home screen. Called from the care/play actions in actions.ts.
 */
export function fulfillWish(
  save: SaveData, now: number, kind: WishKind, foodId?: string,
): boolean {
  const pet = save.pet;
  const w = save.wish;
  if (!pet || !w || w.done) return false;
  if (w.date !== shanghaiDate(now)) return false;
  if (w.kind !== kind) return false;
  if (kind === "food" && w.foodId !== (foodId ?? null)) return false;
  w.done = true;
  const xp = intimacyGain(pet, WISH_REWARD_XP);
  pet.intimacyXp += xp;
  save.coins += WISH_REWARD_COINS;
  const short = wishShort(w, pet);
  album(
    save, now, `实现心愿 · ${short}`,
    `${pet.name}今天的小心愿是「${wishLabel(w, pet)}」——你陪它实现啦。它开心得直蹭你，这一天因为这个小小的心愿，变得闪闪发亮。`,
    "wish",
  );
  save.pendingWishDone = `心愿实现啦！${pet.name}的「${short}」心愿完成了：亲密度 +${xp}，还收到了 ${WISH_REWARD_COINS} 骨头币的小奖励。`;
  return true;
}

// ---------- Achievement wall （成就墙） ----------
//
// The album's milestones grow into a proper achievement system: a
// fixed list of warm, reachable goals over the counters the game
// already keeps (days together, care counts, talents, finds, walks,
// visits, photos). Progress is computed from the live save — never
// stored — so the wall always tells the truth. settle() checks the
// list on every open: a newly completed achievement writes one golden
// album entry and raises a one-shot celebration for the home screen.
// Nothing here locks, expires or punishes; an unfinished achievement
// is simply a story still being written.

export interface AchievementDef {
  id: string;
  name: string;
  desc: string;
  target: number;
  /** Current progress read straight from the save. */
  measure: (save: SaveData, now: number) => number;
}

const totalVisits = (save: SaveData): number =>
  Object.values(save.visitorVisits ?? {}).reduce((a, b) => a + b, 0);

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: "days-7", name: "陪伴一周", desc: "陪伴彼此满 7 天", target: 7, measure: (s, now) => (s.pet ? Math.floor((now - s.pet.adoptedAt) / 86400000) + 1 : 0) },
  { id: "days-30", name: "满月之约", desc: "陪伴彼此满 30 天", target: 30, measure: (s, now) => (s.pet ? Math.floor((now - s.pet.adoptedAt) / 86400000) + 1 : 0) },
  { id: "days-100", name: "一百天的约定", desc: "陪伴彼此满 100 天", target: 100, measure: (s, now) => (s.pet ? Math.floor((now - s.pet.adoptedAt) / 86400000) + 1 : 0) },
  { id: "level-5", name: "心有灵犀", desc: "亲密度达到 Lv5", target: 5, measure: (s) => (s.pet ? intimacyLevel(s.pet.intimacyXp) : 0) },
  { id: "level-10", name: "命中注定", desc: "亲密度达到 Lv10", target: 10, measure: (s) => (s.pet ? intimacyLevel(s.pet.intimacyXp) : 0) },
  { id: "talents-1", name: "第一个才艺", desc: "学会第 1 个才艺", target: 1, measure: (s) => s.pet?.talents.length ?? 0 },
  { id: "talents-4", name: "小小明星", desc: "学会 4 个才艺", target: 4, measure: (s) => s.pet?.talents.length ?? 0 },
  { id: "finds-10", name: "寻宝收藏家", desc: "集齐 10 件不同的小发现", target: 10, measure: (s) => Object.keys(s.finds ?? {}).length },
  { id: "feeds-50", name: "干饭小分队", desc: "累计喂食 50 次", target: 50, measure: (s) => s.pet?.counts.feeds ?? 0 },
  { id: "pets-100", name: "手心里的春天", desc: "累计抚摸 100 次", target: 100, measure: (s) => s.pet?.counts.pets ?? 0 },
  { id: "games-20", name: "玩耍搭档", desc: "累计一起玩 20 局游戏", target: 20, measure: (s) => s.pet?.counts.games ?? 0 },
  { id: "baths-20", name: "香香俱乐部", desc: "累计洗澡/清洁 20 次", target: 20, measure: (s) => s.pet?.counts.baths ?? 0 },
  { id: "sleeps-10", name: "好梦守护者", desc: "累计哄睡 10 次", target: 10, measure: (s) => s.pet?.counts.sleeps ?? 0 },
  { id: "walks-10", name: "公园常客", desc: "累计出门散步 10 次", target: 10, measure: (s) => s.walkCount ?? 0 },
  { id: "visits-5", name: "好客之家", desc: "累计接待访客 5 次", target: 5, measure: (s) => totalVisits(s) },
  { id: "photos-5", name: "专属摄影师", desc: "给它拍满 5 张照片", target: 5, measure: (s) => s.album.filter((a) => a.kind === "photo").length },
  { id: "adult", name: "长大成人", desc: "陪它长大到成年期", target: 1, measure: (s, now) => (s.pet && stageOf(s.pet.adoptedAt, now, s.pet.speciesId) === "adult" ? 1 : 0) },
];

export interface AchievementStatus {
  id: string; name: string; desc: string;
  current: number; target: number; done: boolean;
}

/** The wall as the UI shows it: live progress for every achievement. */
export function achievementStatus(save: SaveData, now: number): AchievementStatus[] {
  return ACHIEVEMENTS.map((d) => {
    const current = Math.min(d.target, Math.max(0, Math.floor(d.measure(save, now))));
    return { id: d.id, name: d.name, desc: d.desc, current, target: d.target, done: current >= d.target };
  });
}

/**
 * Celebrates any achievement completed since the last check: one
 * golden album entry each, and the newest name waits in
 * pendingAchievement for the home screen's celebration toast. An
 * achievement is recorded exactly once (achievementsDone); the very
 * first check on a veteran save records silently — the wall shows the
 * progress, but no flood of stale celebrations.
 */
export function checkAchievements(save: SaveData, now: number): void {
  const pet = save.pet;
  if (!pet) return;
  if (!save.achievementsDone) {
    // First-ever check on this save: adopt the current truth quietly.
    save.achievementsDone = ACHIEVEMENTS
      .filter((d) => d.measure(save, now) >= d.target)
      .map((d) => d.id);
    return;
  }
  for (const def of ACHIEVEMENTS) {
    if (save.achievementsDone.includes(def.id)) continue;
    if (def.measure(save, now) < def.target) continue;
    save.achievementsDone.push(def.id);
    album(
      save, now, `成就达成 · ${def.name}`,
      `${def.desc}——做到啦！${pet.name}把这枚小小的勋章别在心里最显眼的地方：这是你们一起走出来的故事。`,
      "achievement",
    );
    save.pendingAchievement = def.name;
  }
}
