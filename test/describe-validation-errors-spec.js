/* eslint-env mocha */

'use strict'

const expect = require('chai').expect
const { validateForm } = require('@wmfs/cardscript-schema')
const describeValidationErrors = require('../lib/describe-validation-errors')

function errorsFor (card) {
  return describeValidationErrors(card, validateForm(card).errors)
}

describe('Validation error messages', () => {
  it('name the element and attribute at fault, without the allOf wrappers', () => {
    const card = {
      type: 'AdaptiveCard',
      version: '1.0',
      body: [
        {
          type: 'Container',
          items: [
            { id: 'state', type: 'Input.ChoiceSet', title: 'State', choices: [], validation: null }
          ]
        }
      ]
    }

    const errors = errorsFor(card)
    expect(errors).to.eql(['state (Input.ChoiceSet): validation is not of a type(s) object (got null)'])
  })

  it('use the element type when it has no id', () => {
    const card = {
      type: 'AdaptiveCard',
      version: '1.0',
      body: [{ type: 'TextBlock', text: 'Hello', tooltip: null }]
    }

    const errors = errorsFor(card)
    expect(errors).to.have.length(1)
    expect(errors[0]).to.match(/^TextBlock: tooltip is not of a type\(s\) string \(got null\)$/)
  })

  it('a valid card has no errors', () => {
    expect(errorsFor({ type: 'AdaptiveCard', version: '1.0', body: [{ type: 'TextBlock', text: 'Hello' }] })).to.eql([])
  })
})
