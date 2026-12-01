import test from "node:test";
import assert from "node:assert/strict";
import { createSceneMotion } from "../dist/scene-motion.js";

const SYNCONYM_CONFIG = {
  rootScreen: "home",
  secondaryScreens: ["profile", "qa", "privacy", "insane"],
  phases: [
    "lobby",
    "countdown",
    "lvIntro",
    "lvPlay",
    "lvScore",
    "writing",
    "voting",
    "prepare",
    "breakVote",
    "result",
    "rematch",
    "interrupted",
  ],
  detailScreens: ["profile"],
  sharedGroups: [["result", "rematch"]],
};

test("二级页面、详情、同级导航与翻页的正反方向对等（Synconym 100% 等价）", () => {
  const { motionTarget, sceneMotion } = createSceneMotion(SYNCONYM_CONFIG);
  const pairs = [
    [motionTarget("home"), motionTarget("qa"), "depth"],
    [motionTarget("home"), motionTarget("profile"), "depth"],
    [
      motionTarget("profile"),
      motionTarget("profile", { detail: "match-1" }),
      "depth",
    ],
    [motionTarget("qa"), motionTarget("privacy"), "lateral"],
    [
      motionTarget("profile", { page: 1 }),
      motionTarget("profile", { page: 2 }),
      "lateral",
    ],
    [motionTarget("writing"), motionTarget("voting"), "phase"],
  ];

  for (const [from, to, kind] of pairs) {
    const forward = sceneMotion(from, to);
    const backward = sceneMotion(to, from);
    assert.ok(forward);
    assert.ok(backward);
    assert.equal(forward.kind, kind);
    assert.equal(backward.kind, kind);
    assert.equal(forward.direction, -backward.direction);
  }
});

test("首次显示、重复快照、搜索和共享表面操作区更新不重播", () => {
  const { motionTarget, sceneMotion } = createSceneMotion(SYNCONYM_CONFIG);
  assert.equal(sceneMotion(null, motionTarget("home")), null);

  for (const screen of ["home", "profile", "writing", "countdown"]) {
    assert.equal(
      sceneMotion(motionTarget(screen), motionTarget(screen)),
      null,
    );
  }

  assert.equal(
    sceneMotion(
      motionTarget("profile", { page: 2 }),
      motionTarget("profile", { query: "小明" }),
    ),
    null,
  );
  assert.equal(
    sceneMotion(motionTarget("result"), motionTarget("rematch")),
    null,
  );
});

test("detailScreens 限制仅指定页面保留 detail 与分页横滑语义", () => {
  const { motionTarget, sceneMotion } = createSceneMotion(SYNCONYM_CONFIG);
  const qaWithDetail = motionTarget("qa", { detail: "ignored" });
  assert.equal(qaWithDetail.detail, "");
  assert.equal(
    sceneMotion(
      motionTarget("qa", { page: 1 }),
      motionTarget("qa", { page: 2 }),
    ),
    null,
  );

  // 二级详情跳转到另一二级页面顶层时应走 depth -1
  assert.deepEqual(
    sceneMotion(
      motionTarget("profile", { detail: "match-1" }),
      motionTarget("qa"),
    ),
    { kind: "depth", direction: -1 },
  );
  assert.deepEqual(
    sceneMotion(
      motionTarget("qa"),
      motionTarget("profile", { detail: "match-1" }),
    ),
    { kind: "depth", direction: 1 },
  );
});

test("通用业务拓扑配置支持自定义 rootScreen、secondaryScreens 与 phases", () => {
  const { motionTarget, sceneMotion } = createSceneMotion({
    rootScreen: "dashboard",
    secondaryScreens: ["library", "settings", "billing"],
    phases: ["draft", "review", "published"],
  });

  assert.deepEqual(
    sceneMotion(motionTarget("dashboard"), motionTarget("library")),
    { kind: "depth", direction: 1 },
  );
  assert.deepEqual(
    sceneMotion(motionTarget("library"), motionTarget("billing")),
    { kind: "lateral", direction: 1 },
  );
  assert.deepEqual(
    sceneMotion(motionTarget("billing"), motionTarget("library")),
    { kind: "lateral", direction: -1 },
  );
  assert.deepEqual(
    sceneMotion(
      motionTarget("library", { page: 1 }),
      motionTarget("library", { page: 3 }),
    ),
    { kind: "lateral", direction: 1 },
  );
  assert.deepEqual(
    sceneMotion(motionTarget("draft"), motionTarget("published")),
    { kind: "phase", direction: 1 },
  );
});

test("同页 detail 间切换与未知页面切换均满足正反向对称", () => {
  const { motionTarget, sceneMotion } = createSceneMotion(SYNCONYM_CONFIG);

  const dForward = sceneMotion(
    motionTarget("profile", { detail: "a" }),
    motionTarget("profile", { detail: "b" }),
  );
  const dBackward = sceneMotion(
    motionTarget("profile", { detail: "b" }),
    motionTarget("profile", { detail: "a" }),
  );
  assert.ok(dForward && dBackward);
  assert.equal(dForward.kind, dBackward.kind);
  assert.equal(dForward.direction, -dBackward.direction);

  const uForward = sceneMotion(motionTarget("alpha"), motionTarget("beta"));
  const uBackward = sceneMotion(motionTarget("beta"), motionTarget("alpha"));
  assert.ok(uForward && uBackward);
  assert.equal(uForward.kind, uBackward.kind);
  assert.equal(uForward.direction, -uBackward.direction);
});
