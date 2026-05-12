import test from "node:test";
import assert from "node:assert/strict";
import { HudBridge } from "./HudBridge.js";
import { HUD_SELECTORS } from "./hudSelectors.js";

test("HudBridge renders mannequin body parts and keeps penalty data available", () => {
  const document = createFakeDocument();
  const hud = new HudBridge(document);

  hud.update(createHudUpdate({
    parts: ["leftLeg", "rightArm"],
  }));

  assert.equal(document.getElementById("penaltyCount").textContent, "2 active");
  assert.equal(document.getElementById("penaltyList").children.length, 2);
  assert.match(document.getElementById("penaltyList").textContent, /Movement down hard/);
  assert.match(document.getElementById("penaltyList").textContent, /Fire rate drops sharply/);
  assert.equal(document.bodyPartNodes.find((node) => node.dataset.partNode === "leftLeg").className, "mannequin");
  assert.equal(document.bodyPartNodes.find((node) => node.dataset.partNode === "rightArm").className, "mannequin");
});

test("HudBridge renders transformation log newest first without live transformation toast", () => {
  const document = createFakeDocument();
  const hud = new HudBridge(document);

  hud.update(createHudUpdate({
    transformationLog: [
      { message: "Newest event" },
      { message: "Older event" },
    ],
  }));

  const log = document.getElementById("transformationLog");
  assert.equal(log.children.length, 2);
  assert.equal(log.children[0].textContent, "Newest event");
  assert.equal(log.children[1].textContent, "Older event");
  assert.equal(document.getElementById("hudToast").textContent, "");
});

test("HudBridge updates one TF bar and feminization tint", () => {
  const document = createFakeDocument();
  const hud = new HudBridge(document);

  hud.update(createHudUpdate({
    feminization: 0.5,
    transformPercent: 50,
    mannequinStage: 3,
    mannequinPartTotal: 6,
  }));

  assert.equal(document.getElementById("maleBar").style.width, "50%");
  assert.equal(document.getElementById("femaleBar").style.width, "50%");
  assert.equal(document.getElementById("mannequinBar").style.width, "50%");
  assert.equal(document.getElementById("tfBar").style.width, "50%");
  assert.equal(document.bodyPartNodes.find((node) => node.dataset.partNode === "face").style.backgroundColor, "rgb(151, 142, 215)");
});

test("HudBridge hides nanite timer until mannequin parts are active", () => {
  const document = createFakeDocument();
  const hud = new HudBridge(document);
  const timerWrap = document.getElementById("naniteTimerWrap");

  hud.update(createHudUpdate());
  assert.equal(timerWrap.className, "");

  hud.update(createHudUpdate({
    mannequinStage: 1,
    mannequinTimer: "00:42",
    parts: ["face"],
  }));
  assert.equal(timerWrap.className, "active urgent");
  assert.equal(document.getElementById("naniteTimerLabel").textContent, "Nanites");
  assert.equal(document.getElementById("mannequinTimer").textContent, "00:42");
});

test("HudBridge shows nanites as locked after full mannequin conversion", () => {
  const document = createFakeDocument();
  const hud = new HudBridge(document);

  hud.update(createHudUpdate({
    mannequinStage: 6,
    mannequinPartTotal: 6,
    mannequinTimer: "01:00",
    parts: ["leftArm", "rightArm", "torso", "face", "leftLeg", "rightLeg"],
  }));

  assert.equal(document.getElementById("naniteTimerWrap").className, "active locked urgent");
  assert.equal(document.getElementById("naniteTimerLabel").textContent, "Nanites");
  assert.equal(document.getElementById("mannequinTimer").textContent, "Locked");
});

test("HudBridge renders compact tool badges and heal availability", () => {
  const document = createFakeDocument();
  const hud = new HudBridge(document);

  hud.update(createHudUpdate({
    healBottleState: "Available",
    grenadeState: "67%",
    grenadeCount: 2,
    ammoRemaining: 6,
    totalShots: 0,
  }));

  assert.equal(document.getElementById("healBottleState").textContent, "1");
  assert.equal(document.getElementById("healToolSlot").className, "available");
  assert.equal(document.getElementById("grenadeState").textContent, "2");
  assert.equal(document.getElementById("shotsFired").textContent, "6");
  assert.equal(document.getElementById("shotsToolSlot").className, "available");

  hud.update(createHudUpdate({
    healBottleState: "None",
    grenadeState: "0 / 2",
    grenadeCount: 0,
    ammoRemaining: 0,
    totalShots: 3,
  }));

  assert.equal(document.getElementById("healBottleState").textContent, "0");
  assert.equal(document.getElementById("healToolSlot").className, "empty");
  assert.equal(document.getElementById("grenadeState").textContent, "0");
  assert.equal(document.getElementById("grenadeToolSlot").className, "empty");
  assert.equal(document.getElementById("shotsFired").textContent, "0");
  assert.equal(document.getElementById("shotsToolSlot").className, "empty");
});

function createHudUpdate(overrides = {}) {
  return {
    roomName: "Showroom Breach",
    roomTimer: "00:30",
    roomObjective: "Hold out",
    identity: "Male",
    feminization: 0,
    transformPercent: 0,
    mannequinStage: 0,
    mannequinPartTotal: 6,
    mannequinTimer: "Safe",
    parts: [],
    healBottleState: "None",
    pushAwayState: "Ready",
    grenadeState: "2 / 2",
    grenadeCount: 2,
    ammoRemaining: 6,
    totalShots: 0,
    totalKills: 0,
    transformationLog: [],
    playerX: 120,
    playerY: 270,
    pointerX: 0,
    pointerY: 0,
    isTouchingMannequin: false,
    ...overrides,
  };
}

function createFakeDocument() {
  const elements = new Map();
  let bodyPartNodes = [];
  const documentRef = {
    bodyPartNodes,
    createElement(tagName) {
      return createFakeElement(documentRef, tagName);
    },
    getElementById(id) {
      if (!elements.has(id)) {
        elements.set(id, createFakeElement(documentRef, "div"));
      }
      return elements.get(id);
    },
    querySelectorAll() {
      return bodyPartNodes;
    },
  };

  for (const id of Object.values(HUD_SELECTORS)) {
    elements.set(id, createFakeElement(documentRef, "div"));
  }

  bodyPartNodes = ["leftArm", "rightArm", "torso", "face", "leftLeg", "rightLeg"]
    .map((part) => {
      const node = createFakeElement(documentRef, "span");
      node.dataset = { partNode: part };
      node.classList = createFakeClassList(node);
      return node;
    });
  documentRef.bodyPartNodes = bodyPartNodes;

  return documentRef;
}

function createFakeElement(ownerDocument, tagName) {
  const element = {
    tagName,
    children: [],
    className: "",
    ownerDocument,
    dataset: {},
    style: {},
    _textContent: "",
    get textContent() {
      return this._textContent + this.children.map((child) => child.textContent).join("");
    },
    set textContent(value) {
      this._textContent = value;
      this.children = [];
    },
    append(...children) {
      this.children.push(...children);
      this._textContent = "";
    },
    replaceChildren(...children) {
      this.children = [...children];
      this._textContent = "";
    },
  };
  element.classList = createFakeClassList(element);
  return element;
}

function createFakeClassList(element = {}) {
  const values = new Set();
  return {
    values,
    toggle(className, force) {
      if (force) {
        values.add(className);
      } else {
        values.delete(className);
      }
      element.className = Array.from(values).join(" ");
    },
  };
}
