import { BODY_PARTS } from "../content/bodyParts.js";
import { queryHudElements } from "./hudSelectors.js";

export class HudBridge {
  constructor(rootDocument) {
    Object.assign(this, queryHudElements(rootDocument));
    this.lastToastMessage = "";
  }

  setStatus(value) {
    if (this.status) {
      this.status.textContent = value;
    }
  }

  update({
    roomName,
    roomTimer,
    roomObjective,
    identity,
    feminization,
    transformPercent,
    mannequinStage,
    mannequinPartTotal,
    mannequinTimer,
    parts,
    healBottleState,
    pushAwayState,
    grenadeState,
    grenadeCount,
    ammoRemaining,
    totalShots,
    totalKills,
    transformationLog,
    playerX,
    playerY,
    pointerX,
    pointerY,
    isTouchingMannequin,
    godMode = false,
  }) {
    if (this.roomName) {
      this.roomName.textContent = roomName;
    }

    if (this.roomTimer) {
      this.roomTimer.textContent = roomTimer;
    }

    if (this.roomObjective) {
      this.roomObjective.textContent = roomObjective;
    }

    if (this.identityState) {
      this.identityState.textContent = identity;
    }

    if (this.identityNote) {
      this.identityNote.textContent = formatIdentityNote(identity);
    }

    if (this.transformValue) {
      this.transformValue.textContent = `${transformPercent}%`;
    }

    this.updateTransformationDisplay({ feminization, mannequinStage, mannequinPartTotal, transformPercent, parts });

    if (this.mannequinParts) {
      this.mannequinParts.textContent = `${mannequinStage} / ${mannequinPartTotal}`;
    }

    const naniteDisplay = formatNaniteDisplay({
      mannequinStage,
      mannequinPartTotal,
      mannequinTimer,
    });

    if (this.naniteTimerLabel) {
      this.naniteTimerLabel.textContent = naniteDisplay.label;
    }

    if (this.mannequinTimer) {
      this.mannequinTimer.textContent = naniteDisplay.value;
    }

    this.updateToolHud({
      healBottleState,
      pushAwayState,
      grenadeState,
      grenadeCount,
      ammoRemaining,
      totalShots,
    });

    if (this.killsCount) {
      this.killsCount.textContent = String(totalKills);
    }

    this.updatePenalties(parts);

    if (this.playerPosition) {
      this.playerPosition.textContent = `${Math.round(playerX)}, ${Math.round(playerY)}`;
    }

    if (this.pointerPosition) {
      this.pointerPosition.textContent = `${Math.round(pointerX)}, ${Math.round(pointerY)}`;
    }

    if (this.contactState) {
      this.contactState.textContent = isTouchingMannequin ? "Yes" : "No";
      this.contactState.classList.toggle("contact", isTouchingMannequin);
    }

    if (this.godModeBadge) {
      this.godModeBadge.hidden = !godMode;
    }

    this.updateTransformationLog(transformationLog);
  }

  updateTransformationDisplay({ feminization, mannequinStage, mannequinPartTotal, transformPercent, parts }) {
    const malePercent = Math.round((1 - Math.min(1, feminization)) * 100);
    const femalePercent = Math.round(Math.min(1, feminization) * 100);
    const mannequinPercent = mannequinPartTotal > 0
      ? Math.round((mannequinStage / mannequinPartTotal) * 100)
      : 0;

    setBarWidth(this.maleBar, malePercent);
    setBarWidth(this.femaleBar, femalePercent);
    setBarWidth(this.mannequinBar, mannequinPercent);
    setBarWidth(this.tfBar, transformPercent);
    this.updateBodyNodes({ feminization, parts });
  }

  updateBodyNodes({ feminization, parts = [] }) {
    const tint = getFeminizationTint(feminization);
    const activeParts = new Set(parts);
    for (const node of this.bodyPartNodes || []) {
      const isMannequin = activeParts.has(node.dataset.partNode);
      node.classList.toggle("mannequin", isMannequin);
      node.style.backgroundColor = isMannequin ? "" : tint;
    }
  }

  updatePenalties(parts = []) {
    if (this.naniteTimerWrap) {
      const hasNanites = parts.length > 0;
      this.naniteTimerWrap.classList.toggle("active", hasNanites);
      this.naniteTimerWrap.classList.toggle("locked", this.mannequinTimer?.textContent === "Locked");
      this.naniteTimerWrap.classList.toggle("urgent", hasNanites && this.mannequinTimer?.textContent !== "Safe");
    }

    if (this.penaltyCount) {
      this.penaltyCount.textContent = parts.length === 1 ? "1 active" : `${parts.length} active`;
    }

    if (!this.penaltyList) {
      return;
    }

    this.penaltyList.replaceChildren();
    if (parts.length === 0) {
      this.penaltyList.append(createPenaltyItem(this.penaltyList.ownerDocument, "No penalties active.", ""));
      return;
    }

    for (const key of parts) {
      const part = BODY_PARTS.find((entry) => entry.key === key);
      this.penaltyList.append(createPenaltyItem(
        this.penaltyList.ownerDocument,
        part?.shortLabel || part?.label || "Unknown change",
        part?.impact || "Unknown transformation effect."
      ));
    }
  }

