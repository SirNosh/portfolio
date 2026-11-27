import { writings } from 'virtual:writings'
import { links } from './links'

// The site's content, one export per chapter. Text is as written; `note`, `image` and `folders`
// are the catalogue labels, aged diagrams and desktop props the reel adds around it.

// Diagrams drawn in scripts/diagrams/ and printed old by its age.py.
const diagram = (name, width, height, alt) => ({ src: `${import.meta.env.BASE_URL}assets/diagrams/${name}.jpg`, width, height, alt })

export const route = diagram('route', 1600, 1000, 'Engraved route map of nine stations, from recurrent computation to causal orchestration.')

// One page per post in writing/; each links to the post's own page.
export const writingPages = writings.length
  ? writings.map((post) => ({
      status: post.dateLabel,
      title: post.title,
      paragraphs: [post.summary],
      links: [{ label: 'Read the post →', href: post.url }],
    }))
  : [{ title: 'None as of now :P' }]

export const experience = [
  {
    title: 'Safe Guard Products International',
    paragraphs: [
      'Vision-language work on claim images: preprocessing, targeted visual regions, and YOLO-assisted localization. I also worked on an internal agentic claims assistant that surfaced the policy that applied while a form was being filled. That assistant is internal.',
    ],
  },
  {
    title: 'MEDxAI',
    paragraphs: [
      'End-to-end machine learning for prediction and recommendation, then the part that decides whether any of it matters: production integration, reliability, and efficiency.',
    ],
  },
]

export const blackBox = {
  title: 'Clearing the black box between model calls',
  paragraphs: [
    'Agent systems are often evaluated by their final answer while the orchestration decisions that produced it remain opaque.',
  ],
  roles: [
    ['Worker', 'A spawned line of work'],
    ['Verifier', 'Checks the candidate before it counts'],
    ['Reviewer', 'Challenges the claim, not the vibe'],
    ['Executor', 'The action that actually lands'],
  ],
  decisions: [
    ['Delegation', 'Orchestrator. Task needs another context. Worker spawned.'],
    ['Verification', 'Verifier. Conflicting evidence. Plan revised.'],
    ['Synthesis', 'Orchestrator. Branches finished. One maintained claim.'],
    ['Rerouting', 'Orchestrator. Wrong specialist. Handoff changed.'],
    ['Recovery', 'Watchdog. Drift after an action. Retry from checkpoint.'],
    ['Stopping', 'Orchestrator. Enough evidence, or too much cost. Rollout ends.'],
  ],
  aside: 'Adding another agent is easy. Knowing when it helps is the research problem.',
}

export const manuscript = {
  title: 'Which orchestration decisions actually help?',
  status: 'Paper in production',
  workingTitle: 'Causal Effects of Dynamic Orchestration Decisions in Multi-Agent LLM Systems',
  paragraphs: [
    'A controlled study of delegation, verification, and stopping in dynamic multi-agent systems. Instead of treating trace correlations as causal explanations, the experiment intervenes after the orchestrator proposes an action and before that action is executed.',
    'Which dynamic orchestration decisions causally improve task success, efficiency, and reliability in multi-agent LLM systems?',
  ],
  tiles: [
    ['Executed', 'The action the treatment allowed.'],
    ['Suppressed', 'The counterfactual that stays unmeasured.'],
  ],
  quiet: 'Repository and manuscript will be linked when the work is ready for public release.',
}

// The route from the first question to the current one, oldest first.
export const lineage = [
  {
    title: 'Recurrent computation',
    image: diagram('recurrent', 1000, 1000, 'Engraved diagram: one transformer block, attention and feed-forward, applied to a token again and again.'),
    paragraphs: [
      'I began by studying whether models could perform more computation per token through recurrent transformer blocks.',
    ],
    links: [
      { href: links.more, label: 'MoRE code' },
      { href: links.moreDemo, label: 'Demo' },
    ],
  },
  {
    title: 'Mixture of recurrent experts',
    image: diagram('more', 1500, 1000, 'Engraved diagram: a router inside a recurrent block sends a token to some of four experts, and the block loops.'),
    paragraphs: [
      'That led me to introduce a Mixture of Experts framework inside recurrent transformer architectures, allowing specialized components to perform iterative computation.',
    ],
  },
  {
    title: 'Continual learning and distribution shift',
    image: diagram('continual', 1673, 1144, 'Photocopied diagram: three tasks in sequence; the experts are locked, and the router fades task by task.'),
    paragraphs: [
      'Under distribution shift, protecting the experts was not enough. The component deciding which expert to use could forget too.',
    ],
  },
  {
    title: 'Mixture of Bidders',
    note: '88.77% vs 19.54% — Split-MNIST — 2025/12',
    image: diagram('mob', 1234, 1508, 'Photocopied diagram: the learned router struck out, experts bidding in a stateless auction, and bars for 88.77%, 27.96% and 19.54% on Split-MNIST.'),
    paragraphs: [
      'MoB replaced the learned router with a stateless auction in which experts bid according to competence and forgetting cost. On Split-MNIST the paper reports 88.77% average accuracy, against 19.54% for a gated MoE and 27.96% for monolithic EWC.',
    ],
    links: [
      { href: links.mobPaper, label: 'Paper' },
      { href: links.mobCode, label: 'Code' },
    ],
  },
  {
    title: 'Entropy-based dynamic expert allocation',
    note: 'No result claimed here',
    paragraphs: [
      'I also tested whether model uncertainty could determine how many experts a token should receive. A plausible proxy is still only a proxy. No result is claimed here.',
    ],
  },
  {
    title: 'PPO stability',
    image: diagram('ppo', 1500, 1000, 'Engraved diagram: the same five probe states put to the policy after each update; one action flips while episodic return stays flat.'),
    paragraphs: [
      'In parallel, I studied whether persistent probe states could expose behavioral policy drift that episodic return misses. Fixed probes, action flips, margin-aware risk, and the limits of raw KL. The probes are measurement instruments, not guarantees. The repository holds the experiments and the paper artifact.',
    ],
    links: [{ href: links.ppo, label: 'Code' }],
  },
  {
    title: 'Agent harnesses',
    image: diagram('harness', 1341, 1014, 'Photocopied diagram: a model in the middle of coding agents, subagent extensions, orchestration harnesses, workers, reviewers, maintained artifacts and long-running workflows.'),
    folders: ['BMAD-ML', 'NOSH', 'Workers', 'Reviewers'],
    paragraphs: [
      'Repeated use of different models, coding agents, subagent extensions, and orchestration harnesses shifted my attention from individual model behavior to the systems around them. Workers, reviewers, maintained artifacts, BMAD-ML, NOSH, and workflows that are allowed to run for a long time.',
    ],
  },
  {
    title: 'Agent systems',
    image: diagram('systems', 1000, 1000, 'Engraved diagram: model calls on a ring, with a failure marked in each gap between them.'),
    paragraphs: [
      'The recurring failures were increasingly located between model calls: unclear delegation, missing accountability, redundant work, weak verification, lost state, and poor stopping decisions.',
    ],
  },
  {
    title: 'Causal orchestration',
    image: diagram('causal', 1500, 1000, 'Engraved diagram: a state, the orchestrator’s proposed action, an intervention before execution, and the executed and suppressed branches.'),
    paragraphs: [
      'The next question is not whether orchestration correlates with success. It is which orchestration decisions causally help, under which states, and at what cost.',
    ],
  },
]

