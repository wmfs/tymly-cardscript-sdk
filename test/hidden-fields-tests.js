/* eslint-env mocha */

'use strict'

const expect = require('chai').expect
const Templates = require('../lib/Templates')

describe('Hidden fields (sc-35471)', () => {
  const templates = new Templates({ options: { imagesBaseUrl: '' } })
  const card = {
    body: [
      { type: 'Input.ChoiceSet', id: 'reason', choices: [{ title: 'Other', value: 'OTHER' }] },
      { type: 'Input.Text', id: 'reasonOther', showUnder: { id: 'reason', value: 'OTHER' } },
      { type: 'Input.Text', id: 'wide', showWhen: '$q.screen.gt.sm' }
    ]
  }
  const $q = { screen: { gt: { sm: true } } }

  it('lists the inputs hidden now, and leaves the data alone', () => {
    const data = { reason: 'A', reasonOther: 'Text' }
    expect(templates.hiddenFields(card, data, $q)).to.eql(['reasonOther'])
    expect(data).to.eql({ reason: 'A', reasonOther: 'Text' })
    expect(templates.hiddenFields(card, { reason: 'OTHER' }, $q)).to.eql([])
  })

  it('clears an answer the user has hidden, in a copy of the data', () => {
    const start = templates.trackHidden(card, { reason: 'OTHER', reasonOther: 'Text' })
    const data = { reason: 'A', reasonOther: 'Text' }
    const options = { start: templates.trackHidden(card, data, { start }), defaults: { reasonOther: '' } }
    expect(templates.clearHidden(card, data, options)).to.eql({ reason: 'A', reasonOther: '' })
    expect(data.reasonOther).to.equal('Text')
  })

  it('leaves an answer hidden since the card opened', () => {
    const data = { reason: 'A', reasonOther: 'Text' }
    expect(templates.clearHidden(card, data, { start: templates.trackHidden(card, data) })).to.eql(data)
  })
})
