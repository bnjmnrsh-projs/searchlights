const $ = (id) => document.getElementById(id)

const PRESETS = {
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
    'Plugin defaults': [
        light('#ff0000', 100, 3, 0.8, 'screen', 400, 'ease-out'),
        light('#00ff00', 100, 3, 0.8, 'screen', 425, 'ease-out'),
        light('#0000ff', 100, 3, 0.8, 'screen', 475, 'ease-out'),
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
const MAX_LIGHTS = 8

// * State. The first light in the list is the one on top.
let lights
let current = 0
let method = 'js'
let instance
// Which side the parked lights are on: see sweep()
let side = 0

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
    park()
}

// Keep the lights on show while the pointer is busy in the editor,
// by telling the plugin that the pointer is somewhere useful.
function park() {
    const editor = $('editor').getBoundingClientRect()
    const isAtSide = editor.left > 0
    const text = document.querySelector('.content').getBoundingClientRect()
    // Half over the text and half over the sea, if there is room
    const x = isAtSide
        ? Math.min(text.right, editor.left - 60)
        : window.innerWidth / 2
    const y = isAtSide ? window.innerHeight / 2 : editor.top / 2

    document.body.dispatchEvent(
        new PointerEvent('pointermove', { clientX: x + side * 80, clientY: y }),
    )
}

// Timing and easing only show when the lights move, so move them
function sweep() {
    side = side === 1 ? -1 : 1
    requestAnimationFrame(() => requestAnimationFrame(park))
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
        $(name).value = value
        const output = document.querySelector(`output[for="${name}"]`)
        if (output) output.textContent = value + (UNITS[name] ?? '')
    })
    $('lights').children[current].style.setProperty(
        '--swatch',
        lights[current].color,
    )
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
    $('add').disabled = lights.length === MAX_LIGHTS
    $('remove').disabled = lights.length === 1
    showValues()
}

function usePreset(name) {
    lights = PRESETS[name].map((item) => ({ ...item }))
    current = 0
    showLights()
    run()
}

function fillSelect(id, values) {
    $(id).append(...values.map((value) => new Option(value)))
}

// * Events

$('controls').addEventListener('submit', (e) => e.preventDefault())

$('controls').addEventListener('input', (e) => {
    const { id, type, value } = e.target
    if (id === 'preset') return usePreset(value)
    if (e.target.name === 'light') {
        current = Number(value)
        return showValues()
    }
    lights[current][id] = type === 'range' ? Number(value) : value
    showValues()
    run()
})

$('controls').addEventListener('change', (e) => {
    if (['timing', 'easing'].includes(e.target.id)) sweep()
})

$('add').addEventListener('click', () => {
    lights.push({ ...lights[current] })
    current = lights.length - 1
    showLights()
    run()
})

$('remove').addEventListener('click', () => {
    lights.splice(current, 1)
    current = Math.min(current, lights.length - 1)
    showLights()
    run()
})

document.querySelectorAll('[name="method"]').forEach((radio) => {
    radio.addEventListener('change', () => {
        method = radio.value
        showValues()
        run()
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

const editor = $('editor')
editor.addEventListener('pointermove', (e) => e.stopPropagation())
editor.addEventListener('pointerenter', park)
editor.addEventListener('focusin', park)
editor.addEventListener('toggle', park)
window.addEventListener('resize', park)

// A finger leaves the page with every tap: bring the lights back
document.body.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'touch') park()
})

// * Start

fillSelect('preset', Object.keys(PRESETS))
fillSelect('blend', BLENDS)
fillSelect('easing', EASINGS)
editor.open = window.matchMedia('(min-width: 62em)').matches
usePreset('Small lights')
