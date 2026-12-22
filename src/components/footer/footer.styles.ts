import styled from 'styled-components'
import { breakpoints, colors } from 'src/components/theme'
import { Box } from 'rebass'

export const Container = styled(Box).attrs(() => ({ mt: '140px' }))``

export const MenuContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
  gap: 24px;
  margin: 0 20px;
  padding: 0;

  @media screen and (min-width: ${breakpoints.medium}) {
    flex-wrap: nowrap;
    justify-content: space-between;
    margin: 0 7%;
    margin-left: 50px;
    padding: 0 5%;
    padding-left: 0;
  }
`

export const ColumnContainer = styled.div`
  padding: 0;
  max-width: 226px;
  flex: 1 1 140px;

  @media screen and (min-width: ${breakpoints.medium}) {
    padding: 0 13px;
    flex: initial;
  }
`

export const LeafContainer = styled.li<{ maxWidth?: number }>`
  max-width: ${props =>
    props.maxWidth !== undefined ? `${props.maxWidth - 26}px` : 'none'};
  margin-bottom: 20px;
`

export const Title = styled.h2`
  cursor: default;
  margin: 0;
  text-decoration: none;
  font-weight: 600;
  font-size: 20px;
  color: ${colors.brandDark};
`

export const SubTitle = styled.a`
  line-height: 20px;
  text-decoration: none;
  cursor: pointer;
  font-weight: 400;
  font-size: 18px;
  color: ${colors.brandDark};
`

export const LeafTitle = styled.button`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  padding: 8px 0;
  border: none;
  background: transparent;
  color: ${colors.brandDark};
  font-family: inherit;
  font-size: 18px;
  font-weight: 400;
  line-height: 20px;
  text-align: left;
  cursor: pointer;

  &:hover {
    color: ${colors.wedgewoodapprox};
  }

  &:focus-visible {
    outline: 2px solid ${colors.wedgewoodapprox};
    outline-offset: 2px;
    border-radius: 4px;
  }
`

export const LeafList = styled.ul`
  margin: 0;
  padding: 0 0 8px 12px;
  list-style: none;

  &[hidden] {
    display: none;
  }

  > li {
    margin-bottom: 0;
  }

  a {
    display: block;
    padding: 10px 0;
    font-size: 16px;
    overflow-wrap: anywhere;

    &:hover {
      color: ${colors.wedgewoodapprox};
    }

    &:focus-visible {
      outline: 2px solid ${colors.wedgewoodapprox};
      outline-offset: 2px;
      border-radius: 4px;
    }
  }
`

export const List = styled.ul`
  margin-top: 30px;
  list-style: none;
  padding: 0;
`

export const ListItem = styled.li`
  margin-bottom: 20px;
`

export const LogoWrapper = styled.div`
  max-width: 170px;
  display: block;
  margin: 40px 0 20px 20px;

  @media screen and (min-width: ${breakpoints.medium}) {
    margin: 40px 0 20px 40px;
  }
`

export const CopywriteWrapper = styled.div`
  text-align: center;
  margin-bottom: 40px;
`

export const Copywrite = styled.p`
  max-width: calc(100% - 40px);
  margin: 0 20px;
  text-align: left;
  font-size: 0.8em;
  color: ${colors.brandPrimary};

  @media screen and (min-width: ${breakpoints.medium}) {
    max-width: 70%;
    margin-left: 50px;
    margin-right: auto;
  }
`