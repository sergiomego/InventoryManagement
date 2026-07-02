// Reemplaza el window.storage que solo existe dentro de Claude.ai
// por una versión que guarda los datos en el localStorage del navegador,
// para que la app funcione de forma 100% local en esta computadora.

const STORE_KEY = "sm-importaciones:store";

function readStore() {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
  } catch (e) {
    return {};
  }
}

function writeStore(store) {
  localStorage.setItem(STORE_KEY, JSON.stringify(store));
}

export const storage = {
  async get(key /*, shared */) {
    const store = readStore();
    if (!(key in store)) {
      throw new Error(`No existe la clave "${key}"`);
    }
    return { key, value: store[key], shared: false };
  },

  async set(key, value /*, shared */) {
    const store = readStore();
    store[key] = value;
    writeStore(store);
    return { key, value, shared: false };
  },

  async delete(key /*, shared */) {
    const store = readStore();
    delete store[key];
    writeStore(store);
    return { key, deleted: true, shared: false };
  },

  async list(prefix = "" /*, shared */) {
    const store = readStore();
    const keys = Object.keys(store).filter((k) => k.startsWith(prefix));
    return { keys, prefix, shared: false };
  },
};
