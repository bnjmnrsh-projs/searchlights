const $ = (id) => document.getElementById(id)
const drawer = $('drawer')

const PRESETS = {
    'Warm white': [
        light('#ff0000', 190, 3, 0.8, 'screen', 400, 'ease-out'),
        light('#00ff00', 190, 3, 0.8, 'screen', 425, 'ease-out'),
        light('#0000ff', 190, 3, 0.75, 'screen', 475, 'ease-out'),
    ],
    'Plugin defaults': [
        light('#ff0000', 100, 3, 0.8, 'screen', 400, 'ease-out'),
        light('#00ff00', 100, 3, 0.8, 'screen', 425, 'ease-out'),
        light('#0000ff', 100, 3, 0.8, 'screen', 475, 'ease-out'),
    ],
    'Small lights': [
        light('#008000', 70, 3, 1, 'exclusion', 90, 'ease-out'),
        light('#0000ff', 70, 3, 1, 'exclusion', 500, 'ease-out'),
        light('#ff0000', 20, 3, 0.8, 'normal', 900, 'ease-out'),
    ],
    'Large lights': [
        light('#211b1b', 300, 1, 0.8, 'screen', 10, 'ease-out'),
        light('#0f1ec8', 250, 2, 1, 'screen', 0, 'ease'),
        light('#0fc81e', 300, 6, 0.5, 'screen', 0, 'ease'),
    ],
}
const BLENDS = [
    'normal',
    'multiply',
    'screen',
    'overlay',
    'darken',
    'lighten',
    'color-dodge',
    'color-burn',
    'hard-light',
    'soft-light',
    'difference',
    'exclusion',
    'hue',
    'saturation',
    'color',
    'luminosity',
]
const EASINGS = ['ease-out', 'ease', 'ease-in', 'ease-in-out', 'linear']
const FIELDS = [
    'color',
    'dia',
    'blur',
    'opacity',
    'blend',
    'timing',
    'easing',
    'zindex',
]
const UNITS = { dia: 'px', blur: 'px', timing: 'ms' }
const MAX_LIGHTS = 12
// How far around the color wheel each added light is from the last, in degrees
const HUE_STEP = 15
// How long the lights take to drift back to the center, in milliseconds
const DRIFT_TIME = 2500

// * State. The first light in the list is the one on top.
let lights
let current = 0
let method = 'js'
let instance
// Where the lights are headed
let target
// What is moving them, if it isn't the pointer
let driftFrame
let sweepTimer

function light(color, dia, blur, opacity, blend, timing, easing) {
    // At 0 the lights are behind the text, and at 1 or more they are in front
    const zindex = 0
    return { color, dia, blur, opacity, blend, timing, easing, zindex }
}

// * Running the plugin

function run() {
    instance?._destroy()
    if (method === 'html') {
        document.body.insertAdjacentHTML('afterbegin', canvasMarkup())
        instance = searchLights()._init()
    } else {
        instance = searchLights()._init({
            options: { aSrchLtElsOpts: lights },
        })
    }
}

// Move the lights, by telling the plugin that the pointer is here
function moveTo(x, y) {
    target = { x, y }
    document.body.dispatchEvent(
        new PointerEvent('pointermove', { clientX: x, clientY: y }),
    )
}

function stopMoving() {
    cancelAnimationFrame(driftFrame)
    clearTimeout(sweepTimer)
}

// The center of the page, leaving out the drawer if it is open
function home() {
    const isOpen = drawer.classList.contains('is-open')
    const isAtSide = window.matchMedia('(min-width: 62em)').matches
    const width =
        window.innerWidth - (isOpen && isAtSide ? drawer.offsetWidth : 0)
    const height =
        window.innerHeight - (isOpen && !isAtSide ? drawer.offsetHeight : 0)
    return { x: width / 2, y: height / 2 }
}

