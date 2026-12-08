'use strict';
const globals = require('globals');
const baseConfig = require('./index.js');

// The Node.js globals of the base config which a browser does not have
const nodeOnlyGlobals = Object.fromEntries(
	Object.keys(globals.node)
		.filter(name => !(name in globals.browser))
		.map(name => [name, "off"])
);

module.exports = [
	...baseConfig,
	{
		languageOptions: {
			globals: {
				...nodeOnlyGlobals,
				...globals.browser,
				// Qooxdoo globals
				q: "readonly",
				qx: "readonly",
				qxWeb: "readonly"
			}
		},
		rules: {
			'no-console': 'error'
		}
	}
];
