const createHoverProvider = require("./hoverProvider");
const createCompletionProvider = require("./completionProvider");

const SUPPORTED_LANGUAGES = ["html", "javascriptreact", "typescriptreact"];

/**
 * Entry point when the extension is activated.
 *
 * @param {import('vscode').ExtensionContext} context
 */
function activate(context) {
  const hoverProvider = createHoverProvider({
    languages: SUPPORTED_LANGUAGES,
  });

  const completionProvider = createCompletionProvider({
    languages: SUPPORTED_LANGUAGES,
  });

  context.subscriptions.push(hoverProvider, completionProvider);

  console.log("HTML J/Tsx SnipDoc is active.");
}

function deactivate() {}

module.exports = {
  activate,
  deactivate,
};