// With no pointer to follow, drift slowly back to the center
function drift() {
    stopMoving()
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const from = target
    const to = home()
    const start = performance.now()
    const step = (now) => {
        const t = Math.min(Math.max((now - start) / DRIFT_TIME, 0), 1)
        // Start and finish gently
        const progress = (1 - Math.cos(Math.PI * t)) / 2
        moveTo(
            from.x + (to.x - from.x) * progress,
            from.y + (to.y - from.y) * progress,
        )
        if (t < 1) driftFrame = requestAnimationFrame(step)
    }
    driftFrame = requestAnimationFrame(step)
}

// Timing and easing only show when the lights move, so send them out and back
function sweep() {
    stopMoving()
    const { x, y } = home()
    const slowest = Math.max(...lights.map(({ timing }) => timing))
    moveTo(x, y)
    driftFrame = requestAnimationFrame(() => {
        driftFrame = requestAnimationFrame(() => moveTo(x - 150, y))
    })
    sweepTimer = setTimeout(() => moveTo(x, y), slowest + 250)
}

// Set up the lights again, and show the result
function update() {
    run()
    moveTo(target.x, target.y)
}

// * Colors

// The same color, further around the color wheel
function turnHue(hex, degrees) {
    const [r, g, b] = [1, 3, 5].map(
        (i) => parseInt(hex.slice(i, i + 2), 16) / 255,
    )
    const max = Math.max(r, g, b)
    const range = max - Math.min(r, g, b)
    // Grays have no hue to turn, so start again from red
    if (!range) return '#ff0000'

    let hue = 60
    if (max === r) hue *= (g - b) / range
    else if (max === g) hue *= (b - r) / range + 2
    else hue *= (r - g) / range + 4
    hue = Math.round(hue + degrees + 360) % 360

    const channel = (n) => {
        const k = (n + hue / 60) % 6
        const value = max - range * Math.max(0, Math.min(k, 4 - k, 1))
        return Math.round(value * 255)
            .toString(16)
            .padStart(2, '0')
    }
    return `#${channel(5)}${channel(3)}${channel(1)}`
}

// * Writing the code

function jsCode() {
    const items = lights.map((item) => {
        const lines = FIELDS.map((name) => {
            const value = item[name]
            return `                ${name}: ${typeof value === 'string' ? `'${value}'` : value},`
        })
        return `            {\n${lines.join('\n')}\n            },`
    })
    return `searchLights()._init({
    options: {
        aSrchLtElsOpts: [
${items.join('\n')}
        ],
    },
})`
}

function canvasMarkup() {
    // The last element in the page is the one on top
    return [...lights]
        .reverse()
        .map((item) => {
            const lines = FIELDS.map(
                (name) => `    data-${name}="${item[name]}"`,
            )
            return `<canvas\n    class="searchlight"\n${lines.join('\n')}\n    hidden\n></canvas>`
        })
        .join('\n')
}

function htmlCode() {
    return `${canvasMarkup()}

<script src="searchlights.js"></script>
<script>
    searchLights()._init()
</script>`
}

// * Updating the page

function showValues() {
    FIELDS.forEach((name) => {
        const value = lights[current][name]
        const input = $(name)
        input.value = value
        if (input.type === 'range') {
            const done = (value - input.min) / (input.max - input.min)
            input.style.setProperty('--fill', `${done * 100}%`)
        }
        const output = document.querySelector(`output[for="${name}"]`)
        if (output) output.textContent = value + (UNITS[name] ?? '')
    })
    const { color } = lights[current]
    $('lights').children[current].style.setProperty('--swatch', color)
    $('current').previousElementSibling.style.setProperty('--swatch', color)
    $('current').textContent = `Searchlight ${current + 1}`
    $('code').textContent = method === 'js' ? jsCode() : htmlCode()
}

