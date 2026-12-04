import React, { useState } from 'react'

import * as Styles from './footer.styles'
import * as Types from './footer.types'

const FooterLeafMenu: React.FC<Types.IFooterLeafMenuProps> = ({
  id,
  title,
  items,
  maxWidth
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const listId = `footer-leaf-list-${id}`

  return (
    <Styles.LeafContainer maxWidth={maxWidth}>
      <Styles.LeafTitle
        type='button'
        aria-expanded={isOpen}
        aria-controls={listId}
        onClick={() => setIsOpen(open => !open)}
      >
        <span>{title}</span>
        <span aria-hidden='true'>{isOpen ? '\u2212' : '+'}</span>
      </Styles.LeafTitle>
      <Styles.LeafList id={listId} hidden={!isOpen}>
        {items?.map(item => (
          <Styles.ListItem key={item.fields.id}>
            <Styles.SubTitle href={item.fields.slug}>
              {item.fields.title}
            </Styles.SubTitle>
          </Styles.ListItem>
        ))}
      </Styles.LeafList>
    </Styles.LeafContainer>
  )
}

export default FooterLeafMenu