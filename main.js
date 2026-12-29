const $ = (s) => document.querySelector(s)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let still = reduced.matches || localStorage.getItem('motion') === 'off'
let index = 0,
  render = () => {}
const toggle = $('.motion'),
  small = $('.motion-small')
let timer,
  era = 2,
  playing = false,
  paint = () => {}
function motion() {
  document.body.classList.toggle('still', still)
  toggle.textContent = still ? '▶  Play motion' : 'Ⅱ  Pause motion'
  toggle.setAttribute('aria-label', still ? 'Play motion' : 'Pause motion')
  small.textContent = still ? '▶' : 'Ⅱ'
  small.setAttribute('aria-label', toggle.getAttribute('aria-label'))
  if (still && playing) stopTour()
  paint()
  render()
}
motion()
small.onclick = toggle.onclick = () => {
  still = !still
  localStorage.setItem('motion', still ? 'off' : 'on')
  motion()
}
reduced.onchange = () => {
  still = reduced.matches
  motion()
}
const clock = () =>
  ($('time').textContent =
    new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(
      new Date(),
    ) + ' IST')
clock()
setInterval(clock, 15000)
const menu = $('.menu'),
  links = $('nav')
function reveal(open) {
  links.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', open)
  menu.textContent = open ? '×' : '☰'
}
menu.onclick = () => reveal(!links.classList.contains('open'))
document.addEventListener('click', (e) => {
  if (!menu.contains(e.target)) reveal(false)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && links.classList.contains('open')) {
    reveal(false)
    menu.focus()
  }
})
const topics = [
  ['Agents', 'Multi-agent systems', $('#example').textContent],
  [
    'Chat',
    'Conversational AI',
    'An employee asks about a policy, then follows up with “Does that apply to my team?” The assistant carries the question forward and checks relevant documents.',
  ],
  [
    'Voice',
    'Real-time voice',
    'A learner interrupts a spoken lesson to clarify a term. The tutor answers, then returns to the unfinished explanation without losing the learner’s place.',
  ],
  [
    'Retrieval',
    'Enterprise search',
    'I combine keyword and semantic search, rerank the passages and connect answers to source material. Structured data provides a fallback for exact matches.',
  ],
  [
    'Azure',
    'Azure AI',
    'Azure Document Intelligence extracts content from proposals. Azure AI Search finds relevant passages, and Azure OpenAI turns them into grounded answers and summaries.',
  ],
  [
    'AWS',
    'AWS AI',
    'Amazon Bedrock AgentCore runs specialist agents. Strands coordinates tool calls, Nova Sonic handles live conversation and OpenSearch retrieves supporting evidence.',
  ],
]
const buttons = topics.map(([short], i) => {
  const b = document.createElement('button'),
    a = (i * Math.PI) / 3 - Math.PI / 2
  b.textContent = short
  b.style.left = 50 + 37 * Math.cos(a) + '%'
  b.style.top = 50 + 36 * Math.sin(a) + '%'
  b.onclick = () => choose(i)
  $('#nodes').append(b)
  return b
})
function choose(n) {
  index = (n + 6) % 6
  buttons.forEach((b, i) => b.setAttribute('aria-pressed', i === index))
  $('#role').textContent = topics[index][1]
  $('#example').textContent = topics[index][2]
  paint()
  render()
}
choose(0)
$('.step button:first-child').onclick = () => choose(index - 1)
$('.step button:last-child').onclick = () => choose(index + 1)
const all = (s) => Array.from(document.querySelectorAll(s))
const dates = all('[data-era]'),
  jobs = all('.timeline article'),
  play = $('#play')
const state = () => ({ index, still, era })
function changeEra(next) {
  era = (next + jobs.length) % jobs.length
  dates.forEach((button) => button.setAttribute('aria-pressed', Number(button.dataset.era) === era))
  jobs.forEach((job, i) => (job.hidden = era !== i))
  $('.years').style.setProperty('--progress', era / (jobs.length - 1))
  paint()
}
function stopTour() {
  clearInterval(timer)
  playing = false
  play.setAttribute('aria-pressed', 'false')
  play.innerHTML = '<span aria-hidden="true">▶</span> Play timeline'
}
dates.forEach(
  (b) =>
    (b.onclick = () => {
      stopTour()
      changeEra(+b.dataset.era)
    }),
)
$('.back').onclick = () => {
  stopTour()
  changeEra(era - 1)
}
$('.forward').onclick = () => {
  stopTour()
  changeEra(era + 1)
}
play.onclick = () => {
  if (playing) return stopTour()
  if (era === jobs.length - 1) changeEra(0)
  playing = true
  play.setAttribute('aria-pressed', 'true')
  play.innerHTML = '<span aria-hidden="true">Ⅱ</span> Pause timeline'
  timer = setInterval(() => {
    changeEra(era + 1)
    if (era === jobs.length - 1) stopTour()
  }, 7000)
}
changeEra(2)
new IntersectionObserver(([item]) => {
  if (!item.isIntersecting) stopTour()
}).observe($('#experience'))
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopTour()
})
const rail = $('.rail'),
  sections = all('.chapters section'),
  anchors = all('.rail a')
function track() {
  const heroBottom = $('.hero').getBoundingClientRect().bottom
  rail.hidden = heroBottom > innerHeight * 0.28
  rail.style.setProperty('--lower', Math.max(0, innerHeight - $('footer').getBoundingClientRect().top) + 'px')
  const active =
    scrollY + innerHeight >= document.documentElement.scrollHeight - 2
      ? 4
      : Math.max(
          0,
          sections.findLastIndex((s) => s.getBoundingClientRect().top < innerHeight * 0.4),
        )
  anchors.forEach((link, i) => {
    if (i === active) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  })
}
addEventListener('scroll', track, { passive: true })
addEventListener('resize', track)
track()
import('./sky.js')
  .then(({ init }) => {
    render = init(state)
    render()
  })
  .catch(() => document.body.classList.add('fallback'))
import('./chapters.js').then(({ init }) => {
  paint = init(state)
  paint()
})
