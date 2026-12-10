import React from 'react'
import { graphql, HeadFC } from 'gatsby'

import HomePage from 'src/containers/homepage'


const Home = (props: any) => {

  return (
    <>
      <HomePage {...props}/>
    </>
  )
}

export default Home
// export const Head = DocHead;

// TODO: Use fragments for these page queries
// and share them between the doc template and this homepage
export const pageQuery = graphql`
  query {
    site {
      siteMetadata {
        title
        docsLocation
      }
    }
  }
`

export const Head: HeadFC = ({ location }) => {
  const isEu = location.pathname.startsWith('/eu')
  const region = isEu ? 'EU' : 'UK'
  const canonical = `https://clearbank.github.io/${isEu ? 'eu' : 'uk'}/`

  return (
    <>
      <title>ClearBank Developer Portal | {region} API Documentation</title>
      <meta
        name="description"
        content={`Explore ClearBank ${region} API documentation, integration guides and developer resources.`}
      />
      <link rel="canonical" href={canonical} />
    </>
  )
}