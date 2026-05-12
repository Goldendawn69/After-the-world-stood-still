export class PauseMenuOverlay {
  constructor(rootDocument, { onResume, onRestart } = {}) {
    this.root = rootDocument.getElementById("pauseMenuOverlay");
    this.log = rootDocument.getElementById("pauseMenuLog");
    this.resumeButton = rootDocument.getElementById("pauseResumeButton");
    this.restartButton = rootDocument.getElementById("pauseRestartButton");

    if (this.resumeButton && onResume) {
      this.resumeButton.addEventListener("click", onResume);
    }

    if (this.restartButton && onRestart) {
      this.restartButton.addEventListener("click", onRestart);
    }
  }

  show({ transformationLog = [] } = {}) {
    this.renderLog(transformationLog);

    if (this.root) {
      this.root.hidden = false;
    }
  }

  hide() {
    if (this.root) {
      this.root.hidden = true;
    }
  }

  renderLog(transformationLog = []) {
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

function createLogItem(rootDocument, message) {
  const item = rootDocument.createElement("li");
  item.textContent = message;
  return item;
}
