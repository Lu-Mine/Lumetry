export interface SearchableCatalogItem {
  id: string;
  name: string;
  label: string;
  summary: string;
  note?: string;
  keywords: readonly string[];
  useCases: readonly string[];
}

export interface SearchMatch<T extends SearchableCatalogItem = SearchableCatalogItem> {
  item: T;
  score: number;
}

/**
 * Phrases commonly wrapped around a user's real intent in natural Chinese queries
 * (e.g. "我要一个弹出提示的组件" -> "弹出提示").
 */
const NATURAL_FILLER_PATTERNS: readonly RegExp[] = [
  /的组件|组件|控件|元素|模块|样式|效果|功能|交互/g,
  /有没有|能不能|可不可以|想要一个|想做一个|我要一个|我需要一个|帮我找一个|帮我找|给我找|请问|怎么实现|怎么做|怎么写|如何实现|如何做/g,
  /想要|想做|我要|需要|用于|用来|支持|可以|能够|那种|就是|一个|这个|那个|什么|哪里|怎么|如何/g,
  /[的是了吗呢啊呀吧嘛]/g,
];

/**
 * Bidirectional synonym / intent clusters so everyday phrasing maps cleanly
 * to component concepts (e.g. "弹出提示" <-> "toast" <-> "轻提示").
 */
