const test = require('ava');
const { ESLint } = require('eslint');

async function runEslint(str, conf) {
	const linter = new ESLint({
		overrideConfigFile: true,
		overrideConfig: conf
	});

	const results = await linter.lintText(str, { filePath: 'test.js' });
	return results[0].messages;
}

test('main', async t => {
	const conf = require('../');

	t.true(Array.isArray(conf));
	t.true(typeof conf[0].rules === 'object');

	const errors = await runEslint('\"use strict\";\nconsole.log(\'unicorn\')\n', conf);
	t.is(errors[0].ruleId, 'quotes');
});

test('browser', async t => {
	const conf = require('../browser');

	t.true(Array.isArray(conf));

	const errors = await runEslint('\"use strict\";\nprocess.exit();\n', conf);
	t.is(errors[0].ruleId, 'no-undef');
});

async function undefinedNames(str, conf) {
	const errors = await runEslint(str, conf);
	return errors.filter(error => error.ruleId === 'no-undef').map(error => error.message);
}

test('main knows the Node.js globals, and not the browser ones', async t => {
	const conf = require('../');

	t.deepEqual(await undefinedNames('\"use strict\";\nsetImmediate(() => new URL(\"https://qooxdoo.org\"));\n', conf), []);
	t.deepEqual(await undefinedNames('\"use strict\";\nnew KeyboardEvent(\"keydown\");\n', conf),
		['\'KeyboardEvent\' is not defined.']);
});

test('browser knows the browser globals, and not the Node.js ones', async t => {
	const conf = require('../browser');

	t.deepEqual(await undefinedNames('\"use strict\";\ngetComputedStyle(new KeyboardEvent(\"keydown\").target);\n', conf), []);
	t.deepEqual(await undefinedNames('\"use strict\";\nsetImmediate(() => Buffer.from(\"a\"));\n', conf),
		['\'setImmediate\' is not defined.', '\'Buffer\' is not defined.']);
});
