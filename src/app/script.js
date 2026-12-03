import { links } from './links'
import { contact } from './siteData'
import { writings } from 'virtual:writings'

// The whole stage, scene by scene: what each one says and how it is staged.
//
// A scene is a set (a wall colour over a floor colour), the props standing in it, and its beats. The
// stage moves to the next beat every half screen of scroll. A beat can add a line (`rise`), a typed
// footnote (`type`), links, a row of stickers (`pills`) or a highlighted `list`. The next beat's text
// replaces it, unless that beat has `stack`, which adds it underneath. A beat can also move props
// (`moves`) and send the token somewhere (`token`).
//
// Props are placed in set units. The set is 1600 × 900, anchored at the bottom centre of the screen:
// x runs from its centre, y up from its bottom edge, and the floor is the bottom 300. `h` is a
// prop's height, not counting a `plinth` ([width, height]) it stands on. On portrait screens the set
// is cropped at the sides, so `portrait` can override x and y and scale a prop (s) from its foot point.
// `key` props must stay in view on phones.
// `start` is a prop's state before its first move; `moves` tween a prop to a new state: dx and dy in
// set units, s (scale), r (degrees), o (opacity), and what a drawn prop uses: grow (columns rising,
// cracks opening, dominoes falling), a (an orbit's angle), n (a compass needle), t (a balance's tilt).
// The id `set` moves the scene itself: shift (0 to 1) turns the wall to `wallTo`.
// `token` names a prop (the token sits on top of it), an anchor on a framed picture, or 'stop' (the
// hero's full stop). Each scene names where the token is when it enters, and a scene that irises in
// opens round that point. A scene that pulls back starts close on its `focus` prop.

const BASE = import.meta.env.BASE_URL

// Diagrams drawn in scripts/diagrams/ and aged by its age.py; they hang framed on the walls.
const diagram = (name, width, height, alt) => ({ src: `${BASE}assets/diagrams/${name}.jpg`, width, height, alt })

// Cut-outs from The Met's Open Access collection: scripts/cast/ fetches and mattes them.
export const cast = (id) => `${BASE}assets/cast/${id}.webp`

// Where the four experts stand on a portrait screen: closer together, the widest (d) furthest right.
const PORTRAIT_ROW = [-250, -85, 80, 240]
const EXPERTS = ['a', 'b', 'c', 'd']

// The four experts on plinths in a row (stops 3, 4 and 8).
const experts = () => EXPERTS.map((name, index) => ({
  id: `expert-${name}`, cast: `expert-${name}`, x: -590 + index * 270, y: 40, h: 270, plinth: [170, 160],
  key: true, portrait: { x: PORTRAIT_ROW[index], s: 0.82 },
}))

const crumb = (stop) => `## research / ### ${stop}`

// The black box's four roles, as the old site named them: [prop, role, caption].
const ROLES = [
  ['worker', 'Worker', 'a spawned line of work'],
  ['justice', 'Verifier', 'checks the candidate before it counts'],
  ['reviewer', 'Reviewer', 'challenges the claim, not the vibe'],
  ['vulcan', 'Executor', 'the action that actually lands'],
]
const ROLE_X = [-560, -190, 190, 560]
const ROLE_PORTRAIT_X = [-255, -85, 85, 255]

// The black box's decision log, as the old site kept it: [decision, entry], typed two to a beat.
const DECISIONS = [
  ['Delegation', 'Orchestrator. Task needs another context. Worker spawned.'],
  ['Verification', 'Verifier. Conflicting evidence. Plan revised.'],
  ['Synthesis', 'Orchestrator. Branches finished. One maintained claim.'],
  ['Rerouting', 'Orchestrator. Wrong specialist. Handoff changed.'],
  ['Recovery', 'Watchdog. Drift after an action. Retry from checkpoint.'],
  ['Stopping', 'Orchestrator. Enough evidence, or too much cost. Rollout ends.'],
]
const logged = (from) => DECISIONS.slice(from, from + 2).map(([decision, entry]) => `${decision}: ${entry}`).join('\n')

const project = (name) => `## projects / ### ${name}`

// The projects opener's five stands, one thing from each project on each.
const STANDS = [-560, -280, 0, 280, 560]
const STAND_PORTRAIT = [-270, -135, 0, 135, 270]

const NOSH_STEPS = [
  'Research direction',
  'Mission definition',
  'Agent delegation',
  'Experiment execution',
  'Evidence capture',
  'Review and challenge',
  'Claim maintenance',
  'Paper production',
]

// The curtain call's line-up, at 45% on a portrait screen so all of it fits.
const lineup = (x) => ({ x: Math.round(x * 0.45), s: 0.45 })

