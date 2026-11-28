// Expo's default Metro setup. Studio's worker points the transform cache at a folder of its own
// (STUDIO_METRO_CACHE), so every app it builds reuses the work already done on the packages.
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);
if (process.env.STUDIO_METRO_CACHE) {
  const { FileStore } = require("metro-cache");
  config.cacheStores = [new FileStore({ root: process.env.STUDIO_METRO_CACHE })];
}
module.exports = config;
