'use strict'
const $ = selector => document.querySelector(selector)
const nav = $('#nav')
const menu = $('.menu')
const sections = [...nav.querySelectorAll('a')].map(link => ({
  link, section: document.getElementById(link.hash.slice(1))
}))

function showMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
  menu.setAttribute('aria-label', open ? '关闭导航' : '打开导航')
  nav.classList.toggle('open', open)
}
menu.addEventListener('click', () => showMenu(!nav.classList.contains('open')))
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) showMenu(false)
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false)
    menu.focus()
  }
})

// Preserve the selected anchor when several short sections share the scroll limit.
function updateNav() {
  const bottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
  let active = sections[0]
  if (window.scrollY > 2) {
    for (const entry of sections) {
      if (entry.section.getBoundingClientRect().top < $('.top').offsetHeight + 32) active = entry
    }
    if (bottom) {
      const selected = sections.find(e => e.link.hash === location.hash && e.section.getBoundingClientRect().top >= 0)
      active = selected || sections.at(-1)
    }
  }
  sections.forEach(({link}) => {
    if (link === active.link) link.setAttribute('aria-current','location')
    else link.removeAttribute('aria-current')
  })
}
for (const event of ['scroll','resize','hashchange']) window.addEventListener(event, updateNav, {passive:true})
updateNav()

const viewer = $('#viewer')
const cards = [...document.querySelectorAll('.case')]
const gallery = $('.gallery')
const details = $('.details')
let selected = 0
function showViewer(index) {
  const overview = index === undefined
  gallery.hidden = !overview
  details.hidden = overview
  if (overview) $('#project-name').textContent = '全部项目'
  else {
    selected = (index + cards.length) % cards.length
    const card = cards[selected]
    $('#project-name').textContent = card.querySelector('strong').textContent
    const source = card.querySelector('img')
    $('.large-cover').src = source.src
    $('.large-cover').alt = source.alt
    $('.details p').replaceChildren(card.querySelector('.story').cloneNode(true))
    $('.pager span').textContent = (selected + 1) + ' / ' + cards.length
  }
  if (!viewer.open) viewer.showModal()
  else if (!overview && !viewer.contains(document.activeElement)) viewer.querySelector('.close').focus()
  viewer.scrollTop = 0
}
cards.forEach((card, index) => {
  const open = () => showViewer(index)
  card.addEventListener('click', open)
  const row = document.createElement('button')
  const image = new Image()
  image.src = card.querySelector('img').src
  image.alt = ''
  row.append(image, card.querySelector('strong').textContent, card.querySelector('.go').cloneNode(true))
  row.addEventListener('click', open)
  gallery.append(row)
})
$('.all-projects').addEventListener('click', () => showViewer())
document.querySelectorAll('[data-shift]').forEach(button => {
  button.addEventListener('click', () => showViewer(selected + Number(button.dataset.shift)))
})
viewer.addEventListener('keydown', event => {
  if (!details.hidden && ['ArrowRight','ArrowLeft'].includes(event.key)) {
    showViewer(selected + (event.key === 'ArrowRight' ? 1 : -1))
  }
})
const message = $('#message')
const statusLine = $('#contact [role=status]')
const copy = $('#copy')
document.querySelectorAll('[data-contact]').forEach(button => {
  button.addEventListener('click', () => {
    statusLine.textContent = ''
    $('#contact').showModal()
    message.focus()
  })
})
message.addEventListener('input', () => {
  copy.disabled = !message.value.trim()
  statusLine.textContent = ''
})
copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(message.value.trim())
    statusLine.textContent = '沟通内容已复制。'
  } catch {
    message.select()
    statusLine.textContent = '已选中全文，请使用系统复制功能。'
  }
})
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return
    const box = dialog.getBoundingClientRect()
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close()
  })
})
