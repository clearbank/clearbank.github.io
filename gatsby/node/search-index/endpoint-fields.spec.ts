const { extractEndpointFields } = require('./endpoint-fields')

describe('extractEndpointFields', () => {
  test('extracts parameters and nested request and response fields', () => {
    const document = {
      paths: {
        '/accounts': {
          post: {
            parameters: [
              { name: 'accountId', in: 'query', schema: { type: 'string' } }
            ],
            requestBody: {
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      creditReferenceInformation: {
                        type: 'object',
                        properties: {
                          reference: { type: 'string' }
                        }
                      }
                    }
                  }
                }
              }
            },
            responses: {
              '200': {
                content: {
                  'application/json': {
                    schema: {
                      type: 'object',
                      properties: {
                        accounts: {
                          type: 'array',
                          items: {
                            type: 'object',
                            properties: {
                              accountId: { type: 'string' }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }

    expect(extractEndpointFields(document, '/accounts', 'post')).toEqual([
      'accountId',
      'creditReferenceInformation',
      'reference',
      'accounts'
    ])
  })
    test('handles schema references and recursive models', () => {
    const document = {
      components: {
        schemas: {
          Account: {
            type: 'object',
            properties: {
              accountId: { type: 'string' },
              children: {
                type: 'array',
                items: { $ref: '#/components/schemas/Account' }
              }
            },
            allOf: [{
              properties: {
                creditReferenceInformation: { type: 'string' }
              }
            }]
          }
        }
      },
      paths: {
        '/accounts': {
          get: {
            responses: {
              '200': {
                content: {
                  'application/json': {
                    schema: { $ref: '#/components/schemas/Account' }
                  }
                }
              }
            }
          }
        }
      }
    }

    expect(extractEndpointFields(document, '/accounts', 'get')).toEqual([
      'accountId',
      'children',
      'creditReferenceInformation'
    ])
  })

  test('reports an endpoint that does not exist', () => {
    expect(() => extractEndpointFields({ paths: {} }, '/missing', 'get'))
      .toThrow('Cannot index endpoint: GET /missing was not found.')
  })
})