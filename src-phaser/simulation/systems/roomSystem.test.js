import test from "node:test";
import assert from "node:assert/strict";
import { ROOM_SEQUENCE } from "../../content/rooms.js";
import { createRunState } from "../runState.js";
import { formatRoomTime, RoomSystem } from "./roomSystem.js";

test("RoomSystem counts down and unlocks the exit when the room duration completes", () => {
  const room = ROOM_SEQUENCE[0];
  const runState = createRunState(room);
  const system = new RoomSystem(ROOM_SEQUENCE, runState);

  let status = system.update(10);
  assert.equal(status.remainingSeconds, 60);
  assert.equal(status.exitUnlocked, false);

  status = system.update(60);
  assert.equal(status.remainingSeconds, 0);
  assert.equal(status.exitUnlocked, true);
  assert.equal(status.objective, "The timer is done. The exit door is open.");
});

test("RoomSystem reset returns room timer and exit state to initial values", () => {
  const room = ROOM_SEQUENCE[0];
  const runState = createRunState(room);
  const system = new RoomSystem(ROOM_SEQUENCE, runState);

  system.update(room.duration);
  system.resetToRoom(0);
  const status = system.getStatus();

  assert.equal(status.elapsedSeconds, 0);
  assert.equal(status.remainingSeconds, room.duration);
  assert.equal(status.exitUnlocked, false);
});

test("formatRoomTime formats countdown values for the HUD", () => {
  assert.equal(formatRoomTime(70), "01:10");
  assert.equal(formatRoomTime(0), "00:00");
  assert.equal(formatRoomTime(null), "Finale");
});

test("RoomSystem advances from Room 1 to Room 2 to Finale", () => {
  const runState = createRunState(ROOM_SEQUENCE[0]);
  const system = new RoomSystem(ROOM_SEQUENCE, runState);

  let status = system.advanceRoom();
  assert.equal(status.roomId, "room_2");
  assert.equal(status.roomIndex, 1);
  assert.equal(status.roomName, "Display Gauntlet");
  assert.equal(status.exitUnlocked, false);

  status = system.advanceRoom();
  assert.equal(status.roomId, "finale");
  assert.equal(status.roomIndex, 2);
  assert.equal(status.roomName, "Extraction Atrium");
  assert.equal(status.remainingSeconds, null);
  assert.equal(status.exitUnlocked, true);
});

test("RoomSystem does not advance past the finale", () => {
  const runState = createRunState(ROOM_SEQUENCE[2], 2);
  const system = new RoomSystem(ROOM_SEQUENCE, runState);

  assert.equal(system.advanceRoom(), null);
  assert.equal(system.getStatus().roomId, "finale");
});
