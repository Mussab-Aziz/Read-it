const path = require('path');
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const projectRoot = __dirname;

const config = {
	watchFolders: [path.resolve(projectRoot, 'src')],
	resolver: {
		extraNodeModules: {
			'@': path.resolve(projectRoot, 'src'),
		},
	},
};

module.exports = mergeConfig(getDefaultConfig(projectRoot), config);
