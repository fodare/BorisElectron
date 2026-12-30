let dataKey = null;
export const isUnlocked = () => dataKey !== null;

export function getKey() {
  if (!dataKey) throw new Error("The app is locked.");
  return dataKey;
}

export function unlock(key) {
  dataKey = key;
}

export function lock() {
  dataKey?.fill(0);
  dataKey = null;
}
