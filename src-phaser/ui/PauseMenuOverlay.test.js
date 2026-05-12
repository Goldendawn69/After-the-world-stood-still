import test from "node:test";
import assert from "node:assert/strict";
import { PauseMenuOverlay } from "./PauseMenuOverlay.js";

test("PauseMenuOverlay shows and renders the transformation log newest first", () => {
  const document = createFakeDocument();
  const overlay = new PauseMenuOverlay(document);

  overlay.show({
    transformationLog: [
      { message: "Newest pause event" },
      { message: "Older pause event" },
    ],
  });

  assert.equal(document.getElementById("pauseMenuOverlay").hidden, false);
  assert.equal(document.getElementById("pauseMenuLog").children[0].textContent, "Newest pause event");
  assert.equal(document.getElementById("pauseMenuLog").children[1].textContent, "Older pause event");
});

test("PauseMenuOverlay renders an empty log state", () => {
  const document = createFakeDocument();
  const overlay = new PauseMenuOverlay(document);

  overlay.show({ transformationLog: [] });

  assert.equal(document.getElementById("pauseMenuLog").children.length, 1);
  assert.equal(document.getElementById("pauseMenuLog").children[0].textContent, "No transformation events recorded.");
});

test("PauseMenuOverlay hides and wires resume and restart callbacks", () => {
  const document = createFakeDocument();
  let resumed = false;
  let restarted = false;
  const overlay = new PauseMenuOverlay(document, {
    onResume: () => { resumed = true; },
    onRestart: () => { restarted = true; },
  });

  overlay.show();
  document.getElementById("pauseResumeButton").click();
  document.getElementById("pauseRestartButton").click();

  assert.equal(resumed, true);
  assert.equal(restarted, true);

  overlay.hide();
  assert.equal(document.getElementById("pauseMenuOverlay").hidden, true);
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
    "pauseMenuOverlay",
    "pauseMenuLog",
    "pauseResumeButton",
    "pauseRestartButton",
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
