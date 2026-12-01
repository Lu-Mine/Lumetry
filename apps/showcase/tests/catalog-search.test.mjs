import test from "node:test";
import assert from "node:assert/strict";
import {
  CATALOG_ITEMS,
  SEARCH_SUGGESTIONS,
} from "../src/lib/catalog-data.ts";
import { searchCatalogItems } from "../src/lib/catalog-search.ts";

function topId(query) {
  const results = searchCatalogItems(CATALOG_ITEMS, query);
  return results[0]?.item.id ?? null;
}

function topIds(query, limit = 3) {
  return searchCatalogItems(CATALOG_ITEMS, query)
    .slice(0, limit)
    .map((m) => m.item.id);
}

test("自然语言口语需求能精准找到 Toast（即使不知道 toast 这个词）", () => {
  assert.equal(topId("弹出提示的组件"), "toast");
  assert.equal(topId("我要一个弹出提示"), "toast");
  assert.equal(topId("操作成功后自动消失的提示"), "toast");
  assert.equal(topId("删了可以撤回的提示"), "toast");
  assert.equal(topId("顶部飘窗消息"), "toast");
});

test("相近弹出类场景能正确区分 Toast / Tooltip / Popover / Dialog / SelectionPopover", () => {
  assert.equal(topId("鼠标放上去显示说明"), "tooltip");
  assert.equal(topId("移上去出现小提示"), "tooltip");
  assert.equal(topId("删除前二次确认"), "dialog");
  assert.equal(topId("手机底部抽屉"), "dialog");
  assert.equal(topId("点击按钮弹出气泡面板"), "popover");
  assert.equal(topId("选中文字后弹出菜单"), "selection-popover");
});

test("常见日常需求词能直达对应组件", () => {
  assert.equal(topId("输入6位验证码"), "otp-input");
  assert.equal(topId("国际电话号码区号"), "phone-input");
  assert.equal(topId("密码强度规则"), "password-checklist");
  assert.equal(topId("深色模式切换"), "theme-toggle");
  assert.equal(topId("长文章右侧目录"), "table-of-contents");
  assert.equal(topId("数字滚动动画"), "sliding-number");
  assert.equal(topId("右键轮盘菜单"), "radial-menu");
  assert.equal(topId("新手分步引导"), "tour");
  assert.equal(topId("展开收起手风琴"), "collapsible-card");
  assert.equal(topId("不占宽度的滚动条"), "overlay-scrollbar");
});

test("支持精确英文名检索与常见拼写容错", () => {
  assert.equal(topId("toast"), "toast");
  assert.equal(topId("Dialog"), "dialog");
  assert.equal(topId("tosat"), "toast");
  assert.equal(topId("dailog"), "dialog");
  assert.ok(topIds("snackbar").includes("toast"));
});

test("空查询返回全部条目，无匹配查询返回空数组", () => {
  assert.equal(searchCatalogItems(CATALOG_ITEMS, "").length, CATALOG_ITEMS.length);
  assert.equal(searchCatalogItems(CATALOG_ITEMS, "   ").length, CATALOG_ITEMS.length);
  assert.equal(searchCatalogItems(CATALOG_ITEMS, "完全不存在的火星功能xyz").length, 0);
});

test("空态推荐搜索词（SEARCH_SUGGESTIONS）全部保证有命中结果", () => {
  for (const suggestion of SEARCH_SUGGESTIONS) {
    const results = searchCatalogItems(CATALOG_ITEMS, suggestion);
    assert.ok(
      results.length > 0,
      `推荐搜索词「${suggestion}」必须能搜出结果`,
    );
  }
});