export const scenes = [
  {
    id: 'hero',
    crumb: '',
    wall: 'blush',
    floor: 'ultramarine',
    title: 'Dev Vyas',
    lines: [
      { rise: 'studies what happens *between* the agents.' },
      { links: [['GitHub', contact.github], ['LinkedIn', contact.linkedin]] },
    ],
    token: 'stop',
    props: [
      { id: 'chair', cast: 'chair', x: -470, y: 40, h: 330, portrait: { x: -250 } },
      { id: 'model', cast: 'model', x: 150, y: 50, h: 290, plinth: [210, 180], key: true, portrait: { x: 20 } },
      { id: 'clock', cast: 'clock', x: 560, y: 40, h: 420, portrait: { x: 270 } },
    ],
    beats: [{ token: 'model' }],
  },
  {
    id: 'what',
    crumb: '## what this is',
    heading: 'What this is',
    wall: 'cream',
    floor: 'tomato',
    enter: 'rise',
    token: 'bridle',
    // Four pedestals; one thing pops onto each, line by line.
    props: [
      ...[-480, -160, 160, 480].map((x, index) => ({
        id: `stand-${index}`, x, y: 40, h: 0, plinth: [130, 150], portrait: { x: [-258, -86, 86, 258][index] },
      })),
      ...[['bridle', 280], ['watch', 150], ['book', 190], ['jar', 190]].map(([id, h], index) => ({
        id, cast: id, x: [-480, -160, 160, 480][index], y: 188, h, key: true,
        portrait: { x: [-258, -86, 86, 258][index], s: 0.75 }, start: { dy: 70, s: 0.4, o: 0 },
      })),
    ],
    beats: [
      { rise: 'Most days: *harness engineering*.', moves: { bridle: { dy: 0, s: 1, o: 1 } } },
      { rise: 'The other days: *efficient ML*.', stack: true, moves: { watch: { dy: 0, s: 1, o: 1 } }, token: 'watch' },
      { rise: 'One paper in production.', stack: true, moves: { book: { dy: 0, s: 1, o: 1 } }, token: 'book' },
      { rise: 'Tokens cached: as many as possible.', stack: true, moves: { jar: { dy: 0, s: 1, o: 1 } }, token: 'jar' },
    ],
  },
  {
    id: 'research',
    crumb: '## research',
    heading: 'Research',
    wall: 'lilac',
    floor: 'sage',
    enter: 'iris',
    token: 'station-1',
    props: [
      {
        id: 'route',
        frame: diagram('route', 1600, 1000, 'Engraved route map of nine stations, from recurrent computation to causal orchestration.'),
        anchors: { 'station-1': [0.081, 0.8] },
        x: 230, y: 340, h: 460, key: true, portrait: { x: 0, s: 0.92 },
      },
      { id: 'model', cast: 'model', x: -560, y: 40, h: 250, plinth: [190, 150], portrait: { x: -250, s: 0.6 } },
    ],
    beats: [
      { rise: 'Nine stops.' },
      { rise: 'No shortcuts.', stack: true },
      { type: 'oldest first', stack: true },
    ],
  },
  {
    id: 'stop-1',
    crumb: crumb('1. recurrent computation'),
    heading: '1. Recurrent computation',
    wall: 'mint',
    floor: 'ultramarine',
    enter: 'iris',
    token: 'globe',
    props: [
      {
        id: 'recurrent',
        frame: diagram('recurrent', 1000, 1000, 'Engraved diagram: one transformer block, attention and feed-forward, applied to a token again and again.'),
        x: 530, y: 370, h: 420, portrait: { x: 215, s: 0.7 },
      },
      { id: 'globe', cast: 'globe', x: -130, y: 40, h: 330, plinth: [200, 140], key: true, portrait: { x: -60 } },
      // The token goes round the globe once a beat.
      { id: 'orbit', kind: 'orbit', x: -130, y: 345, h: 0, radius: [250, 70], portrait: { x: -60 }, start: { a: 0 } },
    ],
    beats: [
      { rise: 'It started with one question:' },
      { rise: 'can a model spend *more compute* on a single token?', stack: true, token: 'orbit' },
      { rise: 'Run the same block again.', moves: { orbit: { a: 360 } } },
      { rise: 'And again.', stack: true, moves: { orbit: { a: 720 } } },
      { links: [['MoRE code', links.more], ['Demo', links.moreDemo]], stack: true },
    ],
  },
  {
    id: 'stop-2',
    crumb: crumb('2. mixture of recurrent experts'),
    heading: '2. Mixture of recurrent experts',
    wall: 'blush',
    floor: 'sage',
    enter: 'pan',
    token: 'expert-b',
    props: [
      {
        id: 'more',
        frame: diagram('more', 1500, 1000, 'Engraved diagram: a router inside a recurrent block sends a token to some of four experts, and the block loops.'),
        x: 500, y: 410, h: 390, portrait: { x: 160, s: 0.65 },
      },
      // In an arc: the outer two forward, the inner two further back.
      ...EXPERTS.map((name, index) => {
        const back = index === 1 || index === 2
        return {
          id: `expert-${name}`, cast: `expert-${name}`, x: [-640, -380, -120, 150][index], y: back ? 90 : 30,
          h: back ? 240 : 270, plinth: back ? [150, 140] : [170, 160], key: true, portrait: { x: PORTRAIT_ROW[index], s: 0.82 },
        }
      }),
    ],
    beats: [
      { rise: 'Then: experts, *inside* the loop.' },
      { rise: 'Specialised components,', token: 'expert-d' },
      { rise: 'each doing its own iterative computation.', stack: true, token: 'expert-b' },
    ],
  },
  {
    id: 'stop-3',
    crumb: crumb('3. continual learning'),
    heading: '3. Continual learning',
    wall: 'cream',
    wallTo: 'mustard',
    floor: 'ultramarine',
    enter: 'rise',
    token: 'expert-b',
    props: [
      {
        id: 'continual',
        frame: diagram('continual', 1673, 1144, 'Photocopied diagram: three tasks in sequence; the experts are locked, and the router fades task by task.'),
        x: 500, y: 390, h: 390, portrait: { x: 170, s: 0.65 },
      },
      ...experts(),
      // A glass dome for each expert, lowered onto its plinth.
      ...EXPERTS.map((name, index) => ({
        id: `cloche-${name}`, kind: 'cloche', x: -590 + index * 270, y: 200, h: 300, w: 190,
        portrait: { x: PORTRAIT_ROW[index], y: 40 + 160 * 0.82, s: 0.82 }, start: { dy: 520, o: 0 },
      })),
      { id: 'chooser', cast: 'chooser', x: 620, y: 30, h: 560, portrait: { x: 260 } },
    ],
    beats: [
      { rise: 'Then the data shifted.', moves: { set: { shift: 1 } } },
      {
        rise: 'I protected the experts.',
        moves: Object.fromEntries(EXPERTS.map((name) => [`cloche-${name}`, { dy: 0, o: 1 }])),
      },
      { rise: 'Not enough.', stack: true, token: 'chooser' },
      { rise: 'The part *choosing* the expert could forget too.', moves: { chooser: { o: 0.4 } } },
    ],
  },
  {
    id: 'stop-4',
    crumb: crumb('4. mixture of bidders'),
    heading: '4. Mixture of bidders',
    wall: 'butter',
    floor: 'tomato',
    enter: 'iris',
    token: 'expert-b',
    props: [
      {
        id: 'mob',
        frame: diagram('mob', 1234, 1508, 'Photocopied diagram: the learned router struck out, experts bidding in a stateless auction, and bars for 88.77%, 27.96% and 19.54% on Split-MNIST.'),
        x: 530, y: 360, h: 470, portrait: { x: 190 },
      },
      ...EXPERTS.map((name, index) => ({
        id: `paddle-${name}`, paddle: true, x: -500 + index * 270, y: 300, h: 190,
        portrait: { x: PORTRAIT_ROW[index] + 72, s: 0.82 }, start: { dy: -120, o: 0 },
      })),
      ...experts(),
      { id: 'chooser', cast: 'chooser', x: 600, y: 30, h: 580, portrait: { x: 250 }, start: { o: 0.4 } },
      {
        id: 'columns',
        columns: [['MoB', 88.77], ['monolithic EWC', 27.96], ['gated MoE', 19.54]],
        x: -150, y: 40, h: 500, key: true, portrait: { x: 0 }, start: { grow: 0, o: 0 },
      },
    ],
    beats: [
      { rise: 'So the learned router went.', moves: { chooser: { dx: 900 } } },
      {
        rise: 'In its place: a *stateless* auction.',
        moves: Object.fromEntries(EXPERTS.map((name) => [`paddle-${name}`, { dy: 0, o: 1 }])),
      },
      {
        rise: 'Experts bid on competence, and on what forgetting would cost them.',
        moves: { 'paddle-a': { dy: 20 }, 'paddle-b': { dy: 50 }, 'paddle-c': { dy: 120 }, 'paddle-d': { dy: 10, r: -6 } },
        token: 'expert-c',
      },
      {
        rise: 'Split-MNIST, average accuracy:',
        moves: {
          ...Object.fromEntries(EXPERTS.flatMap((name) => [
            [`expert-${name}`, { dy: -60, o: 0 }],
            [`paddle-${name}`, { dy: -60, o: 0 }],
          ])),
          columns: { grow: 1, o: 1 },
        },
        token: 'columns',
      },
      { type: 'as reported in the paper, 2025/12', stack: true },
      { links: [['Paper', links.mobPaper], ['Code', links.mobCode]], stack: true },
    ],
  },
  {
    id: 'stop-5',
    crumb: crumb('5. entropy-based expert allocation'),
    heading: '5. Entropy-based expert allocation',
    wall: 'lilac',
    floor: 'mustard',
    enter: 'rise',
    token: 'balance',
    props: [
      // The token on one pan of a balance that never settles.
      { id: 'balance', kind: 'balance', x: 280, y: 40, h: 400, w: 460, key: true, portrait: { x: 70, s: 0.7 } },
      { id: 'die-a', cast: 'die-a', x: -430, y: 40, h: 110, portrait: { x: -240 }, start: { dx: 760, r: 420, o: 0 } },
      { id: 'die-b', cast: 'die-b', x: -250, y: 60, h: 95, portrait: { x: -130 }, start: { dx: 640, r: -330, o: 0 } },
    ],
    beats: [
      {
        rise: 'Could uncertainty decide how many experts a token gets?',
        moves: { 'die-a': { dx: 0, r: 12, o: 1 }, 'die-b': { dx: 0, r: -7, o: 1 }, balance: { t: -9 } },
      },
      { rise: 'A plausible proxy', moves: { balance: { t: 7 } } },
      { rise: 'is still only a proxy.', stack: true, moves: { balance: { t: -5 } } },
      { type: 'No result is claimed here.', stack: true, moves: { balance: { t: 3 } } },
    ],
  },
  {
    id: 'stop-6',
    crumb: crumb('6. PPO stability'),
    heading: '6. PPO stability',
    wall: 'mint',
    floor: 'tomato',
    enter: 'pan',
    token: 'slate',
    props: [
      {
        id: 'ppo',
        frame: diagram('ppo', 1500, 1000, 'Engraved diagram: the same five probe states put to the policy after each update; one action flips while episodic return stays flat.'),
        x: 480, y: 400, h: 380, portrait: { x: 150, s: 0.6 },
      },
      // The return, flat on a slate.
      { id: 'slate', kind: 'slate', x: -630, y: 50, h: 220, w: 270, portrait: { x: -270, s: 0.6 } },
      // Five probes: compasses on posts, rising in together; one needle flips.
      ...[0, 1, 2, 3, 4].map((index) => ({
        id: `probe-${index}`, paddle: true, needle: true, x: -360 + index * 190, y: 40, h: 260, w: 110,
        key: index === 2, portrait: { x: -250 + index * 125, s: 0.7 },
        start: { dy: -90, o: 0, n: [12, -18, 6, 24, -9][index] },
      })),
    ],
    beats: [
      { rise: 'Meanwhile: can a policy drift while its return looks fine?' },
      {
        rise: 'Hold a few probe states fixed, and watch what the policy does on them.',
        moves: Object.fromEntries([0, 1, 2, 3, 4].map((index) => [`probe-${index}`, { dy: 0, o: 1 }])),
        token: 'probe-2',
      },
      { pills: ['fixed probes', 'action flips', 'margin-aware risk', 'the limits of raw KL'], stack: true, moves: { 'probe-2': { n: 186 } } },
      { rise: 'Probes are instruments, not guarantees.' },
      { type: 'The repository holds the experiments and the paper artifact.', stack: true },
      { links: [['Code', links.ppo]], stack: true },
    ],
  },
  {
    id: 'stop-7',
    crumb: crumb('7. agent harnesses'),
    heading: '7. Agent harnesses',
    wall: 'cream',
    floor: 'sage',
    enter: 'pullback',
    focus: 'model',
    token: 'model',
    props: [
      {
        id: 'harness',
        frame: diagram('harness', 1341, 1014, 'Photocopied diagram: a model in the middle of coding agents, subagent extensions, orchestration harnesses, workers, reviewers, maintained artifacts and long-running workflows.'),
        x: 500, y: 400, h: 390, portrait: { x: 170, s: 0.6 },
      },
      { id: 'bridle', cast: 'bridle', x: -600, y: 40, h: 330, portrait: { x: -270, s: 0.7 } },
      { id: 'worker', cast: 'worker', x: -330, y: 40, h: 230, portrait: { x: -160, s: 0.7 } },
      { id: 'model', cast: 'model', x: 0, y: 40, h: 290, plinth: [210, 180], key: true, portrait: { x: 0, s: 0.85 } },
      // The reviewer reads over the ledgers.
      { id: 'reviewer', cast: 'reviewer', x: 330, y: 70, h: 330, portrait: { x: 190, s: 0.7 } },
      { id: 'ledgers', cast: 'book', x: 330, y: 40, h: 170, portrait: { x: 190, s: 0.7 } },
    ],
    beats: [
      { rise: 'After enough models, coding agents, subagent extensions and harnesses,' },
      { rise: 'I stopped watching the model' },
      { rise: 'and started watching *the system around it*.', stack: true, token: 'bridle' },
      {
        pills: ['workers', 'reviewers', 'maintained artifacts', 'BMAD-ML', 'NOSH', 'workflows allowed to run for a long time'],
        stack: true,
        token: 'reviewer',
      },
    ],
  },
  {
    id: 'stop-8',
    crumb: crumb('8. agent systems'),
    heading: '8. Agent systems',
    wall: 'blush',
    floor: 'ultramarine',
    enter: 'pan',
    token: 'expert-a',
    props: [
      {
        id: 'systems',
        frame: diagram('systems', 1000, 1000, 'Engraved diagram: model calls on a ring, with a failure marked in each gap between them.'),
        x: 560, y: 400, h: 390, portrait: { x: 210, s: 0.6 },
      },
      ...experts(),
      // One crack in the floor per failure.
      {
        id: 'cracks', kind: 'cracks', x: 0, y: 0, h: 0, portrait: { x: 0, s: 0.5 }, start: { grow: 0 },
        cracks: [[-725, 120, 120], [-455, 210, 150], [-185, 80, 130], [85, 200, 160], [355, 100, 130], [610, 190, 150]],
      },
    ],
    beats: [
      { rise: 'The failures kept turning up in one place:' },
      { rise: '*between* the model calls.', stack: true, token: 'expert-b' },
      {
        list: ['unclear delegation', 'missing accountability', 'redundant work', 'weak verification', 'lost state', 'poor stopping decisions'],
        moves: { cracks: { grow: 1 } },
        token: 'expert-c',
      },
    ],
  },
  {
    id: 'stop-9',
    crumb: crumb('9. causal orchestration'),
    heading: '9. Causal orchestration',
    wall: 'sage',
    floor: 'tomato',
    enter: 'tilt',
    token: 'dominoes',
    props: [
      {
        id: 'causal',
        frame: diagram('causal', 1500, 1000, 'Engraved diagram: a state, the orchestrator’s proposed action, an intervention before execution, and the executed and suppressed branches.'),
        x: 480, y: 400, h: 380, portrait: { x: 160, s: 0.6 },
      },
      // The dominoes fall, and a hand holds the last one up.
      { id: 'dominoes', kind: 'dominoes', count: 6, x: -170, y: 50, h: 150, key: true, portrait: { x: -50, s: 0.75 }, start: { grow: 0 } },
      { id: 'hand', cast: 'hand', x: 370, y: 40, h: 190, portrait: { x: 355, s: 0.75 } },
    ],
    beats: [
      { rise: 'The next question isn’t whether orchestration *correlates* with success.' },
      { rise: 'It’s which decisions *cause* it,', moves: { dominoes: { grow: 1 } }, token: 'hand' },
      { rise: 'in which states,', stack: true },
      { rise: 'and at what cost.', stack: true },
    ],
  },
  {
    id: 'black-box',
    crumb: '## the black box',
    heading: 'The black box',
    dark: true,
    wall: 'night',
    floor: 'soot',
    enter: 'iris',
    token: 'worker',
    // Four figures standing in the dark; a spotlight comes up on each as its role is named.
    props: [
      ...ROLES.map(([id], index) => ({
        id: `spot-${id}`, kind: 'spot', x: ROLE_X[index], y: 0, h: 900, w: 330,
        portrait: { x: ROLE_PORTRAIT_X[index], s: 0.6 }, start: { o: 0 },
      })),
      { id: 'worker', cast: 'worker', x: ROLE_X[0], y: 40, h: 240, key: true, portrait: { x: ROLE_PORTRAIT_X[0], s: 0.6 }, start: { l: 0 } },
      { id: 'justice', cast: 'justice', x: ROLE_X[1], y: 40, h: 350, key: true, portrait: { x: ROLE_PORTRAIT_X[1], s: 0.6 }, start: { l: 0 } },
      { id: 'reviewer', cast: 'reviewer', x: ROLE_X[2], y: 70, h: 330, key: true, portrait: { x: ROLE_PORTRAIT_X[2], s: 0.6 }, start: { l: 0 } },
      { id: 'ledgers', cast: 'book', x: ROLE_X[2], y: 40, h: 170, portrait: { x: ROLE_PORTRAIT_X[2], s: 0.6 }, start: { l: 0 } },
      { id: 'vulcan', cast: 'vulcan', x: ROLE_X[3], y: 40, h: 430, key: true, portrait: { x: ROLE_PORTRAIT_X[3], s: 0.6 }, start: { l: 0 } },
    ],
    beats: [
      { rise: 'Agent systems get judged by their final answer.' },
      { rise: 'The decisions that produced it stay in the dark.', stack: true },
      ...ROLES.map(([id, role, caption], index) => ({
        rise: `*${role}*: ${caption}.`,
        stack: index > 0,
        moves: {
          [`spot-${id}`]: { o: 1 },
          ...Object.fromEntries((id === 'reviewer' ? ['reviewer', 'ledgers'] : [id]).map((lit) => [lit, { l: 1 }])),
        },
        token: id,
      })),
    ],
  },
  {
    id: 'decision-log',
    crumb: '## the black box',
    dark: true,
    wall: 'night',
    floor: 'soot',
    enter: 'pan',
    token: 'lacquer-lid',
    // A black lacquer box on a plinth: it opens, lit from inside, and the log types out.
    props: [
      { id: 'glow', kind: 'glow', x: 330, y: 300, h: 300, w: 640, portrait: { x: 0, y: 196, s: 0.6 }, start: { o: 0 } },
      { id: 'lacquer', cast: 'lacquer', x: 330, y: 40, h: 138, plinth: [460, 150], key: true, portrait: { x: 0, s: 0.6 }, start: { l: 0.3 } },
      { id: 'lacquer-lid', cast: 'lacquer-lid', x: 330, y: 326, h: 55, portrait: { x: 0, y: 212, s: 0.6 }, start: { l: 0.3 } },
    ],
    beats: [
      {
        type: logged(0),
        moves: { 'lacquer-lid': { dx: 60, dy: 150, r: 12, l: 1 }, lacquer: { l: 1 }, glow: { o: 1 } },
        token: 'lacquer',
      },
      { type: logged(2), stack: true },
      { type: logged(4), stack: true },
      { rise: 'Adding another agent is easy.' },
      { rise: 'Knowing when it helps is the research problem.', stack: true },
    ],
  },
  {
    id: 'paper',
    crumb: '## the paper',
    heading: 'The paper',
    wall: 'butter',
    floor: 'ultramarine',
    enter: 'pullback',
    focus: 'lacquer',
    token: 'lacquer',
    // Out of the box into a room with two doorways: the action that ran, and the one that didn't.
    props: [
      { id: 'lacquer', cast: 'lacquer', x: -420, y: 40, h: 138, plinth: [460, 150], portrait: { x: -200, s: 0.5 } },
      {
        id: 'executed', kind: 'door', label: 'Executed', x: 280, y: 300, h: 300, w: 200, key: true,
        portrait: { x: 60, s: 0.7 }, start: { grow: 0 },
      },
      {
        id: 'suppressed', kind: 'door', label: 'Suppressed', ghost: true, x: 600, y: 300, h: 300, w: 200, key: true,
        portrait: { x: 250, s: 0.7 }, start: { grow: 0 },
      },
    ],
    beats: [
      { rise: 'Which orchestration decisions actually help?' },
      { rise: 'A controlled study of delegation, verification and stopping.' },
      { rise: 'Not correlations read off traces.' },
      { rise: 'An intervention: after the orchestrator proposes, before the action runs.', stack: true },
      {
        list: ['*Executed*: the action the treatment allowed.', '*Suppressed*: the counterfactual that stays unmeasured.'],
        moves: { executed: { grow: 1 }, suppressed: { grow: 1 } },
        token: 'executed',
      },
      {
        type: 'Working title: Causal Effects of Dynamic Orchestration Decisions in Multi-Agent LLM Systems.\n'
          + 'Paper in production. Repository and manuscript will be linked when ready for public release.',
      },
    ],
  },
  {
    id: 'sgpi',
    crumb: '## work / ### safe guard products international',
    chapter: 'Work',
    heading: 'Safe Guard Products International',
    wall: 'lilac',
    floor: 'tomato',
    enter: 'pan',
    token: 'claim',
    // A still life read like a claim photograph: detection boxes draw on and a magnifier comes over it.
    // The policy waits in a book.
    props: [
      {
        id: 'still-life',
        frame: { src: cast('still-life'), width: 1400, height: 1080, alt: 'Georg Flegel’s Still Life, framed, with detection boxes drawn round the things on the table.' },
        anchors: { claim: [0.36, 0.47] },
        boxes: [[0.07, 0.03, 0.32, 0.53], [0.41, 0.07, 0.28, 0.52], [0.28, 0.39, 0.165, 0.185], [0.665, 0.2, 0.16, 0.29], [0.61, 0.44, 0.33, 0.34]],
        x: 420, y: 380, h: 420, key: true, portrait: { x: 60, y: 300, s: 0.65 }, start: { grow: 0 },
      },
      { id: 'lens', kind: 'lens', x: 444, y: 578, h: 150, w: 150, portrait: { x: 76, y: 429, s: 0.65 }, start: { o: 0 } },
      { id: 'policy', cast: 'book', x: -560, y: 40, h: 190, plinth: [170, 150], portrait: { x: -250, s: 0.6 } },
    ],
    beats: [
      { rise: 'Vision-language models on claim images.' },
      {
        pills: ['preprocessing', 'targeted visual regions', 'YOLO-assisted localization'],
        stack: true,
        moves: { 'still-life': { grow: 1 }, lens: { o: 1 } },
      },
      {
        rise: 'And an internal agentic claims assistant that surfaced the applicable policy while the form was being filled.',
        token: 'policy',
      },
      { type: 'That assistant is internal.', stack: true },
    ],
  },
  {
    id: 'medxai',
    crumb: '## work / ### medxai',
    heading: 'MEDxAI',
    wall: 'mint',
    floor: 'mustard',
    enter: 'pan',
    token: 'balance',
    // Apothecary jars, and stop 5's balance, which settles level this time.
    props: [
      { id: 'jar-a', cast: 'jar-a', x: -620, y: 40, h: 250, portrait: { x: -280, s: 0.6 } },
      { id: 'jar-b', cast: 'jar-b', x: -450, y: 40, h: 270, portrait: { x: -195, s: 0.6 } },
      { id: 'jar-c', cast: 'jar-c', x: -280, y: 40, h: 230, portrait: { x: -105, s: 0.6 } },
      { id: 'balance', kind: 'balance', x: 360, y: 40, h: 400, w: 460, key: true, portrait: { x: 150, s: 0.6 }, start: { t: -10 } },
    ],
    beats: [
      { rise: 'End-to-end ML for prediction and recommendation.', moves: { balance: { t: 7 } }, token: 'jar-b' },
      { rise: 'Then the part that decides whether any of it matters:', moves: { balance: { t: -4 } }, token: 'balance' },
      { pills: ['production integration', 'reliability', 'efficiency'], stack: true, moves: { balance: { t: 0 } } },
    ],
  },
  {
    id: 'projects',
    crumb: '## projects',
    heading: 'Projects',
    wall: 'cream',
    floor: 'ultramarine',
    enter: 'rise',
    token: 'microscope',
    // Five stands, and a thing from each project popping onto them.
    props: [
      ...STANDS.map((x, index) => ({
        id: `stand-${index}`, x, y: 40, h: 0, plinth: [120, 150], portrait: { x: STAND_PORTRAIT[index], s: 0.75 },
      })),
      ...[['microscope', 230], ['ecorche', 270], ['hound', 170], ['seal', 150]].map(([id, h], index) => ({
        id, cast: id, x: STANDS[index], y: 188, h, key: true,
        portrait: { x: STAND_PORTRAIT[index], y: 151, s: 0.6 }, start: { dy: 70, s: 0.4, o: 0 },
      })),
      {
        id: 'tiles', kind: 'tiles', weeks: 4, x: STANDS[4], y: 188, h: 120, key: true,
        portrait: { x: STAND_PORTRAIT[4], y: 151, s: 0.6 }, start: { p: 1, dy: 70, s: 0.4, o: 0 },
      },
    ],
    beats: [
      {
        rise: 'Five things, built.',
        moves: Object.fromEntries(['microscope', 'ecorche', 'hound', 'seal', 'tiles'].map((id) => [id, { dy: 0, s: 1, o: 1 }])),
      },
    ],
  },
  {
    id: 'nosh',
    crumb: project('nosh'),
    heading: 'NOSH',
    wall: 'sage',
    floor: 'mustard',
    enter: 'iris',
    token: 'microscope',
    lines: [{ links: [['Website', links.noshSite], ['Code', links.nosh]] }],
    // The microscope, and eight posts along a track, lit one by one as the token rides past them.
    props: [
      { id: 'microscope', cast: 'microscope', x: 650, y: 40, h: 280, plinth: [150, 130], key: true, portrait: { x: 255, s: 0.55 } },
      { id: 'track', kind: 'track', count: 8, x: 150, y: 120, h: 170, w: 700, key: true, portrait: { x: -40, s: 0.42 }, start: { grow: -0.15 } },
    ],
    beats: [
      { rise: 'Networked Orchestrated Science Harness.' },
      { pills: ['active development'], stack: true },
      { rise: 'A local-first research operating environment' },
      { rise: 'for accountable, reproducible agent-run ML research.', stack: true },
      { list: NOSH_STEPS, moves: { track: { grow: 1 } }, token: 'track' },
    ],
  },
  {
    id: 'nosh-state',
    crumb: project('nosh'),
    wall: 'butter',
    floor: 'sage',
    enter: 'pan',
    token: 'ledgers',
    // Research kept as maintained state in the ledgers, while a transcript blows away.
    props: [
      { id: 'transcript', kind: 'papers', count: 1, x: -150, y: 60, h: 110, w: 170, portrait: { x: -200, s: 0.6 } },
      { id: 'ledgers', cast: 'book', x: 300, y: 40, h: 200, plinth: [200, 150], key: true, portrait: { x: 20, s: 0.6 } },
      { id: 'microscope', cast: 'microscope', x: 620, y: 40, h: 280, plinth: [150, 130], portrait: { x: 250, s: 0.55 } },
    ],
    beats: [
      { rise: 'Outputs are meant to become maintained, evidence-linked research state.' },
      {
        rise: 'Not another transcript that disappears when the chat does.',
        stack: true,
        moves: { transcript: { dx: -320, dy: 40, r: -25, o: 0 } },
      },
      { type: 'Not release-ready. Validation, security, accessibility, device, relay and soak-test gates are still open.' },
      { rise: 'Agents can move quickly.' },
      { rise: 'Research still has to remain true.', stack: true, token: 'microscope' },
    ],
  },
  {
    id: 'dissect',
    crumb: project('dissect'),
    heading: 'Dissect',
    wall: 'blush',
    floor: 'tomato',
    enter: 'iris',
    token: 'ecorche',
    lines: [{ links: [['Code', links.dissect]] }],
    // An anatomical figure, and a magnifier going over it.
    props: [
      { id: 'ecorche', cast: 'ecorche', x: 400, y: 40, h: 560, key: true, portrait: { x: 120, s: 0.7 } },
      { id: 'lens', kind: 'lens', x: 400, y: 469, h: 150, w: 150, portrait: { x: 120, y: 340, s: 0.7 }, start: { o: 0 } },
    ],
    beats: [
      { rise: 'Understand the code. Understand *what changed*.', moves: { lens: { o: 1 } } },
      {
        rise: 'An on-demand comprehension layer for a codebase, and for the changes coding agents make to it.',
        moves: { lens: { dy: -150 } },
      },
      {
        pills: ['built on Paseo', 'agent management', 'architecture maps', 'file explanations', 'block-level change analysis'],
        stack: true,
        moves: { lens: { dx: -30, dy: -290 } },
      },
      {
        list: ['Dissect: explore the current codebase and how its parts fit together.', 'Dissect Diff: understand the changes from the last agent turn.'],
        moves: { lens: { dx: 40, dy: -70 } },
      },
      { type: 'Explanations adapt to what you already understand, with deeper passes when you need them.', stack: true },
    ],
  },
  {
    id: 'parallax',
    crumb: project('parallax'),
    heading: 'Parallax',
    wall: 'mint',
    floor: 'ultramarine',
    enter: 'tilt',
    token: 'sky',
    lines: [{ links: [['Code', links.parallax]] }],
    // A cloud study over a desk, a dog watching both, and five flags.
    props: [
      {
        id: 'clouds',
        frame: { src: cast('clouds'), width: 1400, height: 1239, alt: 'Simon Denis’s Cloud Study (Early Evening), framed above a desk.' },
        anchors: { sky: [0.5, 0.35] },
        x: 300, y: 430, h: 320, key: true, portrait: { x: 40, y: 250, s: 0.6 },
      },
      { id: 'desk', cast: 'desk', x: 300, y: 40, h: 330, key: true, portrait: { x: 40, s: 0.6 } },
      { id: 'hound', cast: 'hound', x: 640, y: 40, h: 180, key: true, portrait: { x: 255, s: 0.6 } },
      { id: 'flags', kind: 'flags', count: 5, x: -520, y: 40, h: 240, w: 420, portrait: { x: -230, s: 0.5 }, start: { grow: 0 } },
    ],
    beats: [
      { rise: 'Planning in the cloud.' },
      { rise: 'Acting at the edge.', stack: true, token: 'desk' },
      { rise: 'Watching both.', stack: true, moves: { hound: { r: 7 } }, token: 'hound' },
      {
        list: [
          'Upper layer: cloud orchestrator, planning, task ledger, progress model.',
          'Lower layer: screenshots, local visual grounding, desktop actions, rollback state.',
        ],
        moves: { hound: { r: -5 } },
      },
      {
        pills: ['cloud planning', 'local visual execution', 'watchdog evaluation', 'checkpointing', 'recovery', 'rollback', 'safety constraints'],
        stack: true,
      },
      {
        list: [
          'Continue: progress matches the plan',
          'Retry: the same primitive, a fresh screen',
          'Replan: the ledger is wrong, not the click',
          'Roll back: return to the last safe state',
          'Stop: the constraint wins',
        ],
        moves: { flags: { grow: 1 } },
      },
    ],
  },
  {
    id: 'bmad',
    crumb: project('bmad-ml'),
    heading: 'BMAD-ML',
    wall: 'butter',
    floor: 'tomato',
    enter: 'pan',
    token: 'seal',
    lines: [{ links: [['Code', links.bmad]] }],
    // Three sheets, and a seal going along them, stamping each in wax.
    props: [
      { id: 'ledger', cast: 'book', x: -560, y: 40, h: 170, portrait: { x: -270, s: 0.6 } },
      {
        id: 'papers', kind: 'papers', count: 3, mark: 'wax', x: 250, y: 60, h: 90, w: 200, key: true,
        portrait: { x: 60, s: 0.45 }, start: { grow: 0 },
      },
      { id: 'seal', cast: 'seal', x: 48, y: 160, h: 150, key: true, portrait: { x: -31, y: 105, s: 0.45 } },
    ],
    beats: [
      { rise: 'Accountability before autonomy.' },
      { rise: 'A structured workflow ecosystem for ML research agents:' },
      { pills: ['explicit roles', 'maintained artifacts', 'review stages', 'predictable output contracts'], stack: true },
      {
        list: [
          'Contracts: worker and reviewer roles, with boundaries.',
          'Artifacts: structured outputs and maintained truth files.',
          'Gates: review before a harness can be picked up again.',
        ],
        moves: { papers: { grow: 1 }, seal: { dx: 488 } },
        token: 'papers',
      },
      {
        list: [
          'BMAD-ML asked how agent work could become more structured.',
          'NOSH asks how the whole research process can become durable, accountable and reproducible.',
        ],
        token: 'seal',
      },
      { type: 'Before the operating environment came the contracts.', stack: true },
    ],
  },
  {
    id: 'git-fixer',
    crumb: project('git-fixer'),
    heading: 'Git-Fixer',
    wall: 'lilac',
    floor: 'sage',
    enter: 'iris',
    token: 'clock',
    lines: [{ links: [['Code', links.gitFixer]] }],
    // Clocks, for backdated histories.
    props: [
      { id: 'watch', cast: 'watch', x: 200, y: 40, h: 150, plinth: [130, 150], portrait: { x: 20, s: 0.7 } },
      { id: 'clock', cast: 'clock', x: 520, y: 40, h: 430, key: true, portrait: { x: 230, s: 0.7 } },
    ],
    beats: [
      { rise: 'Synthetic Git histories, with configurable patterns.' },
      { rise: 'A Python library and CLI that generates local repositories with backdated commit histories.', token: 'watch' },
      { pills: ['configurable date ranges', 'commit frequencies', 'daily commit counts'], stack: true },
      { type: 'Built as a learning project.', stack: true },
    ],
  },
  {
    id: 'git-fixer-patterns',
    crumb: project('git-fixer'),
    wall: 'butter',
    floor: 'ultramarine',
    enter: 'pan',
    token: 'tiles',
    // Delft tiles laid out as an activity graph over a writing desk, refilled for each pattern.
    props: [
      { id: 'desk', cast: 'desk', x: 380, y: 40, h: 260, portrait: { x: 0, s: 0.55 } },
      { id: 'tiles', kind: 'tiles', weeks: 16, x: 380, y: 330, h: 260, key: true, portrait: { x: 0, y: 200, s: 0.5 }, start: { p: -1 } },
    ],
    beats: [
      { rise: 'Uniform,', moves: { tiles: { p: 0 } } },
      { rise: 'work hours,', stack: true, moves: { tiles: { p: 1 } } },
      { rise: 'or evenings and weekends.', stack: true, moves: { tiles: { p: 2 } } },
      { rise: 'Preview the activity graph before a single commit is made.' },
      { rise: 'Optionally, create and push the repository to GitHub.', stack: true },
    ],
  },
  {
    id: 'writing',
    crumb: '## writing',
    heading: 'Writing',
    wall: 'cream',
    floor: 'mustard',
    enter: 'pullback',
    focus: 'notebook',
    token: 'notebook',
    // A writing desk with a page and an inkstand on it, and a chair; the camera pulls back from the page.
    props: [
      { id: 'chair', cast: 'chair', x: -40, y: 40, h: 300, portrait: { x: -190, s: 0.6 } },
      { id: 'desk', cast: 'desk', x: 330, y: 40, h: 420, key: true, portrait: { x: 60, s: 0.6 } },
      { id: 'notebook', kind: 'papers', count: 1, x: 290, y: 360, h: 72, w: 150, portrait: { x: 36, y: 232, s: 0.6 } },
      { id: 'inkstand', cast: 'inkstand', x: 450, y: 362, h: 60, portrait: { x: 132, y: 233, s: 0.6 } },
    ],
    // Every post, newest first, each linking to it.
    beats: [
      writings.length
        ? { list: writings.map((post) => [`${post.title}, *${post.dateLabel}*`, post.url]), token: 'inkstand' }
        : { rise: 'None as of now :P' },
    ],
  },
  {
    id: 'contact',
    crumb: '## contact',
    heading: 'Contact',
    dark: true,
    wall: 'night',
    floor: 'soot',
    enter: 'iris',
    token: 'hand',
    // A marble hand on a plinth, in the dark until a spotlight comes up on it.
    props: [
      { id: 'spot', kind: 'spot', x: 330, y: 0, h: 900, w: 380, portrait: { x: 60, s: 0.6 }, start: { o: 0 } },
      { id: 'hand', cast: 'hand', x: 330, y: 40, h: 120, plinth: [190, 170], key: true, portrait: { x: 60, s: 0.6 }, start: { l: 0 } },
    ],
    beats: [
      { rise: 'Say hello.', moves: { spot: { o: 1 }, hand: { l: 1 } } },
      { links: [['Email', contact.mailto], ['GitHub', contact.github], ['LinkedIn', contact.linkedin]], stack: true },
      { type: '— dev', stack: true },
    ],
  },
  {
    id: 'curtain-call',
    crumb: '## curtain call',
    wall: 'blush',
    floor: 'ultramarine',
    enter: 'rise',
    token: 'curtain',
    // The whole cast in a row on the hero's set, behind a curtain that parts. The name then comes up
    // just where the hero's stands, so the loop's iris (film.js) opens round the same full stop.
    props: [
      { id: 'vulcan', cast: 'vulcan', x: -670, y: 40, h: 380, portrait: lineup(-670) },
      { id: 'hound', cast: 'hound', x: -560, y: 40, h: 150, portrait: lineup(-560) },
      { id: 'chooser', cast: 'chooser', x: -440, y: 40, h: 390, key: true, portrait: lineup(-440) },
      { id: 'expert-a', cast: 'expert-a', x: -300, y: 40, h: 180, plinth: [120, 110], portrait: lineup(-300) },
      { id: 'worker', cast: 'worker', x: -160, y: 40, h: 180, portrait: lineup(-160) },
      { id: 'model', cast: 'model', x: 0, y: 40, h: 210, plinth: [140, 130], key: true, portrait: lineup(0) },
      { id: 'justice', cast: 'justice', x: 150, y: 40, h: 320, portrait: lineup(150) },
      { id: 'expert-d', cast: 'expert-d', x: 300, y: 40, h: 180, plinth: [120, 110], portrait: lineup(300) },
      { id: 'reviewer', cast: 'reviewer', x: 455, y: 60, h: 240, portrait: { ...lineup(455), y: 49 } },
      { id: 'ledgers', cast: 'book', x: 455, y: 40, h: 110, portrait: lineup(455) },
      { id: 'ecorche', cast: 'ecorche', x: 625, y: 40, h: 380, key: true, portrait: lineup(625) },
      { id: 'curtain', kind: 'curtain', x: 0, y: 0, h: 560, portrait: { x: 0, s: 0.5 }, start: { grow: 0 } },
    ],
    beats: [
      { moves: { curtain: { grow: 1 } }, token: 'model' },
      { title: 'Dev Vyas', token: 'stop' },
    ],
  },
]
