import test from "node:test";
import assert from "node:assert/strict";
import { DebugMenuOverlay } from "./DebugMenuOverlay.js";

test("DebugMenuOverlay shows current debug state without applying changes", () => {
  const document = createFakeDocument();
  let applied = null;
  const overlay = new DebugMenuOverlay(document, { onApply: (selection) => { applied = selection; } });

  overlay.show({ roomIndex: 2, action: "restart", godMode: true, femaleMode: true, unlockDoorsMode: true });

  assert.equal(document.getElementById("debugMenuOverlay").hidden, false);
  assert.equal(document.getElementById("debugRoomSelect").value, "2");
  assert.equal(document.getElementById("debugActionRestart").checked, true);
  assert.equal(document.getElementById("debugGodMode").checked, true);
  assert.equal(document.getElementById("debugFemaleMode").checked, true);
  assert.equal(document.getElementById("debugUnlockDoorsMode").checked, true);
  assert.equal(applied, null);
});

test("DebugMenuOverlay applies selected values only when apply is clicked", () => {
  const document = createFakeDocument();
  let applied = null;
  const overlay = new DebugMenuOverlay(document, { onApply: (selection) => { applied = selection; } });

  overlay.show();
  document.getElementById("debugRoomSelect").value = "1";
  document.getElementById("debugActionRestart").checked = true;
  document.getElementById("debugGodMode").checked = true;
  document.getElementById("debugFemaleMode").checked = false;
  document.getElementById("debugUnlockDoorsMode").checked = true;
  document.getElementById("debugApplyButton").click();

  assert.deepEqual(applied, {
    roomIndex: 1,
    action: "restart",
    godMode: true,
    femaleMode: false,
    unlockDoorsMode: true,
  });
});

test("DebugMenuOverlay hides and calls cancel without applying", () => {
  const document = createFakeDocument();
  let cancelled = false;
  let applied = false;
  const overlay = new DebugMenuOverlay(document, {
    onApply: () => { applied = true; },
    onCancel: () => { cancelled = true; },
  });

  overlay.show();
  document.getElementById("debugCancelButton").click();

  assert.equal(document.getElementById("debugMenuOverlay").hidden, true);
  assert.equal(cancelled, true);
  assert.equal(applied, false);
});

function createFakeDocument() {
  const elements = new Map();
  const documentRef = {
    getElementById(id) {
      if (!elements.has(id)) {
        elements.set(id, createFakeElement());
      }
      return elements.get(id);
    },
  };

  for (const id of [
    "debugMenuOverlay",
    "debugRoomSelect",
    "debugActionMove",
    "debugActionRestart",
    "debugGodMode",
    "debugFemaleMode",
    "debugUnlockDoorsMode",
    "debugApplyButton",
    "debugCancelButton",
  ]) {
    elements.set(id, createFakeElement());
  }

  documentRef.getElementById("debugActionMove").checked = true;

  return documentRef;
}

function createFakeElement() {
  const listeners = new Map();
  return {
    hidden: true,
    value: "0",
    checked: false,
    addEventListener(eventName, callback) {
      listeners.set(eventName, callback);
    },
    click() {
      listeners.get("click")?.();
    },
  };
}