function showLights() {
    $('lights').replaceChildren(
        ...lights.map((item, i) => {
            const radio = document.createElement('input')
            radio.type = 'radio'
            radio.name = 'light'
            radio.value = i
            radio.checked = i === current
            radio.setAttribute('aria-label', `Searchlight ${i + 1}`)
            radio.style.setProperty('--swatch', item.color)
            return radio
        }),
    )
    $('count').textContent = `${lights.length} of ${MAX_LIGHTS}`
    $('add').disabled = lights.length === MAX_LIGHTS
    $('remove').disabled = lights.length === 1
    showValues()
}

function usePreset(name) {
    lights = PRESETS[name].map((item) => ({ ...item }))
    current = 0
    showLights()
}

function fillSelect(id, values) {
    $(id).append(...values.map((value) => new Option(value)))
}

// * Events

$('controls').addEventListener('submit', (e) => e.preventDefault())

$('controls').addEventListener('input', (e) => {
    const { id, type, value } = e.target
    if (id === 'preset') {
        usePreset(value)
        return update()
    }
    if (e.target.name === 'light') {
        current = Number(value)
        return showValues()
    }
    lights[current][id] = type === 'range' ? Number(value) : value
    showValues()
    update()
})

$('controls').addEventListener('change', (e) => {
    if (['timing', 'easing'].includes(e.target.id)) sweep()
})

$('add').addEventListener('click', () => {
    const last = lights.at(-1)
    // March around the color wheel from the last color, skipping any in use.
    // There are more steps in the wheel than lights, so one is always free.
    let color = last.color
    do color = turnHue(color, HUE_STEP)
    while (lights.some((item) => item.color === color))

    lights.push({
        ...last,
        color,
        // A little slower, so that it trails behind and can be seen
        timing: Math.min(last.timing + 50, 2000),
    })
    current = lights.length - 1
    showLights()
    update()
})

$('remove').addEventListener('click', () => {
    lights.splice(current, 1)
    current = Math.min(current, lights.length - 1)
    showLights()
    update()
})

document.querySelectorAll('[name="method"]').forEach((radio) => {
    radio.addEventListener('change', () => {
        method = radio.value
        showValues()
        update()
    })
})

$('copy').addEventListener('click', async () => {
    let message = 'Copied'
    try {
        await navigator.clipboard.writeText($('code').textContent)
    } catch {
        message = 'Copy failed'
    }
    $('copy').textContent = message
    setTimeout(() => ($('copy').textContent = 'Copy'), 1500)
})

$('tab').addEventListener('click', () => {
    const isOpen = drawer.classList.toggle('is-open')
    $('tab').setAttribute('aria-expanded', isOpen)
    drift()
})

document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !drawer.classList.contains('is-open')) return
    $('tab').click()
    $('tab').focus()
})

// The plugin follows the pointer anywhere on the page, so keep the drawer's to ourselves
drawer.addEventListener('pointermove', (e) => e.stopPropagation())
drawer.addEventListener('pointerenter', drift)

document.body.addEventListener('pointermove', (e) => {
    if (!e.isTrusted) return
    stopMoving()
    target = { x: e.clientX, y: e.clientY }
})

// The plugin would fade the lights out when the pointer leaves the page.
// Here they stay on show instead, so stop it from finding out.
document.addEventListener(
    'pointerleave',
    (e) => {
        if (e.target !== document.body) return
        e.stopPropagation()
        drift()
    },
    true,
)
document.addEventListener(
    'pointerenter',
    (e) => {
        if (e.target !== document.body) return
        const isOverDrawer = drawer.contains(
            document.elementFromPoint(e.clientX, e.clientY),
        )
        if (isOverDrawer) return e.stopPropagation()
        stopMoving()
        target = { x: e.clientX, y: e.clientY }
    },
    true,
)

window.addEventListener('resize', drift)

// * Start

fillSelect('preset', Object.keys(PRESETS))
fillSelect('blend', BLENDS)
fillSelect('easing', EASINGS)
usePreset('Warm white')
target = home()
update()
