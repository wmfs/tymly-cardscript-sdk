const Auth0 = require('./Auth0')
const TymlySDK = require('./Tymly-sdk')

// Cardscript plugins (sc-34960): register each one at start-up, before any card is processed, e.g.
//   registerPlugin(require('@wmfs/tymly-address-picker/lib/plugin'))
const { registerPlugin, dates } = require('@wmfs/cardscript-schema')

// dates: how dates and times in a card are read and limited (sc-34894), for the app's date inputs
module.exports = { TymlySDK, Auth0, registerPlugin, dates }