const SYNONYM_GROUPS: readonly (readonly string[])[] = [
  [
    "弹出提示",
    "弹窗提示",
    "轻提示",
    "消息提示",
    "通知提示",
    "顶部提示",
    "底部提示",
    "浮窗提示",
    "飘窗",
    "自动消失",
    "操作反馈",
    "成功提示",
    "失败提示",
    "撤销提示",
    "后悔药",
    "toast",
    "snackbar",
    "notification",
    "notice",
    "alert",
  ],
  [
    "悬停提示",
    "文字提示",
    "气泡提示",
    "鼠标悬停",
    "鼠标移上去",
    "移上去",
    "放上去",
    "划过",
    "悬浮说明",
    "说明文字",
    "小提示",
    "tooltip",
    "hover",
    "hint",
    "tip",
  ],
  [
    "弹窗",
    "弹框",
    "弹出框",
    "模态框",
    "对话框",
    "确认框",
    "二次确认",
    "三次确认",
    "删除确认",
    "危险确认",
    "底部抽屉",
    "抽屉",
    "半屏弹窗",
    "dialog",
    "modal",
    "drawer",
    "sheet",
    "confirm",
  ],
  [
    "浮层",
    "弹出层",
    "气泡框",
    "气泡卡片",
    "点击弹出",
    "弹出面板",
    "popover",
    "floating",
    "popup",
  ],
  [
    "划词",
    "划选",
    "选中文本",
    "选中文字",
    "选区菜单",
    "高亮菜单",
    "摘录",
    "selection",
    "highlight",
  ],
  [
    "新手引导",
    "漫游引导",
    "漫游",
    "分步引导",
    "功能引导",
    "导览",
    "教程",
    "遮罩高亮",
    "tour",
    "onboarding",
    "walkthrough",
    "guide",
  ],
  [
    "验证码",
    "短信码",
    "动态码",
    "六位码",
    "邀请码",
    "口令",
    "otp",
    "pin",
    "2fa",
    "code",
  ],
  [
    "手机号",
    "手机号码",
    "电话号",
    "电话号码",
    "区号",
    "国际号码",
    "phone",
    "mobile",
    "tel",
  ],
  [
    "密码",
    "密码强度",
    "密码规则",
    "密码校验",
    "密码要求",
    "password",
    "checklist",
  ],
  [
    "表单",
    "表单校验",
    "字段校验",
    "错误提示",
    "报错提示",
    "行内提示",
    "验证",
    "field",
    "form",
    "validation",
    "error",
  ],
  [
    "输入框",
    "文本框",
    "单行输入",
    "搜索框",
    "聚光灯",
    "input",
    "text",
    "textbox",
  ],
  [
    "多行输入",
    "长文本",
    "文本域",
    "备注框",
    "留言框",
    "评论框",
    "textarea",
    "multiline",
  ],
  [
    "下拉选择",
    "下拉框",
    "选择框",
    "下拉菜单",
    "选择器",
    "select",
    "dropdown",
    "combobox",
    "picker",
  ],
  [
    "开关",
    "切换开关",
    "启用禁用",
    "开关按钮",
    "switch",
    "toggle",
    "boolean",
  ],
  [
    "按钮",
    "按键",
    "提交按钮",
    "主按钮",
    "次按钮",
    "操作按钮",
    "button",
    "btn",
    "cta",
  ],
  [
    "徽章",
    "标签",
    "状态标签",
    "角标",
    "胶囊",
    "badge",
    "tag",
    "pill",
    "chip",
  ],
  [
    "卡片",
    "面板",
    "容器",
    "板块",
    "card",
    "panel",
    "surface",
  ],
  [
    "标签页",
    "选项卡",
    "分段切换",
    "分段控制",
    "切换栏",
    "tabs",
    "tab",
    "segmented",
  ],
  [
    "折叠",
    "展开收起",
    "手风琴",
    "折叠面板",
    "折叠卡片",
    "collapsible",
    "accordion",
    "collapse",
  ],
  [
    "主题",
    "主题切换",
    "深色模式",
    "暗黑模式",
    "暗色模式",
    "夜间模式",
    "浅色模式",
    "明暗切换",
    "dark",
    "light",
    "theme",
  ],
  [
    "目录",
    "目录树",
    "侧边栏",
    "侧栏导航",
    "导航树",
    "大纲",
    "文章目录",
    "正文目录",
    "浮动目录",
    "锚点导航",
    "toc",
    "outline",
    "sidebar",
    "directory",
    "nav",
  ],
  [
    "滚动数字",
    "数字动画",
    "数字滚动",
    "跳动数字",
    "计数器",
    "金额滚动",
    "翻牌数字",
    "数字不抖",
    "sliding",
    "number",
    "counter",
    "ticker",
  ],
  [
    "动态词",
    "词槽",
    "文字切换",
    "文案切换",
    "轮播词",
    "word",
    "slot",
    "morph",
  ],
  [
    "停靠栏",
    "磁吸栏",
    "底部导航",
    "悬浮栏",
    "mac",
    "dock",
    "toolbar",
  ],
  [
    "径向菜单",
    "轮盘",
    "轮盘菜单",
    "右键菜单",
    "扇形菜单",
    "圆盘菜单",
    "radial",
    "pie",
    "wheel",
  ],
  [
    "光标",
    "鼠标样式",
    "自定义鼠标",
    "磁吸光标",
    "弹性光标",
    "cursor",
    "elastic",
    "magnetic",
  ],
  [
    "滚动条",
    "悬浮滚动条",
    "自定义滚动条",
    "隐藏滚动条",
    "scrollbar",
    "scroll",
  ],
  [
    "减弱动态",
    "动效降级",
    "关闭动画",
    "无障碍动效",
    "动效开关",
    "motion",
    "reduced",
  ],
  [
    "色彩",
    "颜色",
    "配色",
    "色板",
    "调色板",
    "语义变量",
    "换肤",
    "color",
    "token",
    "oklch",
    "css",
  ],
  [
    "排版",
    "字体",
    "行高",
    "圆角",
    "阴影",
    "缓动",
    "曲线",
    "动画时长",
    "typography",
    "font",
    "radius",
    "shadow",
    "easing",
    "duration",
  ],
  [
    "路由转场",
    "页面切换",
    "转场动画",
    "返回栈",
    "历史栈",
    "前进后退",
    "router",
    "scene",
    "history",
  ],
];

