import test from "node:test";
import assert from "node:assert/strict";
import { createNavHistory } from "../dist/nav-history.js";

function createSynconymNav(initialScreen = "home") {
  return createNavHistory({
    initialScreen,
    rootScreen: "home",
    collapseChildren: {
      profile: ["match-detail"],
    },
    preserveAncestors: ["match-detail"],
  });
}

test("档案返回按钮跳过已返回的对局详情，不会回到历史详情页（Synconym 等价）", () => {
  const nav = createSynconymNav("home");
  const homeState = nav.stamp(null);
  nav.push("profile");
  nav.push("match-detail");
  nav.push("profile"); // 点击「返回对局记录」回到 ?me
  assert.equal(nav.backDelta(), -3); // 直接跳回首页，不经过 match-detail

  // 从详情打开 Q&A，点 Q&A 返回先回详情，再点返回对局记录后，点 ?me 返回仍回首页
  nav.syncPop(homeState, "home");
  nav.push("profile");
  nav.push("match-detail");
  nav.push("qa");
  assert.equal(nav.backDelta(), -1); // Q&A 返回 -> match-detail
  nav.push("profile"); // 返回对局记录 -> ?me
  assert.equal(nav.backDelta(), -4); // ?me 返回 -> 首页
});

test("直达 ?me 或 ?me&match 后点返回回首页，不会回退到详情或站外", () => {
  const directProfile = createSynconymNav("profile");
  assert.equal(directProfile.backDelta(), 0);
  directProfile.push("match-detail");
  directProfile.push("profile");
  assert.equal(directProfile.backDelta(), 0);

  directProfile.push("qa");
  assert.equal(directProfile.backDelta(), -1); // 从直达 ?me 打开 Q&A，返回先回 ?me

  const directDetail = createSynconymNav("match-detail");
  directDetail.push("profile");
  assert.equal(directDetail.backDelta(), 0);
});

test("同级页面反复切换不会形成返回打转，浏览器前进后退同步正确", () => {
  const nav = createSynconymNav("home");
  const s0 = nav.stamp(null);
  nav.push("qa");
  const s1 = nav.stamp(null);
  nav.push("privacy");
  nav.push("qa"); // 重访 qa，收拢 qa -> privacy 环路
  assert.equal(nav.backDelta(), -3);

  nav.syncPop(s1, "qa");
  assert.equal(nav.backDelta(), -1);
  nav.syncPop(s0, "home");
  assert.equal(nav.backDelta(), 0);

  // 未知/刷新前的历史条目安全退回首页
  assert.equal(
    nav.syncPop({ __navSession: "stale", __navId: 99 }, "profile").known,
    false,
  );
  assert.equal(nav.backDelta(), 0);
});

test("advanceGuard、reset 与 string 简写初始化行为一致", () => {
  const nav = createNavHistory("home");
  nav.push("qa");
  assert.equal(nav.backDelta(), -1);

  const guardEntry = nav.advanceGuard();
  assert.equal(guardEntry.screen, "home");
  assert.equal(guardEntry.pos, 2);
  assert.equal(nav.backDelta(), 0);

  nav.push("settings");
  assert.equal(nav.backDelta(), -1);
  const resetEntry = nav.reset("home");
  assert.equal(resetEntry.pos, 3);
  assert.equal(nav.backDelta(), 0);
  assert.equal(nav.current()?.screen, "home");
});
