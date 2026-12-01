const {
  deriveRegion,
  buildBreadcrumb,
  groupNodesBySlug,
  buildSearchIndex
} = require('./build-index')

describe('deriveRegion', () => {
  test('derives uk from a uk slug', () => {
    expect(deriveRegion('/uk/docs/gbp-payments/chaps')).toBe('uk')
  })

  test('derives eu from an eu slug', () => {
    expect(deriveRegion('/eu/docs/sepa/credit-transfer')).toBe('eu')
  })
})

describe('buildBreadcrumb', () => {
  test('builds a region-only breadcrumb for a top-level region home page', () => {
    expect(buildBreadcrumb('/uk')).toEqual(['UK'])
  })

  test('builds a region-only breadcrumb for a root doc container page', () => {
    // /uk/docs/gbp-payments is itself the "GBP Payments" section landing
    // page - its own title already conveys that, so the breadcrumb above
    // it is just the region.
    expect(buildBreadcrumb('/uk/docs/gbp-payments')).toEqual(['UK'])
  })

  test('builds a region + section breadcrumb for a leaf page', () => {
    expect(buildBreadcrumb('/uk/docs/gbp-payments/chaps')).toEqual(['UK', 'Gbp Payments'])
  })

  test('builds a region + section breadcrumb for an eu leaf page', () => {
    expect(buildBreadcrumb('/eu/docs/multi-currency/fx-trade')).toEqual(['EU', 'Multi Currency'])
  })
})

describe('groupNodesBySlug', () => {
  test('groups nodes sharing a slug and sorts them by order', () => {
    const nodes = [
      { slug: '/uk/docs/gbp-payments/chaps', order: 2, title: 'CHAPS', absolutePath: 'b.mdx' },
      { slug: '/uk/docs/gbp-payments/chaps', order: 1, title: 'CHAPS', absolutePath: 'a.mdx' }
    ]

    const groups = groupNodesBySlug(nodes)

    expect(groups).toHaveLength(1)
    expect(groups[0].map(n => n.absolutePath)).toEqual(['a.mdx', 'b.mdx'])
  })

  test('keeps nodes with different slugs in separate groups', () => {
    const nodes = [
      { slug: '/uk/docs/gbp-payments/chaps', order: 1, title: 'CHAPS', absolutePath: 'a.mdx' },
      { slug: '/uk/docs/gbp-payments/bacs', order: 1, title: 'BACS', absolutePath: 'b.mdx' }
    ]

    const groups = groupNodesBySlug(nodes)

    expect(groups).toHaveLength(2)
  })
})

