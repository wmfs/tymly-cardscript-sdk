const Auth0 = require('./Auth0')
const TymlySDK = require('./Tymly-sdk')

// Cardscript plugins (sc-34960): register each one at start-up, before any card is processed, e.g.
//   registerPlugin(require('@wmfs/tymly-address-picker/lib/plugin'))
const { registerPlugin } = require('@wmfs/cardscript-schema')

module.exports = { TymlySDK, Auth0, registerPlugin }
