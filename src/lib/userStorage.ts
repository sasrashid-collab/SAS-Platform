const LEGACY_GLOBAL_KEYS = new Set([
  "sas_lang",
  "sas_agreed",
  "sas_active_scope",
  "sas_user_email",
  "sas_secure_master_pin",
  "sas_secure_api_key",
  "sas_secure_github_token",
]);

let activeScope = typeof window !== "undefined"
  ? window.localStorage.getItem("sas_active_scope") || "guest"
  : "guest";

const scopedKey = (key: string, scope = activeScope) => `sas_scope:${scope}:${key}`;

export const sasStorage = {
  getItem(key: string): string | null {
    return window.localStorage.getItem(scopedKey(key));
  },

  setItem(key: string, value: string): void {
    window.localStorage.setItem(scopedKey(key), value);
  },

  removeItem(key: string): void {
    window.localStorage.removeItem(scopedKey(key));
  },

  storageKey(key: string): string {
    return scopedKey(key);
  },

  entries(): Array<[string, string]> {
    const prefix = `sas_scope:${activeScope}:`;
    const result: Array<[string, string]> = [];

    for (const fullKey of Object.keys(window.localStorage)) {
      if (!fullKey.startsWith(prefix)) continue;
      const value = window.localStorage.getItem(fullKey);
      if (value !== null) result.push([fullKey.slice(prefix.length), value]);
    }

    return result;
  },
};

/**
 * Switch browser-local data to the verified user's namespace.
 * Legacy unscoped SAS data is migrated only after an authenticated owner
 * profile is confirmed; ordinary accounts never inherit another user's data.
 *
 * Returns true when a reload is required so React state is re-initialized
 * from the selected namespace.
 */
export function setSasStorageScope(userId: string | null, isOwner: boolean): boolean {
  const nextScope = userId || "guest";
  const changed = nextScope !== activeScope;

  if (changed) {
    activeScope = nextScope;
    window.localStorage.setItem("sas_active_scope", nextScope);
  }

  let migrated = false;
  if (isOwner) {
    const migrationMarker = `sas_scope_migrated:${nextScope}`;
    if (window.localStorage.getItem(migrationMarker) !== "true") {
      const legacyKeys = Object.keys(window.localStorage).filter((key) =>
        key.startsWith("sas_") &&
        !LEGACY_GLOBAL_KEYS.has(key) &&
        !key.startsWith("sas_scope:") &&
        !key.startsWith("sas_scope_migrated:")
      );

      for (const legacyKey of legacyKeys) {
        const legacyValue = window.localStorage.getItem(legacyKey);
        if (legacyValue === null) continue;

        const targetKey = scopedKey(legacyKey, nextScope);
        if (window.localStorage.getItem(targetKey) === null) {
          window.localStorage.setItem(targetKey, legacyValue);
        }
        window.localStorage.removeItem(legacyKey);
        migrated = true;
      }

      window.localStorage.setItem(migrationMarker, "true");
      migrated = true;
    }
  }

  return changed || migrated;
}
