const $ = (id) => document.getElementById(id)
const page = $('page')

// SVG path data, each drawn in a square of 24 by 24
const SHAPES = {
    Circle: undefined,
    Star: 'M12 1l3.3 7.2 7.7.9-5.7 5.3 1.5 7.6L12 18.2 5.2 22l1.5-7.6L1 9.1l7.7-.9z',
    Crescent: 'M15 1.5a11 11 0 1 0 8 14.5A9.5 9.5 0 0 1 15 1.500z',
    Porthole:
        'M12 1a11 11 0 1 0 0 22 11 11 0 0 0 0-22zm0 4.500a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13z',
    Anchor: 'M12 1a3.2 3.2 0 0 0-1.4 6.08V9H7v2.600h3.600v8A7.6 7.6 0 0 1 5 14.800l1.9.2L3.6 10 1 15.200l1.5-.1A10 10 0 0 0 12 23a10 10 0 0 0 9.5-7.900l1.5.1L20.4 10l-3.3 5 1.9-.2a7.6 7.6 0 0 1-5.6 4.800v-8H17V9h-3.600V7.08A3.2 3.2 0 0 0 12 1zm0 2a1.3 1.3 0 1 1 0 2.600A1.3 1.3 0 0 1 12 3z',
    Fish: 'M1 12c4-7 12-7.5 16.5-1.500L23 6v12l-5.5-4.500C13 19.5 5 19 1 12zm5-2.700a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.600z',
}
const CUSTOM = 'Your own'
// One shape can have several parts
const MOON_AND_STAR = `${SHAPES.Crescent}M19.0 2.6L19.8 4.9L22.2 4.9L20.3 6.4L21.0 8.8L19.0 7.4L17.0 8.8L17.7 6.4L15.8 4.9L18.2 4.9z`

const RED = '#ff0000'
const GREEN = '#00ff00'
const BLUE = '#0000ff'

// What the lights do when the pointer leaves, unless a preset says otherwise
const LEAVING = {
    leave: 'center',
    across: 50,
    acrossSide: 'left',
    acrossUnit: '%',
    down: 50,
    downSide: 'top',
    downUnit: '%',
    drift: 2500,
    driftEasing: 'ease-in-out',
}

