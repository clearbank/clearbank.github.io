const env = require('dotenv')
const config = require('./config')

env.config()

const plugins = [
  {
  resolve: 'gatsby-plugin-sitemap',
  options: {
    excludes: [
      '/uk/direct',
      '/uk/direct/**',
      '/eu/direct',
      '/eu/direct/**',
      '/homepage',
      '/'
    ]
  }
},
  'gatsby-plugin-sharp',
  {
    resolve: `gatsby-plugin-styled-components`,
    options: {
      displayName: process.env.NODE_ENV === 'development'
    }
  },
  {
    resolve: 'gatsby-plugin-react-svg',
    options: {
      rule: {
        include: /\.inline\.svg$/
      }
    }
  },
  'gatsby-plugin-emotion',
  'gatsby-plugin-typescript',
  'gatsby-plugin-root-import',
  `gatsby-transformer-json`,
  {
    resolve: 'gatsby-source-filesystem',
    options: {
      name: 'docs',
      path: `${__dirname}/content/`
    }
  },
  {
    resolve: 'gatsby-source-filesystem',
    options: {
      name: 'webhooks',
      // Webhook docs are `.mdx` files kept in `data/webhooks/`. See
      // gatsby/node/onPreBootstrap.js for why there is no webhooks.json manifest.
      path: `${__dirname}/data/webhooks/`
    }
  },
  {
    resolve: 'gatsby-plugin-mdx',
    options: {
      gatsbyRemarkPlugins: [
        {
          resolve: 'gatsby-remark-images',
          options: {
            maxWidth: 1035,
            sizeByPixelDensity: true
          }
        },
        {
          resolve: 'gatsby-remark-copy-linked-files'
        }
      ],
      extensions: ['.mdx', '.md']
    }
  },
  {
    resolve: `gatsby-plugin-gtag`,
    options: {
      // your google analytics tracking id
      trackingId: config.gatsby.gaTrackingId,
      // Puts tracking script in the head instead of the body
      head: true,
      // enable ip anonymization
      anonymize: false
    }
  },
  {
    resolve: 'gatsby-source-filesystem',
    options: {
      name: 'fonts',
      path: `${__dirname}/src/assets/fonts/`
    }
  },
  {
    resolve: 'gatsby-source-filesystem',
    options: {
      name: 'images',
      path: `${__dirname}/src/assets/images/`
    }
  },
  'gatsby-plugin-client-side-redirect',
  /*{
    resolve: "gatsby-source-graphql",
    options: {
      typeName: "GitHub",
      fieldName: "github",
      url: "https://api.github.com/graphql",
      headers: {
        Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      },
    },
  },*/
]
// check and add pwa functionality
if (config.pwa && config.pwa.enabled && config.pwa.manifest) {
  plugins.push({
    resolve: `gatsby-plugin-manifest`,
    options: { ...config.pwa.manifest }
  })
  plugins.push({
    resolve: 'gatsby-plugin-offline',
    options: {
      appendScript: require.resolve(`./src/custom-sw-code.js`)
    }
  })
} else {
  plugins.push('gatsby-plugin-remove-serviceworker')
}
module.exports = {
  pathPrefix: config.gatsby.pathPrefix,
  siteMetadata: {
    title: config.siteMetadata.title,
    description: config.siteMetadata.description,
    docsLocation: config.siteMetadata.docsLocation,
    ogImage: config.siteMetadata.ogImage,
    favicon: config.siteMetadata.favicon,
    logo: {
      link: config.header.logoLink ? config.header.logoLink : '/',
      image: config.header.logo
    }, // backwards compatible
    headerTitle: config.header.title,
    githubUrl: config.header.githubUrl,
    helpUrl: config.header.helpUrl,
    tweetText: config.header.tweetText,
    headerLinks: config.header.links,
    siteUrl: config.gatsby.siteUrl
  },
  trailingSlash: 'never',
  plugins: plugins
}
