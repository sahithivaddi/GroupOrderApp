const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const exclusionList = [
  // CMake / native build intermediates — these get created and deleted
  // rapidly during Gradle builds and crash Metro's watcher (ENOENT).
  /.\/android\/\.cxx\/./,
  /.\/android\/build\/./,
  /.\/ios\/build\/./,
];
const config = {
  resolver: {
    blockList: exclusionList,
  },
};
module.exports = mergeConfig(getDefaultConfig(__dirname), config);
