const path = require('path')
const Helpers = require('./helpers')
const redirects = require('./static-data/redirects.json')
const euHomeContent = require('./static-data/eu-home-content.json')
const ukHomeContent = require('./static-data/uk-home-content.json')
const { buildSearchIndex } = require('./search-index/build-index')

const ALL_PAGES_SCHEMA = `
  query {
    allMdx(
      filter: {
        frontmatter: { webhook: { ne: true }, order: { gt: 0 } }
      }
      sort: { fields: frontmatter___order }
    ) {
      edges {
        node {
          fileAbsolutePath
          fields {
            id
            order
            slug
            title
          }
        }
      }
    }
    allWebhooks: allMdx(
      filter: { frontmatter: { webhook: { eq: true } } }
    ) {
      edges {
        node {
          fileAbsolutePath
          fields {
            slug
          }
          frontmatter {
            title
          }
        }
      }
    }
  }
`

const REPOSITORY_OWNER = 'clearbank'
const REPOSITORY_NAME = 'clearbank.github.io'

module.exports = async ({ graphql, actions, reporter }) => {
  const endpointDocuments = require('../../data/endpoints.json')
  const { createPage, createRedirect } = actions

  redirects.forEach(redirect => createRedirect({
    fromPath: redirect.fromPath,
    toPath: redirect.toPath,
    statusCode: 200,
  }))

  const result = await graphql(ALL_PAGES_SCHEMA)

  if (result.errors) {
    console.log(result.errors)
    reporter.panicOnBuild(`Error while running GraphQL query.`)
    return
  }

  const { allMdx } = result.data
  const rootLevelPages = allMdx.edges
    .filter(edge => Helpers.isRootLevelDocContainer(edge.node.fields.slug))
  const ukMenu = rootLevelPages.filter(edge => edge.node.fields.slug.startsWith('/uk'))
  const euMenu = rootLevelPages.filter(edge => edge.node.fields.slug.startsWith('/eu'))

  const ukMenuItems = await Helpers.buildMenu(ukMenu, graphql)
  const euMenuItems = await Helpers.buildMenu(euMenu, graphql)

  const pullRequests = []

  createPage({
    path: '/uk',
    component: path.resolve('./src/templates/home.tsx'),
    context: {
      menuItems: ukMenuItems,
      articles: ukHomeContent.articles,
      guides: ukHomeContent.guides,
      intros: ukHomeContent.intros,
      pullRequests,
    },
  })

  createPage({
    path: '/eu',
    component: path.resolve('./src/templates/home.tsx'),
    context: {
      menuItems: euMenuItems,
      articles: euHomeContent.articles,
      guides: euHomeContent.guides,
      intros: euHomeContent.intros,
      pullRequests,
    },
  })

    // Create blog posts pages.
  allMdx.edges.forEach(({ node }) => {
    const { slug, id } = node.fields

    createPage({
      path: (slug || '/').replace('/index', ''),
      component: path.resolve('./src/templates/pages.tsx'),
      context: {
        id,
        slug,
        menuItems: slug.startsWith('/uk') ? ukMenuItems : euMenuItems,
        regexFilter: slug,
      },
    })
  })

  // Build and write the static search index. Wrapped in try/catch so a bug
  // here (e.g. an unreadable file) only logs a warning — it must never fail
  // the whole site build, since search is additive, not load-bearing.
  try {
    const searchNodes = allMdx.edges.map(({ node }) => ({
      slug: node.fields.slug,
      title: node.fields.title,
      order: node.fields.order,
      absolutePath: node.fileAbsolutePath,
    }))

    const webhooks = result.data.allWebhooks.edges.map(({ node }) => ({
      slug: node.fields.slug,
      title: node.frontmatter.title,
      absolutePath: node.fileAbsolutePath
    }))

    const searchIndex = buildSearchIndex(searchNodes, { webhooks, endpointDocuments })

    await Helpers.writefile(
      './static/search-index.json',
      searchIndex,
      `Wrote search index with ${searchIndex.length} entries.`
    )
  } catch (error) {
    reporter.warn(`Failed to build search index: ${error.message}`)
  }
}