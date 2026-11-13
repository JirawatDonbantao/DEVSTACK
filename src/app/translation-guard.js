// Browser translation (Chrome/Google Translate, Edge, Safari) replaces the page's text nodes with its own
// <font> elements. React still points at the original text nodes, so when it later removes or moves one
// it calls removeChild/insertBefore on a node that is no longer there and the whole page crashes.
// This guard (the workaround discussed in React issue #11538) skips those impossible operations
// instead of throwing, so translated pages keep working. Loaded before React in app/layout.js.
export const translationGuard = `(() => {
  if (typeof Node !== "function" || !Node.prototype || Node.prototype.__devstackTranslationGuard) return;
  Node.prototype.__devstackTranslationGuard = true;
  const removeChild = Node.prototype.removeChild;
  Node.prototype.removeChild = function (child) {
    if (child.parentNode !== this) return child;
    return removeChild.apply(this, arguments);
  };
  const insertBefore = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function (newNode, referenceNode) {
    if (referenceNode && referenceNode.parentNode !== this) return insertBefore.call(this, newNode, null);
    return insertBefore.apply(this, arguments);
  };
})();`;
