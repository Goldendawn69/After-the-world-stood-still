export class RunSummaryOverlay {
  constructor(rootDocument, { onRestart } = {}) {
    this.root = rootDocument.getElementById("outcomeOverlay");
    this.title = rootDocument.getElementById("outcomeTitle");
    this.message = rootDocument.getElementById("outcomeMessage");
    this.stats = rootDocument.getElementById("outcomeStats");
    this.log = rootDocument.getElementById("outcomeLog");
    this.restartButton = rootDocument.getElementById("outcomeRestartButton");

    if (this.restartButton && onRestart) {
      this.restartButton.addEventListener("click", onRestart);
    }
  }

  show({ outcome, stats = {}, transformationLog = [] }) {
    const content = getOutcomeContent(outcome);

    if (this.title) {
      this.title.textContent = content.title;
    }

    if (this.message) {
      this.message.textContent = content.message;
    }

    this.renderStats(stats);
    this.renderLog(transformationLog);

    if (this.root) {
      this.root.hidden = false;
      this.root.classList.toggle("success", outcome === "escaped");
      this.root.classList.toggle("failure", outcome !== "escaped");
    }
  }

  hide() {
    if (this.root) {
      this.root.hidden = true;
      this.root.classList.toggle("success", false);
      this.root.classList.toggle("failure", false);
    }
  }

  renderStats(stats) {
    if (!this.stats) {
      return;
    }

    this.stats.replaceChildren();
    const statRows = [
      ["Kills", stats.totalKills || 0],
      ["Transformations", stats.totalTransformations || 0],
      ["Bullets", stats.totalShots || 0],
      ["Grenades", stats.totalGrenadesUsed || 0],
    ];

    for (const [label, value] of statRows) {
      const item = this.stats.ownerDocument.createElement("li");
      const labelNode = this.stats.ownerDocument.createElement("span");
      const valueNode = this.stats.ownerDocument.createElement("strong");
      labelNode.textContent = label;
      valueNode.textContent = String(value);
      item.append(labelNode, valueNode);
      this.stats.append(item);
    }
  }

  renderLog(transformationLog) {
    if (!this.log) {
      return;
    }

    this.log.replaceChildren();
    if (transformationLog.length === 0) {
      this.log.append(createLogItem(this.log.ownerDocument, "No transformation events recorded."));
      return;
    }

    for (const entry of transformationLog) {
      this.log.append(createLogItem(this.log.ownerDocument, entry.message || String(entry)));
    }
  }
}

function getOutcomeContent(outcome) {
  if (outcome === "escaped") {
    return {
      title: "Escape Complete",
      message: "You reached extraction before the mannequins claimed you.",
    };
  }

  if (outcome === "timer_conversion") {
    return {
      title: "Timer Expired",
      message: "The nanites finished their work before you could reverse them.",
    };
  }

  return {
    title: "Mannequin Conversion",
    message: "Your human form has been fully overwritten.",
  };
}

function createLogItem(rootDocument, message) {
  const item = rootDocument.createElement("li");
  item.textContent = message;
  return item;
}
