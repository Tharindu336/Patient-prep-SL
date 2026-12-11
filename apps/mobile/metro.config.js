// Expo SDK 52+ detects npm workspaces automatically: it watches the monorepo root
// and resolves hoisted node_modules, so packages/shared is picked up with no extra config.
const { getDefaultConfig } = require("expo/metro-config");

module.exports = getDefaultConfig(__dirname);
