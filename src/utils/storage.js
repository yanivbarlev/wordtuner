/**
 * @module storage
 * @description Provides utility functions for interacting with Chrome's local storage.
 */

/**
 * Asynchronously retrieves data from Chrome's local storage.
 * @param {string|string[]|Object} keys - A key (string) or keys (array of strings or object) to identify the data to be retrieved.
 * @returns {Promise<Object>} A promise that resolves with an object containing the retrieved data.
 */
export const getStoredData = async (keys) => {
  try {
    const data = await chrome.storage.local.get(keys);
    return data;
  } catch (error) {
    console.error('Error retrieving data from storage:', error);
    return {};
  }
};

/**
 * Asynchronously saves data to Chrome's local storage.
 * @param {Object} items - An object which gives each key to store a new value.
 * @returns {Promise<void>} A promise that resolves when the data has been saved.
 */
export const setStoredData = async (items) => {
  try {
    await chrome.storage.local.set(items);
  } catch (error) {
    console.error('Error saving data to storage:', error);
  }
};

/**
 * Asynchronously removes data from Chrome's local storage.
 * @param {string|string[]} keys - A key (string) or keys (array of strings) for the data to remove.
 * @returns {Promise<void>} A promise that resolves when the data has been removed.
 */
export const removeStoredData = async (keys) => {
  try {
    await chrome.storage.local.remove(keys);
  } catch (error) {
    console.error('Error removing data from storage:', error);
  }
};

/**
 * Asynchronously retrieves cached data from Chrome's local storage, along with its timestamp.
 * Checks for expiry and returns null if expired or not found.
 * @param {string} key - The key for the cached data.
 * @param {number} expiryTimeMs - The expiry time in milliseconds.
 * @returns {Promise<Object|null>} A promise that resolves with the cached value if valid, or null.
 */
export const getCachedData = async (key, expiryTimeMs) => {
  try {
    const data = await chrome.storage.local.get(key);
    const cachedItem = data[key];

    if (cachedItem && cachedItem.timestamp && cachedItem.value) {
      const currentTime = Date.now();
      if (currentTime - cachedItem.timestamp < expiryTimeMs) {
        return cachedItem.value;
      } else {
        // Cache expired, remove it
        await removeStoredData(key);
      }
    }
    return null;
  } catch (error) {
    console.error('Error retrieving cached data:', error);
    return null;
  }
};

/**
 * Asynchronously saves data to Chrome's local storage with a timestamp for caching.
 * @param {string} key - The key for the cached data.
 * @param {any} value - The value to be cached.
 * @returns {Promise<void>} A promise that resolves when the data has been cached.
 */
export const setCachedData = async (key, value) => {
  try {
    const itemToCache = {
      value: value,
      timestamp: Date.now()
    };
    await chrome.storage.local.set({ [key]: itemToCache });
  } catch (error) {
    console.error('Error saving cached data:', error);
  }
}; 