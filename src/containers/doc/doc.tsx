import React from 'react'
import { MDXRenderer } from 'gatsby-plugin-mdx'
import kebabCase from 'lodash.kebabcase'

import { Layout } from 'src/components'
import GithubConnector from 'src/components/github-connector'
import { rawContentUrl } from 'src/helpers/githubSource'

import config from '../../../config'

import * as Styles from './doc.styles'

import 'src/components/styles.css'

import { Link } from 'gatsby'
import { IMenu } from 'src/components/menu/menu.types'

export default function Doc(props: any) {
  const { data } = props;
  
  if (!data) {
    return null
  }

  const pageTitle = data.mdx.fields.title
  const pageId = kebabCase(data.mdx.fields.title.toLowerCase())

  const currentPath = (
    props.pageContext.slug || data.mdx.fields.slug || props.location?.pathname || ''
  ).replace(/\/+$/, '')

  const region = currentPath.split('/').filter(Boolean)[0] === 'eu' ? 'eu' : 'uk'
  const menuItems: IMenu[] = props.pageContext.menuItems || []

  const parentCategory = menuItems.find(({ menuItem }) => {
    const categoryPath = menuItem.slug.replace(/\/+$/, '')

    return (
      categoryPath !== '' &&
      categoryPath !== currentPath &&
      currentPath.startsWith(`${categoryPath}/`)
    )
  })

  const firstSubItem = parentCategory?.subMenuItems?.[0]
  const parentCategoryPath =
    firstSubItem?.leafMenuItems?.[0]?.fields.slug ||
    firstSubItem?.fields.slug ||
    parentCategory?.menuItem.slug

  return (
        <Layout
      {...props}
      articleBreadcrumb={
        <Styles.ArticleBreadcrumb aria-label='Breadcrumb'>
          <Link to={`/${region}`}>Home</Link>

          {parentCategory && parentCategoryPath && (
            <>
              <span aria-hidden='true'> / </span>
              <Link to={parentCategoryPath}>{parentCategory.menuItem.title}</Link>
            </>
          )}

          <span aria-hidden='true'> / </span>
          <span aria-current='page'>{pageTitle}</span>
        </Styles.ArticleBreadcrumb>
      }
    >
      <Styles.Page className='page' id={`doc-page-${pageId}`} key={pageId}>
        <Styles.Title id='pageTitle' className="page-menu-entry">
          {pageTitle}
        </Styles.Title>
        {data.pageContent.edges.map(({ node }, index: number) => {
          const filePath = `${config.header.githubDocsRoot}${node.fields.slug}.mdx`

          return (
            <>
              <MDXRenderer key={node.id}>{node.body}</MDXRenderer>
              <Styles.ShareContainer isFirstEntry={index === 0}>
                <GithubConnector filePath={filePath} />
              </Styles.ShareContainer>
            </>
          )
        })}
      </Styles.Page>
    </Layout>
  )
}

export const Head: React.FC<any> = ({ data }) => {
  const { mdx } = data;
  // meta tags
  const metaTitle = mdx.frontmatter.metaTitle
  const metaDescription = mdx.frontmatter.metaDescription
  let canonicalUrl = config.gatsby.siteUrl
  canonicalUrl =
    config.gatsby.pathPrefix !== '/'
      ? canonicalUrl + config.gatsby.pathPrefix
      : canonicalUrl
  canonicalUrl = canonicalUrl + mdx.fields.slug

  // Point automated readers at the raw Markdown source, since the rendered page
  // collapses schemas/examples behind dropdowns.
  const markdownSourceUrl = rawContentUrl(mdx.fields.slug)

  return (
    <>
      {metaTitle ? <title>{metaTitle} | ClearBank Developer Portal</title> : null}
      {metaTitle ? <meta name='title' content={metaTitle} /> : null}
      {metaDescription ? (
        <meta name='description' content={metaDescription} />
      ) : null}
      {metaTitle ? <meta property='og:title' content={metaTitle} /> : null}
      {metaDescription ? (
        <meta property='og:description' content={metaDescription} />
      ) : null}
      {metaTitle ? (
        <meta property='twitter:title' content={metaTitle} />
      ) : null}
      {metaDescription ? (
        <meta property='twitter:description' content={metaDescription} />
      ) : null}
      <link rel='canonical' href={canonicalUrl} />
      {markdownSourceUrl ? (
        <link
          rel='alternate'
          type='text/markdown'
          href={markdownSourceUrl}
          title='Markdown source'
        />
      ) : null}
    </>
  )
}