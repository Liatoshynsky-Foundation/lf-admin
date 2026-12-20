export const NAVIGATION_DATA = {
  main: [],
  content: [
    {
      title: 'Основні сторінки',
      iconSrc: 'file-text',
      href: '/main-page'
    },
    {
      title: 'Новини та події',
      iconSrc: 'news',
      href: '/publications'
    },
    {
      element: { title: 'Каталоги', iconSrc: 'book-marked' },
      collapseElements: [
        { title: 'Твори', href: '/creativity' },
        { title: 'Дослідження та наукові праці', href: '/research' },
        { title: 'Архів кабінету-музею', href: '/archive' }
      ]
    },
    {
      element: { title: 'Секції сайту', iconSrc: 'siteMap' },
      collapseElements: [
        { title: 'Часті запитання', href: '/faq' },
        { title: 'Команда фундації', href: '/foundation-team' },
        { title: 'Контакти', href: '/contacts' },
        { title: 'Партнери', href: '/partners' },
        { title: 'Реквізити', href: '/requisites'},
      ]
    },
    {
      title: 'Файли',
      iconSrc: 'folder-open',
      href: '/files'
    }
  ],
  other: [
    {
      element: { title: 'Налаштування', iconSrc: 'settings' },
      collapseElements: [
        { title: 'Системні логи', href: '/logs' }
      ]
    }
  ],
  footer: [{ title: 'Вийти', iconSrc: 'logout', href: '' }]
};