export const projects = [
  {
    title: 'NOSH',
    href: links.noshSite,
    status: 'Active development',
    workingTitle: 'Networked Orchestrated Science Harness',
    paragraphs: [
      'A local-first research operating environment for accountable, reproducible agent-run ML research.',
    ],
    steps: [
      'Research direction',
      'Mission definition',
      'Agent delegation',
      'Experiment execution',
      'Evidence capture',
      'Review and challenge',
      'Claim maintenance',
      'Paper production',
    ],
    more: [
      'Outputs are supposed to become maintained, evidence-linked research state. Not another transcript that disappears when the chat does.',
    ],
    quiet: 'Not release-ready. Validation, security, accessibility, device, relay, and soak-test gates are still open.',
    links: [{ href: links.noshSite, label: 'Website' }, { href: links.nosh, label: 'Code' }],
    aside: 'Agents can move quickly. Research still has to remain true.',
  },
  {
    title: 'Dissect',
    href: links.dissect,
    workingTitle: 'Understand the code. Understand what changed.',
    paragraphs: [
      'An on-demand comprehension layer for a codebase and the changes coding agents make to it. Built on Paseo, Dissect combines agent management with architecture maps, file explanations, and block-level change analysis.',
    ],
    layers: [
      ['Dissect', 'Explore the current codebase and how its parts fit together.'],
      ['Dissect Diff', 'Understand the changes from the last agent turn.'],
    ],
    more: [
      'Explanations adapt to the concepts and files you already understand, with deeper passes available when you need them.',
    ],
    links: [{ href: links.dissect, label: 'Code' }],
  },
  {
    title: 'Parallax',
    href: links.parallax,
    workingTitle: 'Planning in the cloud. Acting at the edge. Watching both.',
    paragraphs: [
      'A long-horizon desktop automation architecture combining cloud planning, local visual execution, watchdog evaluation, checkpointing, recovery, rollback, and safety constraints.',
    ],
    layers: [
      ['Upper layer', 'Cloud orchestrator, planning, task ledger, progress model.'],
      ['Lower layer', 'Screenshots, local visual grounding, desktop actions, rollback state.'],
    ],
    tiles: [
      ['Continue', 'Progress matches the plan'],
      ['Retry', 'The same primitive, a fresh screen'],
      ['Replan', 'The ledger is wrong, not the click'],
      ['Roll back', 'Return to the last safe state'],
      ['Stop', 'The constraint wins'],
    ],
    links: [{ href: links.parallax, label: 'Code' }],
  },
  {
    title: 'BMAD-ML',
    href: links.bmad,
    workingTitle: 'Accountability before autonomy.',
    paragraphs: [
      'A structured workflow ecosystem that gives ML research agents explicit roles, maintained artifacts, review stages, and predictable output contracts.',
    ],
    decisions: [
      ['Contracts', 'Worker and reviewer roles, with boundaries.'],
      ['Artifacts', 'Structured outputs and maintained truth files.'],
      ['Gates', 'Review before a harness can be picked up again.'],
    ],
    more: [
      'BMAD-ML asked how agent work could become more structured. NOSH asks how the entire research process can become durable, accountable, and reproducible.',
    ],
    links: [{ href: links.bmad, label: 'Code' }],
    aside: 'Before the operating environment came the contracts.',
  },
  {
    title: 'Git-Fixer',
    href: links.gitFixer,
    workingTitle: 'Synthetic Git histories, with configurable patterns.',
    paragraphs: [
      'A Python library and CLI for generating local Git repositories with synthetic, backdated commit histories. Built as a learning project, with configurable date ranges, commit frequencies, and daily commit counts.',
    ],
    layers: [
      ['Patterns', 'Uniform, work-hours, or evening and weekend distributions.'],
      ['Preview', 'Inspect the planned activity graph before generating commits.'],
      ['Integration', 'Optionally create and push the generated repository to GitHub.'],
    ],
    links: [{ href: links.gitFixer, label: 'Code' }],
  },
]
