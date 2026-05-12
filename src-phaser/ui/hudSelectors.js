export const HUD_SELECTORS = {
  status: "phaserStatus",
  roomName: "roomName",
  roomTimer: "roomTimer",
  roomObjective: "roomObjective",
  identityState: "identityState",
  identityNote: "identityNote",
  transformValue: "transformValue",
  maleBar: "maleBar",
  femaleBar: "femaleBar",
  mannequinBar: "mannequinBar",
  tfBar: "tfBar",
  mannequinParts: "mannequinParts",
  mannequinTimer: "mannequinTimer",
  naniteTimerLabel: "naniteTimerLabel",
  naniteTimerWrap: "naniteTimerWrap",
  healToolSlot: "healToolSlot",
  healBottleState: "healBottleState",
  pushToolSlot: "pushToolSlot",
  pushAwayState: "pushAwayState",
  grenadeToolSlot: "grenadeToolSlot",
  grenadeState: "grenadeState",
  shotsToolSlot: "shotsToolSlot",
  shotsFired: "shotsFired",
  killsCount: "killsCount",
  penaltyCount: "penaltyCount",
  penaltyList: "penaltyList",
  playerPosition: "playerPosition",
  pointerPosition: "pointerPosition",
  contactState: "contactState",
  transformationLog: "transformationLog",
  godModeBadge: "godModeBadge",
  hudToast: "hudToast",
};

export const BODY_PART_NODE_SELECTOR = "[data-part-node]";

export function queryHudElements(rootDocument) {
  const elements = Object.fromEntries(
    Object.entries(HUD_SELECTORS).map(([key, id]) => [key, rootDocument.getElementById(id)])
  );
  elements.bodyPartNodes = Array.from(rootDocument.querySelectorAll?.(BODY_PART_NODE_SELECTOR) || []);
  return elements;
}
