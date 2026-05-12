export class DebugMenuOverlay {
  constructor(rootDocument, { onApply, onCancel } = {}) {
    this.root = rootDocument.getElementById("debugMenuOverlay");
    this.roomSelect = rootDocument.getElementById("debugRoomSelect");
    this.moveAction = rootDocument.getElementById("debugActionMove");
    this.restartAction = rootDocument.getElementById("debugActionRestart");
    this.godMode = rootDocument.getElementById("debugGodMode");
    this.femaleMode = rootDocument.getElementById("debugFemaleMode");
    this.unlockDoorsMode = rootDocument.getElementById("debugUnlockDoorsMode");
    this.applyButton = rootDocument.getElementById("debugApplyButton");
    this.cancelButton = rootDocument.getElementById("debugCancelButton");

    if (this.applyButton && onApply) {
      this.applyButton.addEventListener("click", () => onApply(this.getSelection()));
    }

    if (this.cancelButton) {
      this.cancelButton.addEventListener("click", () => {
        this.hide();
        onCancel?.();
      });
    }
  }

  show({ roomIndex = 0, action = "move", godMode = false, femaleMode = false, unlockDoorsMode = false } = {}) {
    if (this.roomSelect) {
      this.roomSelect.value = String(roomIndex);
    }

    if (this.moveAction) {
      this.moveAction.checked = action !== "restart";
    }

    if (this.restartAction) {
      this.restartAction.checked = action === "restart";
    }

    if (this.godMode) {
      this.godMode.checked = godMode;
    }

    if (this.femaleMode) {
      this.femaleMode.checked = femaleMode;
    }

    if (this.unlockDoorsMode) {
      this.unlockDoorsMode.checked = unlockDoorsMode;
    }

    if (this.root) {
      this.root.hidden = false;
    }
  }

  hide() {
    if (this.root) {
      this.root.hidden = true;
    }
  }

  getSelection() {
    return {
      roomIndex: Number(this.roomSelect?.value ?? 0),
      action: this.restartAction?.checked ? "restart" : "move",
      godMode: Boolean(this.godMode?.checked),
      femaleMode: Boolean(this.femaleMode?.checked),
      unlockDoorsMode: Boolean(this.unlockDoorsMode?.checked),
    };
  }
}
