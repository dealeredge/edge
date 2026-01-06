const nodeExternals = require('webpack-node-externals');

module.exports = function (options) {
  return {
    ...options,
    externals: [
      nodeExternals({
        // Allow bundling of non-native modules from node_modules
        allowlist: [],
        // Look in the monorepo root node_modules as well
        modulesDir: '../../node_modules',
      }),
      nodeExternals({
        modulesDir: 'node_modules',
      }),
    ],
  };
};