  updateToolHud({ healBottleState, pushAwayState, grenadeState, grenadeCount, ammoRemaining, totalShots }) {
    const healCount = healBottleState === "Available" ? 1 : 0;
    const visibleGrenadeCount = Number.isFinite(grenadeCount) ? grenadeCount : extractLeadingCount(grenadeState);
    const shotCount = Number.isFinite(ammoRemaining)
      ? ammoRemaining
      : (Number.isFinite(totalShots) ? totalShots : 0);

    if (this.healBottleState) {
      this.healBottleState.textContent = String(healCount);
    }

    setToolAvailability(this.healToolSlot, healCount > 0);

    if (this.pushAwayState) {
      this.pushAwayState.textContent = pushAwayState;
    }

    if (this.pushToolSlot) {
      this.pushToolSlot.classList.toggle("push-ready", pushAwayState === "Ready");
      this.pushToolSlot.classList.toggle("charging", pushAwayState !== "Ready");
    }

    if (this.grenadeState) {
      this.grenadeState.textContent = String(visibleGrenadeCount);
    }

    setToolAvailability(this.grenadeToolSlot, visibleGrenadeCount > 0);

    if (this.shotsFired) {
      this.shotsFired.textContent = String(shotCount);
    }

    setToolAvailability(this.shotsToolSlot, shotCount > 0);
  }

  updateTransformationLog(transformationLog = []) {
    if (this.transformationLog) {
      this.transformationLog.replaceChildren();
      if (transformationLog.length === 0) {
        this.transformationLog.append(createLogItem(this.transformationLog.ownerDocument, "No transformation events yet."));
      } else {
        for (const entry of transformationLog.slice(0, 5)) {
          this.transformationLog.append(createLogItem(this.transformationLog.ownerDocument, entry.message));
        }
      }
    }

    this.showToast("");
  }

  showToast(message) {
    if (this.hudToast) {
      this.hudToast.textContent = shortenAlert(message);
      this.hudToast.classList.toggle("visible", Boolean(message));
    }
  }
}

function setBarWidth(element, percent) {
  if (element) {
    element.style.width = `${percent}%`;
  }
}

function setToolAvailability(element, isAvailable) {
  if (element) {
    element.classList.toggle("available", isAvailable);
    element.classList.toggle("empty", !isAvailable);
  }
}

function extractLeadingCount(value) {
  const match = String(value).match(/\d+/);
  return match ? Number(match[0]) : 0;
}

function getFeminizationTint(feminization) {
  const amount = Math.max(0, Math.min(1, feminization));
  const from = { r: 79, g: 195, b: 247 };
  const to = { r: 223, g: 88, b: 182 };
  const r = Math.round(from.r + (to.r - from.r) * amount);
  const g = Math.round(from.g + (to.g - from.g) * amount);
  const b = Math.round(from.b + (to.b - from.b) * amount);
  return `rgb(${r}, ${g}, ${b})`;
}

function formatNaniteDisplay({ mannequinStage, mannequinPartTotal, mannequinTimer }) {
  if (mannequinPartTotal > 0 && mannequinStage >= mannequinPartTotal) {
    return { label: "Nanites", value: "Locked" };
  }

  return { label: "Nanites", value: mannequinTimer };
}

function formatIdentityNote(identity) {
  if (identity === "Male") {
    return "No transformation yet.";
  }

  if (identity === "Changing") {
    return "Your body is transitioning under repeated contact.";
  }

  if (identity === "Female") {
    return "Further touches mannequinize body parts.";
  }

  return "Your human form has been lost.";
}

function shortenAlert(message) {
  if (message.includes("fully changed to female")) {
    return "Female form complete.";
  }

  if (message.includes("mannequin timer expired")) {
    return "Mannequin timer expired.";
  }

  if (message.includes("Full mannequin conversion")) {
    return "Full conversion complete.";
  }

  if (message.includes("All mannequin parts reversed")) {
    return "Mannequin parts reversed.";
  }

  if (message.includes("Heal reversed")) {
    return "Part restored.";
  }

  if (message.includes("mannequin") || message.includes("hardens") || message.includes("stiffens") || message.includes("smooth")) {
    return "Body part changed.";
  }

  if (message.includes("feminine template")) {
    return "Body shifting.";
  }

  return message.length > 44 ? `${message.slice(0, 41)}...` : message;
}

function createPenaltyItem(rootDocument, label, impact) {
  const item = rootDocument.createElement("li");
  const strong = rootDocument.createElement("strong");
  const note = rootDocument.createElement("span");
  strong.textContent = label;
  note.textContent = impact;
  item.append(strong, note);
  return item;
}

function createLogItem(rootDocument, message) {
  const item = rootDocument.createElement("li");
  const text = rootDocument.createElement("span");
  text.className = "event-text";
  text.textContent = message;
  item.append(text);
  return item;
}
