import transformationRules from "../../config/transformationRules.json" with { type: "json" };

const DEFAULT_EFFECTS = {
  canMove: true,
  moveSpeedMultiplier: 1,
  shootRateMultiplier: 1,
  shootSpreadAdd: 0,
  throwPowerMultiplier: 1,
  throwSpreadAdd: 0,
};

export function getFeminisationEntry(feminization, random = Math.random, rules = transformationRules) {
  const stages = rules.tracks?.feminisation?.stages || [];
  const stage = stages.find((candidate) => candidate.atProgress === feminization)
    || stages.find((candidate) => feminization <= candidate.atProgress)
    || stages.at(-1);

  return chooseEntry(stage?.entries, random);
}

export function getMannequinPartEntry(partKey, random = Math.random, rules = transformationRules) {
  return chooseEntry(rules.tracks?.mannequinParts?.[partKey]?.entries, random);
}

export function getTransformationEffects(parts = [], rules = transformationRules) {
  const activeParts = new Set(parts);
  const effects = { ...DEFAULT_EFFECTS };
  const partRules = rules.tracks?.mannequinParts || {};

  for (const partKey of activeParts) {
    applyEffects(effects, partRules[partKey]?.effects);
  }

  for (const combinedRule of rules.tracks?.combinedEffects || []) {
    if (combinedRuleApplies(combinedRule, activeParts)) {
      applyEffects(effects, combinedRule.effects);
    }
  }

  return effects;
}

function chooseEntry(entries = [], random) {
  if (!Array.isArray(entries) || entries.length === 0) {
    return null;
  }

  const selectedIndex = Math.floor(random() * entries.length);
  return entries[Math.max(0, Math.min(entries.length - 1, selectedIndex))];
}

function combinedRuleApplies(rule, activeParts) {
  const requiredParts = rule.requiresParts || [];
  const requiredAnyPart = rule.requiresAnyPart || [];
  return requiredParts.every((partKey) => activeParts.has(partKey))
    && (requiredAnyPart.length === 0 || requiredAnyPart.some((partKey) => activeParts.has(partKey)));
}

function applyEffects(target, source = {}) {
  if (source.canMove === false) {
    target.canMove = false;
  }

  multiplyEffect(target, source, "moveSpeedMultiplier");
  multiplyEffect(target, source, "shootRateMultiplier");
  multiplyEffect(target, source, "throwPowerMultiplier");
  addEffect(target, source, "shootSpreadAdd");
  addEffect(target, source, "throwSpreadAdd");
}

function multiplyEffect(target, source, key) {
  if (Number.isFinite(source[key])) {
    target[key] *= source[key];
  }
}

function addEffect(target, source, key) {
  if (Number.isFinite(source[key])) {
    target[key] += source[key];
  }
}