// Each has a list of lights, the first one on top, and what they do when the pointer leaves
const PRESETS = {
    'Warm white': {
        lights: [
            light(RED, { dia: 190, timing: 400 }),
            light(GREEN, { dia: 190, timing: 425 }),
            light(BLUE, { dia: 190, timing: 475, opacity: 0.75, zindex: 5 }),
        ],
        leaving: {
            leave: 'position',
            across: 8.3,
            acrossUnit: 'em',
            down: 8.3,
            downUnit: 'em',
            drift: 4300,
        },
    },
    'Plugin defaults': {
        lights: [
            light(RED, { timing: 400 }),
            light(GREEN, { timing: 425 }),
            light(BLUE, { timing: 475 }),
        ],
        leaving: { leave: 'fade' },
    },
    'Small lights': {
        lights: [
            light('#008000', { dia: 70, opacity: 1, blend: 'exclusion' }),
            light(BLUE, {
                dia: 70,
                opacity: 1,
                blend: 'exclusion',
                timing: 500,
            }),
            light(RED, { dia: 20, blend: 'normal', timing: 900 }),
        ],
    },
    'Large lights': {
        lights: [
            light('#211b1b', { dia: 300, blur: 1, timing: 10 }),
            light('#0f1ec8', { dia: 250, blur: 2, opacity: 1, timing: 0 }),
            light('#0fc81e', { dia: 300, blur: 6, opacity: 0.5, timing: 0 }),
        ],
    },
    'Weigh anchor': {
        lights: [
            light(RED, { dia: 260, shape: SHAPES.Anchor, timing: 500 }),
            light(GREEN, { dia: 260, shape: SHAPES.Anchor, timing: 700 }),
            light(BLUE, { dia: 260, shape: SHAPES.Anchor, timing: 900 }),
        ],
        leaving: { leave: 'position', across: 75, down: 60, drift: 4000 },
    },
    'Moon and star': {
        lights: [
            light('#ffe9a8', {
                dia: 240,
                blur: 2,
                opacity: 0.9,
                shape: MOON_AND_STAR,
                // Shows it in the box for your own
                draft: MOON_AND_STAR,
                timing: 500,
            }),
            light('#2a4fb0', { dia: 400, blur: 30, timing: 250 }),
        ],
        leaving: { leave: 'position', across: 80, down: 25, drift: 6000 },
    },
    'Shoal of fish': {
        lights: ['#ff8a3d', '#ffd23d', '#3dffb8', '#3dc8ff', '#a67dff'].map(
            (color, i) =>
                light(color, {
                    dia: 220 - i * 35,
                    shape: SHAPES.Fish,
                    timing: 300 + i * 350,
                }),
        ),
        leaving: { leave: 'stay' },
    },
    'Through the porthole': {
        lights: [
            light('#c8964a', {
                dia: 300,
                blur: 1,
                opacity: 1,
                blend: 'hard-light',
                shape: SHAPES.Porthole,
                timing: 200,
                zindex: 2,
            }),
            light('#1fb5b0', {
                dia: 200,
                opacity: 0.9,
                blend: 'color-dodge',
                timing: 200,
                zindex: 1,
            }),
        ],
    },
    Negative: {
        lights: [
            light('#ffffff', {
                dia: 260,
                blur: 0,
                opacity: 1,
                blend: 'difference',
                timing: 150,
                zindex: 5,
            }),
        ],
        leaving: { leave: 'position', across: 25, down: 50 },
    },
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
const EASINGS = {
    'ease-out': 'ease-out',
    ease: 'ease',
    'ease-in': 'ease-in',
    'ease-in-out': 'ease-in-out',
    linear: 'linear',
    Overshoot: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
    Bounce: 'linear(0, 0.06, 0.25 18%, 1 36%, 0.81, 0.75, 0.81, 1 73%, 0.95, 0.94, 0.95, 1 91%, 0.98, 1)',
    Steps: 'steps(5)',
}
const FIELDS = [
    'color',
    'dia',
    'blur',
    'opacity',
    'blend',
    'timing',
    'easing',
    'zindex',
    'shape',
]
const UNITS = {
    dia: 'px',
    blur: 'px',
    timing: 'ms',
    drift: 'ms',
}
const MAX_LIGHTS = 12
// How far around the color wheel each added light is from the last, in degrees
const HUE_STEP = 15
// How long faded lights stay on show after a change, in milliseconds
const PREVIEW_TIME = 2000
// The page needs this for the searchlights to be seen
const CSS = `<style>
    /* SearchLights adds a few basic
       styles, which your own CSS can
       override. At a minimum, the page
       needs some height, and a
       background to blend with. */
    body {
        min-height: 100vh;
        background: #222;
    }
</style>`

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

// * State. The first light in the list is the one on top.
let lights
let current = 0
let method = 'js'
let instance
// What the lights do when the pointer leaves
let leaving
// Where the pointer last was
let pointer
// Waiting to move the lights again
let moveTimer
// Has the visitor turned the lights on, even though they prefer less motion?
let isOverridden = false

// A light, using the plugin's defaults for anything not given
function light(color, options) {
    return {
        color,
        dia: 100,
        blur: 3,
        opacity: 0.8,
        blend: 'screen',
        timing: 90,
        easing: 'ease-out',
        // At 0 the lights are behind the text, and at 1 or more they are in front
        zindex: 0,
        ...options,
    }
}

// * Running the plugin

// Do the lights drift back when the pointer leaves?
const isDrifting = () => ['center', 'position'].includes(leaving.leave)

// The plugin's own settings for when the pointer leaves
function leaveOptions() {
    const { leave, drift, driftEasing } = leaving
    if (!isDrifting()) return { leave }
    return {
        leave: leave === 'position' ? position() : leave,
        drift,
        // Left out if it isn't an easing function
        ...(driftEasing && { driftEasing }),
    }
}

// The position as CSS. The sides are only needed if they aren't the usual ones.
function position() {
    const { across, acrossSide, acrossUnit, down, downSide, downUnit } = leaving
    const x = across + acrossUnit
    const y = down + downUnit
    return acrossSide === 'left' && downSide === 'top'
        ? `${x} ${y}`
        : `${acrossSide} ${x} ${downSide} ${y}`
}

// How many pixels there are in one of a unit, across or down the stage
function pixelsPer(unit, axis) {
    const { width, height } = $('stage').getBoundingClientRect()
    const fontSize = (el) => parseFloat(getComputedStyle(el).fontSize)
    return {
        '%': (axis === 'across' ? width : height) / 100,
        px: 1,
        em: fontSize(page),
        rem: fontSize(document.documentElement),
        vw: window.innerWidth / 100,
        vh: window.innerHeight / 100,
    }[unit]
}

// Change the unit, keeping the lights where they are
function changeUnit(axis, unit) {
    const pixels = leaving[axis] * pixelsPer(leaving[`${axis}Unit`], axis)
    const places = ['em', 'rem'].includes(unit) ? 1 : 0
    leaving[axis] = Number((pixels / pixelsPer(unit, axis)).toFixed(places))
    leaving[`${axis}Unit`] = unit
}

// The sliders always reach from one side of the stage to the other
function showPosition() {
    ;['across', 'down'].forEach((axis) => {
        const unit = leaving[`${axis}Unit`]
        const reach = pixelsPer('%', axis) * 100
        $(axis).max = Math.round(reach / pixelsPer(unit, axis))
        $(axis).step = ['em', 'rem'].includes(unit) ? 0.1 : 1
        showField(axis, leaving[axis])
    })
}

// The settings for one light, leaving out anything that isn't set
function settings(item) {
    return FIELDS.filter((name) => item[name] !== undefined).map((name) => [
        name,
        item[name],
    ])
}

// The canvases, in the same order as the list of lights
const canvases = () => [...page.querySelectorAll('canvas')].reverse()

// Set up the lights again, and show the result
function update() {
    clearTimeout(moveTimer)
    const before = canvases().map((el) => getComputedStyle(el).translate)
    instance?._destroy()
    canvases().forEach((el) => el.remove())
    page.querySelector('[data-sl]')?.remove()

    const options = {}
    if (method === 'html') {
        page.insertAdjacentHTML('afterbegin', markup())
    } else {
        Object.assign(options, leaveOptions(), {
            aSrchLtElsOpts: lights.map((item) =>
                Object.fromEntries(settings(item)),
            ),
        })
    }
    instance = searchLights()._init({
        sParentEl: '#page',
        bRespectReducedMotion: !isOverridden,
        options,
    })

    if (isDrifting()) {
        carryOn(before)
        return
    }
    // The others would stay hidden until the pointer arrives
    const { x, y } = visiblePointer()
    moveTo(x, y)
    if (leaving.leave === 'stay') leave()
    else moveTimer = setTimeout(leave, PREVIEW_TIME)
}

// Start the new lights from where the old ones were, so that nothing jumps
function carryOn(before) {
    if (!before.length) return
    const els = canvases()
    const after = els.map(({ style }) => [
        style.translate,
        style.transitionDuration,
    ])
    els.forEach(({ style }, i) => {
        style.transitionDuration = '0s'
        style.translate = before[i] ?? before.at(-1)
    })
    // Reading a style makes the browser take note of where they are now
    els.forEach((el) => getComputedStyle(el).translate)
    els.forEach(({ style }, i) => {
        ;[style.translate, style.transitionDuration] = after[i]
    })
}

// Tell the plugin that the pointer is here
function moveTo(x, y) {
    page.dispatchEvent(
        new PointerEvent('pointermove', { clientX: x, clientY: y }),
    )
}

// Tell the plugin that the pointer has left
function leave() {
    page.dispatchEvent(new PointerEvent('pointerleave'))
}

// Where the pointer last was, kept clear of the edges of the stage
function visiblePointer() {
    const { left, right, top, bottom } = $('stage').getBoundingClientRect()
    const clamp = (value, min, max) =>
        Math.max(min + 100, Math.min(value, max - 100))
    const { x, y } = pointer ?? {
        x: (left + right) / 2,
        y: (top + bottom) / 2,
    }
    return { x: clamp(x, left, right), y: clamp(y, top, bottom) }
}

// Some settings only show when the lights move, so send them out and back.
// They return at their own speed, or drift back.
function sweep(isDrift) {
    const el = canvases()[0]
    if (!el) return
    clearTimeout(moveTimer)
    const box = el.getBoundingClientRect()
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    const wait = Math.max(...lights.map(({ timing }) => timing)) + 250

    moveTo(x < 200 ? x + 150 : x - 150, y)
    moveTimer = setTimeout(() => {
        if (isDrift) return leave()
        moveTo(x, y)
        moveTimer = setTimeout(leave, wait)
    }, wait)
}

// * Shapes

// Find the path data in whatever has been pasted
function readPath(text) {
    const paths = text.includes('<')
        ? [...text.matchAll(/\sd\s*=\s*(["'])(.*?)\1/gs)].map(
              (match) => match[2],
          )
        : [text]
    const data = paths
        // Each path starts from the corner, not from the end of the last one
        .map((path) => path.trim().replace(/^m/, 'M').replace(/\s+/g, ' '))
        .join(' ')
    return /^M[a-z\d\s.,+-]+$/i.test(data) && hasSize(data) ? data : undefined
}

function hasSize(data) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    svg.innerHTML = `<path d="${data}"/>`
    svg.style.position = 'absolute'
    document.body.append(svg)
    const { width, height } = svg.firstChild.getBBox()
    svg.remove()
    return width > 0 && height > 0
}

// * Easing

// Any CSS easing function, or nothing if the browser doesn't know it
function readEasing(text) {
    const easing = text.trim().replace(/\s+/g, ' ')
    return /^[a-z\d\s.,%()+-]+$/i.test(easing) &&
        !/var\(/i.test(easing) &&
        window.CSS.supports('transition-timing-function', easing)
        ? easing
        : undefined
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

const quote = (value) => (typeof value === 'string' ? `'${value}'` : value)

// Add spaces to the start of every line
function indent(text, spaces) {
    return text.replace(/^(?=.)/gm, ' '.repeat(spaces))
}

function jsCode() {
    const items = lights.map((item) => {
        const lines = settings(item).map(
            ([name, value]) => `    ${name}: ${quote(value)},`,
        )
        return `{\n${lines.join('\n')}\n},`
    })
    const options = Object.entries(leaveOptions()).map(
        ([name, value]) => `${name}: ${quote(value)},`,
    )
    return `<script src="searchlights.js"></script>
<script>
    searchLights()._init({
        options: {
${indent(options.join('\n'), 12)}
            aSrchLtElsOpts: [
${indent(items.join('\n'), 16)}
            ],
        },
    })
</script>

${CSS}`
}

// Write data attributes, one to a line. They have no capitals,
// so driftEasing is data-sl-drift-easing.
const attributes = (entries) =>
    entries
        .map(([name, value]) => [
            name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`),
            value,
        ])
        .map(([name, value]) => `    data-sl-${name}="${value}"`)
        .join('\n')

// The canvases, in a wrapper with the options they share
function markup() {
    // The last element in the page is the one on top
    const items = [...lights]
        .reverse()
        .map(
            (item) =>
                `<canvas\n    class="searchlight"\n${attributes(settings(item))}\n    hidden\n></canvas>`,
        )
    return `<div
    data-sl
${attributes(Object.entries(leaveOptions()))}
>
${indent(items.join('\n'), 4)}
</div>`
}

function htmlCode() {
    return `${markup()}

<script src="searchlights.js"></script>
<script>
    searchLights()._init()
</script>

${CSS}`
}

// * Updating the page

function showField(name, value) {
    const input = $(name)
    input.value = value ?? ''
    if (input.type === 'range') {
        const done = (input.value - input.min) / (input.max - input.min)
        input.style.setProperty('--fill', `${done * 100}%`)
    }
    const output = document.querySelector(`output[for="${name}"]`)
    if (output) output.textContent = value + (UNITS[name] ?? '')
}

// Show an easing in its menu, and in the box for your own.
// The text in the box is kept under the same name with Draft on the end.
function showEasing(name, owner, fallback) {
    const easing = owner[name]
    const draft = owner[`${name}Draft`]
    const isCustom = draft !== undefined
    $(name).value = isCustom
        ? CUSTOM
        : Object.keys(EASINGS).find((key) => EASINGS[key] === easing)
    $(`${name}-custom`).hidden = !isCustom
    const box = $(`${name}Draft`)
    if (isCustom && box.value !== draft) box.value = draft
    $(`${name}-note`).textContent =
        isCustom && !easing ? `Not an easing function, so ${fallback}.` : ''
}

function showValues() {
    const item = lights[current]
    FIELDS.forEach((name) => showField(name, item[name]))
    Object.entries(leaving).forEach(([name, value]) => showField(name, value))
    showPosition()
    document.querySelectorAll('[data-for]').forEach((el) => {
        el.hidden = !el.dataset.for.split(' ').includes(leaving.leave)
    })

    const isCustom = item.draft !== undefined
    $('shape').value = isCustom
        ? CUSTOM
        : Object.keys(SHAPES).find((name) => SHAPES[name] === item.shape)
    $('custom').hidden = !isCustom
    if (isCustom && $('draft').value !== item.draft) {
        $('draft').value = item.draft
    }
    $('draft-note').textContent =
        isCustom && !item.shape
            ? 'No path data found, so this one is a circle.'
            : ''

    showEasing('easing', item, 'this one uses ease-out')
    showEasing('driftEasing', leaving, 'they use ease-in-out')
    if (!isDrifting()) $('driftEasing-custom').hidden = true

    $('lights').children[current].style.setProperty('--swatch', item.color)
    $('current').previousElementSibling.style.setProperty(
        '--swatch',
        item.color,
    )
    $('current').textContent = `Searchlight ${current + 1}`
    $('code').textContent = method === 'js' ? jsCode() : htmlCode()
}

// Only for visitors who prefer less motion
function showMotion() {
    $('motion').hidden = !reducedMotion.matches
    $('motion-note').textContent = isOverridden
        ? 'The searchlights are on.'
        : 'Your device asks for less motion, so the searchlights are off.'
    $('motion-toggle').textContent = isOverridden
        ? 'Turn the lights off'
        : 'Turn the lights on'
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
    const preset = PRESETS[name]
    lights = preset.lights.map((item) => ({ ...item }))
    leaving = { ...LEAVING, ...preset.leaving }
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
    const item = lights[current]
    if (id === 'shape') {
        // Start from the last shape, so there is something to change
        item.draft = value === CUSTOM ? (item.shape ?? SHAPES.Star) : undefined
        item.shape = item.draft ?? SHAPES[value]
    } else if (id === 'draft') {
        item.draft = value
        item.shape = readPath(value)
    } else if (['easing', 'driftEasing'].includes(id)) {
        const owner = id in leaving ? leaving : item
        // Start from the last function, so there is something to change
        const last = owner[id]?.includes('(') ? owner[id] : EASINGS.Overshoot
        const draft = value === CUSTOM ? last : undefined
        owner[`${id}Draft`] = draft
        owner[id] = draft ?? EASINGS[value]
    } else if (['easingDraft', 'driftEasingDraft'].includes(id)) {
        const name = id.replace('Draft', '')
        const owner = name in leaving ? leaving : item
        owner[id] = value
        owner[name] = readEasing(value)
    } else if (['acrossUnit', 'downUnit'].includes(id)) {
        changeUnit(id.replace('Unit', ''), value)
    } else {
        const target = id in leaving ? leaving : item
        target[id] = type === 'range' ? Number(value) : value
    }
    showValues()
    update()
})

$('controls').addEventListener('change', (e) => {
    const { id } = e.target
    if (['timing', 'easing', 'easingDraft'].includes(id)) sweep()
    if (['drift', 'driftEasing', 'driftEasingDraft'].includes(id)) sweep(true)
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
    const isOpen = document.body.classList.toggle('is-open')
    $('tab').setAttribute('aria-expanded', isOpen)
})

document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !document.body.classList.contains('is-open')) {
        return
    }
    $('tab').click()
    $('tab').focus()
})

page.addEventListener('pointermove', (e) => {
    if (!e.isTrusted) return
    clearTimeout(moveTimer)
    pointer = { x: e.clientX, y: e.clientY }
})

// The plugin finds its position again when the window changes size,
// so let it know when the drawer changes the size of the stage
new ResizeObserver(() => {
    window.dispatchEvent(new Event('resize'))
    showPosition()
}).observe($('stage'))

$('motion-toggle').addEventListener('click', () => {
    isOverridden = !isOverridden
    showMotion()
    update()
})

reducedMotion.addEventListener('change', () => {
    isOverridden = false
    showMotion()
    update()
})

// * Start

fillSelect('preset', Object.keys(PRESETS))
fillSelect('blend', BLENDS)
fillSelect('easing', [...Object.keys(EASINGS), CUSTOM])
fillSelect('driftEasing', [...Object.keys(EASINGS), CUSTOM])
fillSelect('shape', [...Object.keys(SHAPES), CUSTOM])
usePreset('Warm white')
showMotion()
update()
