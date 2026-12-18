// Turns cardscript schema errors into messages that name the element at fault (sc-35345), e.g.
//   state (Input.ChoiceSet): validation is not of a type(s) object (got null)
// "does not match allOf/anyOf/oneOf" errors only wrap the real ones, so they're left out.

const WRAPPERS = ['allOf', 'anyOf', 'oneOf']

module.exports = function describeValidationErrors (card, errors = []) {
  const leaves = errors.filter(e => !WRAPPERS.includes(e.name))
  const shown = leaves.length > 0 ? leaves : errors

  return [...new Set(shown.map(e => describe(card, e)))]
}

function describe (card, error) {
  const path = Array.isArray(error.path) ? error.path : []

  // The nearest element (an object with a type) on the way to the bad value
  let node = card
  let element = null
  let elementDepth = 0
  for (let i = 0; i < path.length; i++) {
    if (node === null || typeof node !== 'object') break
    if (isElement(node) && i > 0) {
      element = node
      elementDepth = i
    }
    node = node[path[i]]
  }

  const attribute = formatPath(path.slice(elementDepth))
  const where = element
    ? `${element.id ? `${element.id} (${element.type})` : element.type}: `
    : ''
  const what = attribute ? `${attribute} ${error.message}` : error.message
  const got = error.name === 'type' ? ` (got ${preview(error.instance)})` : ''
  const at = element ? '' : ` at ${formatPath(path) || 'card'}`

  return `${where}${what}${got}${at}`
}

function isElement (node) {
  return !Array.isArray(node) && typeof node.type === 'string'
}

function formatPath (path) {
  return path
    .map((key, i) => (typeof key === 'number' ? `[${key}]` : `${i === 0 ? '' : '.'}${key}`))
    .join('')
}

function preview (value) {
  if (value === undefined) return 'undefined'
  const text = JSON.stringify(value)
  return text.length > 40 ? `${text.slice(0, 37)}...` : text
}
