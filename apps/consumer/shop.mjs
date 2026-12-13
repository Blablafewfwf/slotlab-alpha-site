// ---------------------------------------------------------------------------
// The Vault Shop.
//
// Cosmetics only, paid in tokens the player already earned. Nothing sold here
// can change a spin: the stock is Unit 7's eye colour, which is pure
// presentation. That is a promise, not a current limitation - see docs/FEEL.md.
//
// Pure state in, pure state out, so the purchase rules are testable without a
// browser or a balance.
// ---------------------------------------------------------------------------

import { EYE_COLORS, DEFAULT_EYES } from './mascot.mjs';

export const SHOP_KEY = 'slotlab.shop';

/** Everything for sale. The default is not stock - it is what you start with. */
export const SHOP_ITEMS = Object.freeze(
  Object.entries(EYE_COLORS)
    .filter(([id]) => id !== DEFAULT_EYES)
    .map(([id, def]) => Object.freeze({
      id,
      kind: 'eyes',
      price: def.price,
      i18n: def.i18n,
    })),
);

/** What a brand-new player owns: the default, equipped. */
export function defaultShop() {
  return { owned: [DEFAULT_EYES], equipped: DEFAULT_EYES };
}

/**
 * Read a saved shop, repairing anything that does not make sense: an unknown
 * id, a duplicated one, or an equipped item that is not owned all fall back
 * instead of throwing. A corrupt save must never cost the player their tokens.
 */
export function parseShop(raw) {
  const fallback = defaultShop();
  if (raw === null || raw === undefined || raw === '') return fallback;

  let data = raw;
  if (typeof raw === 'string') {
    try { data = JSON.parse(raw); } catch { return fallback; }
  }
  if (!data || typeof data !== 'object') return fallback;

  const valid = new Set(Object.keys(EYE_COLORS));
  const owned = Array.isArray(data.owned)
    ? data.owned.filter((id) => typeof id === 'string' && valid.has(id))
    : [];
  // The default is free forever, even if a save forgot it.
  if (!owned.includes(DEFAULT_EYES)) owned.unshift(DEFAULT_EYES);

  const unique = [...new Set(owned)];
  const equipped = unique.includes(data.equipped) ? data.equipped : DEFAULT_EYES;
  return { owned: unique, equipped };
}

export function itemById(id) {
  return SHOP_ITEMS.find((item) => item.id === id) ?? null;
}

export function owns(shop, id) {
  return shop.owned.includes(id);
}

/**
 * Buy an item. The price is checked against the real balance, and the caller
 * is responsible for persisting both the returned shop and the balance - they
 * must always be written together or a reload could keep one and lose the
 * other.
 */
export function buyItem(shop, id, balance) {
  const item = itemById(id);
  if (!item) return { ok: false, reason: 'unknown', shop, balance };
  if (owns(shop, id)) return { ok: false, reason: 'owned', shop, balance };
  if (!Number.isFinite(balance) || balance < item.price) {
    return { ok: false, reason: 'funds', shop, balance };
  }
  return {
    ok: true,
    reason: 'bought',
    shop: { owned: [...shop.owned, id], equipped: id },
    balance: balance - item.price,
  };
}

/** Equip something already owned. Anything else is ignored, not an error. */
export function equipItem(shop, id) {
  if (!owns(shop, id)) return shop;
  return { ...shop, equipped: id };
}
