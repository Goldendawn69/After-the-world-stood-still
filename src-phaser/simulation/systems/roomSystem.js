export class RoomSystem {
  constructor(rooms, runState) {
    this.rooms = rooms;
    this.runState = runState;
    this.room = rooms[runState.currentRoomIndex];
  }

  resetToRoom(index = 0) {
    const nextIndex = Math.max(0, Math.min(index, this.rooms.length - 1));
    const room = this.rooms[nextIndex];
    this.room = room;
    this.runState.currentRoomIndex = nextIndex;
    this.runState.currentRoomId = room.id;
    this.runState.roomElapsed = 0;
    this.runState.roomExitUnlocked = false;
    return this.getStatus();
  }

  advanceRoom() {
    if (!this.canAdvanceRoom()) {
      return null;
    }

    return this.resetToRoom(this.runState.currentRoomIndex + 1);
  }

  canAdvanceRoom() {
    return this.runState.currentRoomIndex < this.rooms.length - 1;
  }

  update(dtSeconds) {
    if (this.room.duration === null || this.runState.roomExitUnlocked) {
      return this.getStatus();
    }

    this.runState.roomElapsed = Math.min(
      this.room.duration,
      this.runState.roomElapsed + Math.max(0, dtSeconds)
    );
    this.runState.roomExitUnlocked = this.runState.roomElapsed >= this.room.duration;

    return this.getStatus();
  }

  getStatus() {
    const remainingSeconds = this.room.duration === null
      ? null
      : Math.max(0, this.room.duration - this.runState.roomElapsed);

    return {
      roomId: this.room.id,
      roomIndex: this.runState.currentRoomIndex,
      roomName: this.room.name,
      objective: this.runState.roomExitUnlocked
        ? "The timer is done. The exit door is open."
        : this.room.objective,
      elapsedSeconds: this.runState.roomElapsed,
      remainingSeconds,
      exitUnlocked: this.room.duration === null || this.runState.roomExitUnlocked,
      canAdvance: this.canAdvanceRoom(),
    };
  }
}

export function formatRoomTime(totalSeconds) {
  if (totalSeconds === null) {
    return "Finale";
  }

  const seconds = Math.max(0, Math.ceil(totalSeconds));
  const minutesPart = Math.floor(seconds / 60);
  const secondsPart = seconds % 60;
  return `${String(minutesPart).padStart(2, "0")}:${String(secondsPart).padStart(2, "0")}`;
}
