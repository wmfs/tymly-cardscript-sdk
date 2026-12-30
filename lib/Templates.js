const { validateForm: validator, collections, visibility } = require('@wmfs/cardscript-schema')
const quasarConverter = require('@wmfs/cardscript-to-quasar')
const extractDefaults = require('@wmfs/cardscript-extract-defaults')
const extractToc = require('@wmfs/cardscript-table-of-contents')
const extractLists = require('@wmfs/cardscript-extract-lists')
const extractGraphs = require('@wmfs/cardscript-extract-graphs')
const extractVuelidate = require('@wmfs/cardscript-to-vuelidate')
const sdk = require('@wmfs/cardscript-vue-sdk')

module.exports = class Templates {
  constructor (client) {
    this.imageSourceTemplate = client.options.imagesBaseUrl + '/${imagePath}' // eslint-disable-line
    this.db = client.db
    this.store = client.options.appStore
  }

  async load (id) {
    if (id) {
      const template = await this.db.templates.get(id)
      const rawTemplate = {
        uiName: id,
        ...template,
        ...await this.processCardscript(template)
      }

      if (rawTemplate) {
        this.store.setTemplate(JSON.parse(JSON.stringify(rawTemplate)))
        return true
      } else {
        return false
      }
    } else {
      const templates = await this.db.templates.toArray()
      this.store.setTemplates(templates)
    }
  }

  /**
   * Function to store from user query to indexedDB
   * @param {Object} userQuery result of userQuery
   */
  async persistFromUserQuery (userQuery) {
    const startTime = Date.now()

    const _modified = new Date()

    const cardsToRemove = userQuery.remove.cards
      ? userQuery.remove.cards
        .map(card => this.store.templates.find(t => `${t.namespace}_${t.name}_${t.version.replace(/\./g, '_')}` === card))
        .filter(template => template)
        .map(template => template.uiName)
      : []

    const cardsToAdd = userQuery.add.cards
      ? Object
        .values(userQuery.add.cards)
        .filter(card => card.type && card.type === 'AdaptiveCard')
        .map(card => {
          const uiName = `${card.namespace}_${card.name}`
          return { uiName, ...card, _modified }
        })
      : []

    if (cardsToRemove.length) await this.db.templates.bulkDelete(cardsToRemove)
    if (cardsToAdd.length) await this.db.templates.bulkPut(cardsToAdd)

    console.log(`Persisted templates in ${Date.now() - startTime}ms`)
  }

  // /**
  //  * Load templates from indexedDB to store
  //  @example
  //  await sdk.templates.load()
  //  */
  // async load () {
  //   // todo: probably should change store to be object, so easier to access card via uiName
  //   const data = await this.db.templates.toArray()
  //   this.store('templates', data)
  // }

  /**
   * Unload templates from indexedDB
   * @example
   *  sdk.templates.unloadTemplates()
   */
  unloadTemplates () {
    // todo
    // this.db.templates = {}
  }

  /**
   * Processes a cardscript object to prepare for rendering
   * @param {Object} card JSON object of Cardscript to be processed
   * @example
   *  sdk.templates.processCardscript(card)
   * @returns {Object} Processed cardscript JSON
   */
  async processCardscript (card) {
    const r = {}

    const validatorOutput = validator(card)

    if (validatorOutput.elementsValid) {
      const defaultValues = await extractDefaults(card)
      const defaultInternals = sdk.getDefaultInternals(card)
      defaultInternals.cardListDefaults = defaultValues.cardLists
      r.toc = extractToc(card)
      r.quasarTemplate = quasarConverter(
        card,
        {
          imageSourceTemplate: `url(${this.imageSourceTemplate})`
        }
      ).template
      r.lists = extractLists(card)
      r.graphs = extractGraphs(card)
      r.data = defaultValues.rootView
      r.internals = defaultInternals
    } else {
      throw new Error(`${validatorOutput.errors[0].property} ${validatorOutput.errors[0].message}`)
    }

    return r
  }

  extractVuelidate (card) {
    return extractVuelidate(card)
  }

  extractDefaults (card) {
    return extractDefaults(card)
  }

  /**
   * Ids of the inputs that are hidden now, by showWhen or showUnder
   * @param {Object} card Cardscript JSON
   * @param {Object} data the card's data
   * @param {Object} $q Quasar's $q, for conditions on screen size
   * @example
   *  sdk.templates.hiddenFields(card, data, this.$q)
   * @returns {string[]}
   */
  hiddenFields (card, data, $q) {
    return visibility.hiddenFields(card.body, data, $q)
  }

  /**
   * The answers that have been hidden, and unchanged, since the card opened. Call it when the card opens, and
   * again with the last result (start) each time the data changes
   * @param {Object} card Cardscript JSON
   * @param {Object} data the card's data
   * @param {Object} options { start, before }: see visibility.trackHidden in @wmfs/cardscript-schema
   * @example
   *  sdk.templates.trackHidden(card, data, { start })
   * @returns {Object} plain data, to save with a draft
   */
  trackHidden (card, data, options) {
    return visibility.trackHidden(card.body, data, options)
  }

  /**
   * The data to submit: a copy, with the answers the user has hidden back to their defaults
   * @param {Object} card Cardscript JSON
   * @param {Object} data the card's data
   * @param {Object} options { start, defaults }: start from trackHidden, defaults from processCardscript (data)
   * @example
   *  sdk.templates.clearHidden(card, data, { start, defaults: template.data })
   * @returns {Object}
   */
  clearHidden (card, data, options) {
    return visibility.clearHidden(card.body, data, options)
  }

  collections () {
    return collections
  }
}
