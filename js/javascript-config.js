// MESS WITH ME!
const slOpts = {
    bEnableShowHide: true,

    // Used by any searchlight below that doesn't set its own
    options: {
        opacity: 0.8,
        blend: 'screen',
        blur: 6,
        timing: 1,
        easing: 'ease',
        dia: 300,
    },
}

slOpts.options.aSrchLtElsOpts = [
    {
        classes: ['test-a', 'blue'],
        color: 'rgb(33, 27, 27)',
        blur: 1,
        easing: 'ease-out',
        timing: 10,
    },
    {
        classes: ['test-a', 'red'],
        color: 'rgb(15,30,200)',
        dia: 250,
        blur: 2,
        opacity: 1,
    },
    {
        classes: ['test-a', 'green'],
        color: 'rgb(15,200,30)',
        opacity: 0.5,
    },
]

searchLights()._init(slOpts)
