import test from "node:test";
import assert from "node:assert/strict";
import { RunSummaryOverlay } from "./RunSummaryOverlay.js";

test("RunSummaryOverlay renders outcome stats and newest-first log", () => {
  const document = createFakeDocument();
  const overlay = new RunSummaryOverlay(document);

  overlay.show({
    outcome: "escaped",
    stats: {
      totalKills: 4,
      totalTransformations: 2,
      totalShots: 9,
      totalGrenadesUsed: 1,
    },
    transformationLog: [
      { message: "Newest change" },
      { message: "Older change" },
    ],
  });

  assert.equal(document.getElementById("outcomeOverlay").hidden, false);
  assert.equal(document.getElementById("outcomeOverlay").className, "success");
  assert.equal(document.getElementById("outcomeTitle").textContent, "Escape Complete");
  assert.match(document.getElementById("outcomeStats").textContent, /Kills4/);
  assert.match(document.getElementById("outcomeStats").textContent, /Transformations2/);
  assert.match(document.getElementById("outcomeStats").textContent, /Bullets9/);
  assert.match(document.getElementById("outcomeStats").textContent, /Grenades1/);
  assert.equal(document.getElementById("outcomeLog").children[0].textContent, "Newest change");
  assert.equal(document.getElementById("outcomeLog").children[1].textContent, "Older change");
});

test("RunSummaryOverlay renders the full transformation log", () => {
  const document = createFakeDocument();
  const overlay = new RunSummaryOverlay(document);
  const transformationLog = Array.from({ length: 14 }, (_value, index) => ({
    message: `Change ${index + 1}`,
  }));

  overlay.show({
    outcome: "full_conversion",
    transformationLog,
  });

  assert.equal(document.getElementById("outcomeLog").children.length, 14);
  assert.equal(document.getElementById("outcomeLog").children[13].textContent, "Change 14");
});


test("RunSummaryOverlay hides and wires restart callback", () => {
  const document = createFakeDocument();
  let restarted = false;
  const overlay = new RunSummaryOverlay(document, { onRestart: () => { restarted = true; } });

  overlay.show({ outcome: "full_conversion" });
  assert.equal(document.getElementById("outcomeOverlay").className, "failure");

  document.getElementById("outcomeRestartButton").click();
  assert.equal(restarted, true);

  overlay.hide();
  assert.equal(document.getElementById("outcomeOverlay").hidden, true);
  assert.equal(document.getElementById("outcomeOverlay").className, "");
});

function createFakeDocument() {
  const elements = new Map();
  const documentRef = {
    createElement(tagName) {
      return createFakeElement(documentRef, tagName);
    },
    getElementById(id) {
      if (!elements.has(id)) {
        elements.set(id, createFakeElement(documentRef, "div"));
      }
      return elements.get(id);
    },
  };

  for (const id of [
    "outcomeOverlay",
    "outcomeTitle",
    "outcomeMessage",
    "outcomeStats",
    "outcomeLog",
    "outcomeRestartButton",
  ]) {
    elements.set(id, createFakeElement(documentRef, "div"));
  }

  return documentRef;
}

function createFakeElement(ownerDocument, tagName) {
  const listeners = new Map();
  const element = {
    tagName,
    children: [],
    className: "",
    hidden: true,
    ownerDocument,
    _textContent: "",
    get textContent() {
      return this._textContent + this.children.map((child) => child.textContent).join("");
    },
    set textContent(value) {
      this._textContent = value;
      this.children = [];
    },
    classList: {
      toggle(className, force) {
        const values = new Set(element.className ? element.className.split(" ") : []);
        if (force) {
          values.add(className);
        } else {
          values.delete(className);
        }
        element.className = Array.from(values).join(" ");
      },
    },
    append(...children) {
      this.children.push(...children);
      this._textContent = "";
    },
    replaceChildren(...children) {
      this.children = [...children];
      this._textContent = "";
    },
    addEventListener(eventName, callback) {
      listeners.set(eventName, callback);
    },
    click() {
      listeners.get("click")?.();
    },
  };

  return element;
}