describe('buildSearchIndex', () => {
  // Fake file contents keyed by absolutePath, injected via readFile so no
  // real filesystem access happens in this test.
  const fakeFiles = {
    'chaps.mdx': [
      '---',
      'title: "CHAPS"',
      '---',
      '',
      'Intro paragraph about CHAPS payments.',
      '',
      '## Sending a payment',
      '',
      'Use the customer-payments endpoint.'
    ].join('\n'),
    'chaps-extra.mdx': [
      '---',
      'title: "CHAPS extra"',
      '---',
      '',
      '## Returning a payment',
      '',
      'Use the return-payments endpoint.'
    ].join('\n')
  }

  const readFile = (absolutePath: string) => {
    if (!(absolutePath in fakeFiles)) {
      throw new Error(`No fake file registered for ${absolutePath}`)
    }
    return fakeFiles[absolutePath]
  }

  test('produces one item per section, with page-level region/title/breadcrumb/path', () => {
    const nodes = [
      { slug: '/uk/docs/gbp-payments/chaps', order: 5, title: 'CHAPS', absolutePath: 'chaps.mdx' }
    ]

    const items = buildSearchIndex(nodes, { readFile })

    expect(items).toHaveLength(2)
    items.forEach(item => {
      expect(item.region).toBe('uk')
      expect(item.title).toBe('CHAPS')
      expect(item.breadcrumb).toEqual(['UK', 'Gbp Payments'])
      expect(item.path).toBe('/uk/docs/gbp-payments/chaps')
    })

    expect(items[0].heading).toBeNull()
    expect(items[0].text).toContain('Intro paragraph about CHAPS payments.')

    expect(items[1].heading).toBe('Sending a payment')
    expect(items[1].anchor).toBe('sending-a-payment')
    expect(items[1].text).toContain('customer-payments endpoint')
  })

  test('aggregates multiple mdx nodes sharing one slug into one set of results, without duplicating the page', () => {
    const nodes = [
      { slug: '/uk/docs/gbp-payments/chaps', order: 2, title: 'CHAPS extra', absolutePath: 'chaps-extra.mdx' },
      { slug: '/uk/docs/gbp-payments/chaps', order: 1, title: 'CHAPS', absolutePath: 'chaps.mdx' }
    ]

    const items = buildSearchIndex(nodes, { readFile })

    // Every item still points at the same single page path - this is the
    // "multiple mdx nodes aggregate into one URL" case from doc.tsx, and
    // the index must not fragment it into separate pseudo-pages.
    const uniquePaths = new Set(items.map(item => item.path))
    expect(uniquePaths.size).toBe(1)

    // Page title comes from the lowest-order node (chaps.mdx, order 1),
    // even though chaps-extra.mdx (order 2) is processed second.
    expect(items.every(item => item.title === 'CHAPS')).toBe(true)

    const headings = items.map(item => item.heading)
    expect(headings).toEqual([null, 'Sending a payment', 'Returning a payment'])
  })

  test('generates unique ids across sections and nodes', () => {
    const nodes = [
      { slug: '/uk/docs/gbp-payments/chaps', order: 1, title: 'CHAPS', absolutePath: 'chaps.mdx' }
    ]

    const items = buildSearchIndex(nodes, { readFile })
    const ids = items.map(item => item.id)

    expect(new Set(ids).size).toBe(ids.length)
  })

  test('indexes a shared webhook under each host page', () => {
    const nodes = [
      { slug: '/uk/docs/accounts/one', order: 1, title: 'Page one', absolutePath: 'one.mdx' },
      { slug: '/uk/docs/accounts/two', order: 1, title: 'Page two', absolutePath: 'two.mdx' }
    ]
    const files = {
      'one.mdx': "<WebhookPlaceholder render='account-created' />",
      'two.mdx': '<WebhookPlaceholder render="account-created" />',
      'webhook.mdx': '---\ntitle: Account Created webhook\n---\n\n#### Payload\n\nAccountId identifies the account.'
    }
    const webhooks = [
      { slug: '/account-created', title: 'Account Created webhook', absolutePath: 'webhook.mdx' }
    ]
    const readFile = (file: string) => files[file]

    const items = buildSearchIndex(nodes, { readFile, webhooks })
      .filter(item => item.heading === 'Account Created webhook')

    expect(items).toHaveLength(2)
    expect(items.map(item => item.path)).toEqual([
      '/uk/docs/accounts/one',
      '/uk/docs/accounts/two'
    ])
    expect(items.every(item => item.anchor === 'account-created-webhook')).toBe(true)
    expect(items.every(item => item.text.includes('AccountId'))).toBe(true)
    expect(items.every(item => item.kind === 'webhook')).toBe(true)
    expect(new Set(items.map(item => item.id)).size).toBe(2)
  })

    test('reports a missing webhook reference', () => {
  const nodes = [
    { slug: '/uk/docs/accounts', order: 1, title: 'Accounts', absolutePath: 'page.mdx' }
  ]

  expect(() => buildSearchIndex(nodes, {
    readFile: () => '<WebhookPlaceholder render="missing" />',
    webhooks: []
  })).toThrow('Webhook "missing" referenced by "page.mdx" was not found.')
})

test('reports duplicate webhook slugs', () => {
  const webhooks = [
    { slug: '/account-created', title: 'First', absolutePath: 'first.mdx' },
    { slug: '/account-created', title: 'Second', absolutePath: 'second.mdx' }
  ]

  expect(() => buildSearchIndex([], { webhooks }))
    .toThrow('Duplicate webhook slug: /account-created')
})

test('preserves endpoint field and version metadata on each host page', () => {
  const nodes = [
    { slug: '/uk/docs/accounts', order: 1, title: 'UK accounts', absolutePath: 'uk.mdx' },
    { slug: '/eu/docs/accounts', order: 1, title: 'EU accounts', absolutePath: 'eu.mdx' }
  ]
  const source = '<EndpointBlock title="Create account" type="post" endpoints={[{ path: "/accounts", version: "1.0.Accounts" }]} />'
  const endpointDocuments = {
    '1.0.Accounts': {
      paths: {
        '/accounts': {
          post: {
            deprecated: true,
            requestBody: {
              content: {
                'application/json': {
                  schema: {
                    properties: {
                      accountName: { type: 'string' }
                    }
                  }
                }
              }
            },
            responses: {}
          }
        }
      }
    }
  }

  const items = buildSearchIndex(nodes, {
    readFile: () => source,
    endpointDocuments
  }).filter(item => item.method)

  expect(items).toHaveLength(2)
  expect(items.map(item => item.path)).toEqual(nodes.map(node => node.slug))
  expect(items.map(item => item.region)).toEqual(['uk', 'eu'])
  items.forEach(item => {
    expect(item).toMatchObject({
      apiVersion: '1.0.Accounts',
      deprecated: true,
      fields: ['accountName'],
      isDefaultVersion: true,
      anchor: 'create-account'
    })
  })
  expect(new Set(items.map(item => item.id)).size).toBe(2)
})

  test.each(['uk', 'eu'])(
    'excludes private Direct pages for %s without excluding public direct-debit docs',
    region => {
      const publicPath = `/${region}/docs/payments/direct-debit`
      const nodes = [
        {
          slug: `/${region}/direct`,
          order: 1,
          title: 'Private landing',
          absolutePath: 'private-root.mdx'
        },
        {
          slug: `/${region}/direct/private-endpoint`,
          order: 1,
          title: 'Private endpoint',
          absolutePath: 'private-endpoint.mdx'
        },
        {
          slug: publicPath,
          order: 1,
          title: 'Direct debit',
          absolutePath: 'public.mdx'
        }
      ]
      const readFile = jest.fn(() => 'Public direct-debit documentation.')

      const items = buildSearchIndex(nodes, { readFile })

      expect(items).toHaveLength(1)
      expect(items[0].path).toBe(publicPath)
      expect(readFile).toHaveBeenCalledTimes(1)
      expect(readFile).toHaveBeenCalledWith('public.mdx', 'utf8')
    }
  )

})