const CJK_RE = /[\u4e00-\u9fff]/;
const PUNCTUATION_RE = /[，。！？、；：""''（）()【】[\]《》<>·,.!?;:'"`~@#$%^&*+=|\\/{}]+/g;

// Precompute sorted vocabulary terms for greedy CJK phrase extraction
const VOCAB_TERMS: readonly string[] = (() => {
  const set = new Set<string>();
  for (const group of SYNONYM_GROUPS) {
    for (const term of group) {
      if (term.length >= 2) {
        set.add(term.toLowerCase());
      }
    }
  }
  return [...set].sort((a, b) => b.length - a.length);
})();

const SYNONYM_LOOKUP: ReadonlyMap<string, readonly string[]> = (() => {
  const map = new Map<string, Set<string>>();
  for (const group of SYNONYM_GROUPS) {
    const lowerGroup = group.map((t) => t.toLowerCase());
    for (const term of lowerGroup) {
      let bucket = map.get(term);
      if (!bucket) {
        bucket = new Set<string>();
        map.set(term, bucket);
      }
      for (const peer of lowerGroup) {
        if (peer !== term) {
          bucket.add(peer);
        }
      }
    }
  }
  const frozen = new Map<string, readonly string[]>();
  for (const [k, v] of map) {
    frozen.set(k, [...v]);
  }
  return frozen;
})();

function normalizeText(input: string): string {
  return input
    .normalize("NFKC")
    .toLowerCase()
    .replace(PUNCTUATION_RE, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function stripNaturalFillers(normalized: string): string {
  let result = normalized;
  for (const pattern of NATURAL_FILLER_PATTERNS) {
    result = result.replace(pattern, " ");
  }
  return result.replace(/\s+/g, " ").trim();
}

function extractIntentTokens(cleaned: string): string[] {
  if (!cleaned) return [];
  const tokens = new Set<string>();
  const parts = cleaned.split(" ").filter(Boolean);

  for (const part of parts) {
    // Extract ASCII / alphanumeric tokens (including CSS vars like --lm-bg)
    const asciiMatches = part.match(/[a-z0-9_-]+/g);
    if (asciiMatches) {
      for (const m of asciiMatches) {
        if (m.length >= 2 || /^\d+$/.test(m)) {
          tokens.add(m);
        }
      }
    }

    // Extract CJK segments
    const cjkMatches = part.match(/[\u4e00-\u9fff]+/g);
    if (cjkMatches) {
      for (const seg of cjkMatches) {
        if (seg.length <= 4) {
          tokens.add(seg);
        }

        // Match known domain vocabulary inside continuous Chinese text
        for (const vocab of VOCAB_TERMS) {
          if (CJK_RE.test(vocab) && seg.includes(vocab)) {
            tokens.add(vocab);
          }
        }

        // Add overlapping bigrams for natural phrasing fallback (e.g. "弹出提示" -> "弹出", "出提", "提示")
        if (seg.length >= 2) {
          for (let i = 0; i < seg.length - 1; i++) {
            tokens.add(seg.slice(i, i + 2));
          }
        }
      }
    }
  }

  return [...tokens];
}

/**
 * Damerau-Levenshtein distance <= 1 check for forgiving typos on ASCII terms
 * (e.g. "tosat" -> "toast", "dailog" -> "dialog").
 */
function isWithinEditDistanceOne(a: string, b: string): boolean {
  if (a === b) return true;
  const lenA = a.length;
  const lenB = b.length;
  if (Math.abs(lenA - lenB) > 1) return false;
  if (Math.min(lenA, lenB) < 4) return false;

  // Adjacent transposition check (same length)
  if (lenA === lenB) {
    let diff = 0;
    for (let i = 0; i < lenA; i++) {
      if (a[i] !== b[i]) {
        if (
          i + 1 < lenA &&
          a[i] === b[i + 1] &&
          a[i + 1] === b[i]
        ) {
          diff += 1;
          i += 1;
        } else {
          diff += 1;
        }
        if (diff > 1) return false;
      }
    }
    return diff === 1;
  }

  // Single insertion / deletion
  const shorter = lenA < lenB ? a : b;
  const longer = lenA < lenB ? b : a;
  let i = 0;
  let j = 0;
  let skipped = false;
  while (i < shorter.length && j < longer.length) {
    if (shorter[i] === longer[j]) {
      i += 1;
      j += 1;
    } else if (!skipped) {
      skipped = true;
      j += 1;
    } else {
      return false;
    }
  }
  return true;
}

function scoreCatalogItem(
  item: SearchableCatalogItem,
  rawQuery: string,
  cleanedQuery: string,
  tokens: readonly string[],
): number {
  const idLower = item.id.toLowerCase();
  const nameLower = item.name.toLowerCase();
  const labelLower = item.label.toLowerCase();
  const summaryLower = item.summary.toLowerCase();
  const noteLower = (item.note ?? "").toLowerCase();
  const keywordsLower = item.keywords.map((k) => k.toLowerCase());
  const useCasesLower = item.useCases.map((u) => u.toLowerCase());

  const fullText = [
    idLower,
    nameLower,
    labelLower,
    summaryLower,
    noteLower,
    ...keywordsLower,
    ...useCasesLower,
  ].join(" ");

  let score = 0;

  // 1. Exact & direct query matches (highest priority)
  const directQueries = cleanedQuery && cleanedQuery !== rawQuery
    ? [rawQuery, cleanedQuery]
    : [rawQuery];

  for (const q of directQueries) {
    if (!q) continue;
    if (nameLower === q || idLower === q || labelLower === q) {
      score = Math.max(score, 160);
    } else if (
      nameLower.startsWith(q) ||
      idLower.startsWith(q) ||
      labelLower.startsWith(q)
    ) {
      score = Math.max(score, 130);
    } else if (
      keywordsLower.some((k) => k === q) ||
      useCasesLower.some((u) => u === q)
    ) {
      score = Math.max(score, 120);
    } else if (
      nameLower.includes(q) ||
      labelLower.includes(q) ||
      summaryLower.includes(q)
    ) {
      score = Math.max(score, 100);
    } else if (
      useCasesLower.some((u) => u.includes(q)) ||
      keywordsLower.some((k) => k.includes(q)) ||
      noteLower.includes(q)
    ) {
      score = Math.max(score, 85);
    }
  }

  // 2. Token-level & synonym-expanded intent scoring
  const asciiTargets = [
    idLower,
    nameLower,
    ...keywordsLower.filter((k) => /^[a-z0-9_-]+$/.test(k)),
  ];

  let directTokenHits = 0;
  let synonymHits = 0;

  for (const token of tokens) {
    if (nameLower === token || labelLower === token || idLower === token) {
      score += 48;
      directTokenHits += 1;
      continue;
    }

    if (
      keywordsLower.some((k) => k === token) ||
      useCasesLower.some((u) => u.includes(token))
    ) {
      score += token.length >= 3 ? 38 : 26;
      directTokenHits += 1;
      continue;
    }

    if (fullText.includes(token)) {
      score += token.length >= 3 ? 28 : 16;
      directTokenHits += 1;
      continue;
    }

    // Synonym expansion
    const synonyms = SYNONYM_LOOKUP.get(token);
    if (synonyms) {
      let bestSynScore = 0;
      for (const syn of synonyms) {
        if (
          nameLower === syn ||
          labelLower === syn ||
          keywordsLower.includes(syn)
        ) {
          bestSynScore = Math.max(bestSynScore, 30);
        } else if (
          useCasesLower.some((u) => u.includes(syn)) ||
          summaryLower.includes(syn)
        ) {
          bestSynScore = Math.max(bestSynScore, 24);
        } else if (fullText.includes(syn)) {
          bestSynScore = Math.max(bestSynScore, 14);
        }
      }
      if (bestSynScore > 0) {
        score += bestSynScore;
        synonymHits += 1;
        continue;
      }
    }

    // Typo tolerance for ASCII tokens (length >= 4)
    if (/^[a-z]+$/.test(token) && token.length >= 4) {
      if (asciiTargets.some((target) => isWithinEditDistanceOne(token, target))) {
        score += 40;
        directTokenHits += 1;
      }
    }
  }

  // Multi-intent coverage bonus: reward items that satisfy multiple parts of a phrase
  if (tokens.length >= 2 && directTokenHits + synonymHits >= 2) {
    score += Math.min(30, (directTokenHits + synonymHits) * 8);
  }

  return score;
}

/**
 * Searches catalog items by component name, CSS tokens, or everyday use-case descriptions.
 * Returns ranked matches when query is non-empty, or all items in original order when empty.
 */
export function searchCatalogItems<T extends SearchableCatalogItem>(
  items: readonly T[],
  query: string,
): SearchMatch<T>[] {
  const rawQuery = normalizeText(query);
  if (!rawQuery) {
    return items.map((item) => ({ item, score: 0 }));
  }

  const cleanedQuery = stripNaturalFillers(rawQuery);
  const tokens = extractIntentTokens(cleanedQuery || rawQuery);

  const scored: SearchMatch<T>[] = [];
  for (const item of items) {
    const score = scoreCatalogItem(item, rawQuery, cleanedQuery, tokens);
    if (score >= 16) {
      scored.push({ item, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored;
}
