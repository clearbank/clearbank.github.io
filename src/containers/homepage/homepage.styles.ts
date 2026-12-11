import styled from 'styled-components'

import { breakpoints, colors, heights } from 'src/components/theme'

export const PageTitle = styled.h1`
  line-height: 1.15;
  font-size: 36px;
  font-weight: 600;

  @media screen and (min-width: ${breakpoints.medium}) {
    line-height: 1.15;
    font-size: 64px;
  }
`

export const PageSubTitle = styled.p`
  margin-top: 20px;
  line-height: 1.4;
  font-size: 18px;

  @media screen and (min-width: ${breakpoints.medium}) {
    margin-top: 35px;
    line-height: 30px;
    font-size: 24px;
  }
`

export const Row = styled.div`
  display: flex;
  flex-direction: column;

  @media screen and (min-width: ${breakpoints.medium}) {
    flex-direction: row;
  }
`

export const IntroductionContainer = styled.div`
  padding: 24px 20px;
  border-radius: 24px;
  border: 1px solid #8D8BA7;
  flex: 2;
  margin-bottom: 20px;

  @media screen and (min-width: ${breakpoints.medium}) {
    padding: 45px 45px 35px 45px;
    border-radius: 36px;
    margin-right: 30px;
    margin-bottom: 0;
  }
`

export const SectionSpacer = styled.div`
  flex: 0 0 100%;
  width: 100%;
  height: 24px;
`

export const IntroductionContentWrapper = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;

  @media screen and (min-width: ${breakpoints.medium}) {
    grid-template-columns: repeat(2, 1fr);
    gap: 30px;
  }
`

export const IntroductionTitle = styled.h2`
  line-height: 1.2;
  font-size: 24px;

  @media screen and (min-width: ${breakpoints.medium}) {
    line-height: 46px;
    font-size: 36px;
  }
`

export const Page = styled.section`
  position: relative;
  scroll-margin-top: ${heights.header};
  &:first-of-type {
    padding-top: 24px;

    @media screen and (min-width: ${breakpoints.medium}) {
      padding-top: 40px;
    }
  }

  & + & {
    margin-top: 60px;
  }

  &:first-of-type > h2:first-of-type {
    font-size: 27.5px;
    line-height: 62px;
    margin-bottom: 30px;

    @media screen and (min-width: ${breakpoints.medium}) {
      font-size: 55px;
    }
  }
`

export const SectionContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
  grid-auto-rows: minmax(100px, auto);
  margin-left: 0;

  @media screen and (min-width: ${breakpoints.medium}) {
    grid-template-columns: repeat(2, 1fr);
    gap: 30px;
    margin-left: 30px;
  }

  @media screen and (min-width: ${breakpoints.large}) {
    grid-template-columns: repeat(3, 1fr);
  }
`

export const GitHubSectionContainer = styled.div`
  display: flex;
  margin-left: 0;
  align-items: center;

  @media screen and (min-width: ${breakpoints.medium}) {
    margin-left: 30px;
  }
`

export const GitHubSectionDescription = styled.p`
  margin-left: 10px;
  line-height: 18px;
  font-size: 18px;
  font-weight: 600;
  color: ${colors.brandDark};
`

export const SectionTitle = styled.h3`
  margin-top: 40px;
  line-height: 1.2;
  font-size: 24px;
  font-weight: 400;

  @media screen and (min-width: ${breakpoints.medium}) {
    margin-top: 55px;
    line-height: 46px;
    font-size: 36px;
  }
`

export const TableWrapper = styled.div`
  margin-left: 0;
  margin-bottom: 40px;
  border-radius: 25px;
  max-height: 270px;
  overflow-y: scroll;
  scroll-margin-right: 30px;

  @media screen and (min-width: ${breakpoints.medium}) {
    margin-left: 30px;
  }

  &::-webkit-scrollbar {
    width: 18px;
  }
  
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  
  &::-webkit-scrollbar-thumb {
    height: 115px;
    background-color: #444444;
    opacity: 0.7;
    border-radius: 45px;
  }
`

export const Table = styled.table`
  width: 100%;
  background-color: #F3F3F3;
  border-collapse: collapse;
  border: none;
`

export const TableTitleCell = styled.td`
  width: 60%;
  padding: 14px;
  line-height: 1.4;
  font-size: 16px;
  border-right: 4px solid #BCBCBC;
  border-bottom: 4px solid #BCBCBC;

  @media screen and (min-width: ${breakpoints.medium}) {
    padding: 25px;
    line-height: 38px;
    font-size: 24px;
  }
`
export const TableDateCell = styled(TableTitleCell)`
  text-align: center;
  width: none;
  border-right: none;
`