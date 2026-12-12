import { links } from './links'
import { contact } from './siteData'

// The page, section by section: what each one says. In a line,
//   [word]  sets a picture between the words. `pictures` says which chip stands for which word: one
//           picture always means one word, and the index shows them as a legend. The words stay, so
//           the pictures are decorative.
// The chapters run newest first (evals … architectures): scrolling down goes into the past.
// A section has a title (the hero has none; it opens on a band, 'court', its night
// court drawn live by src/lib/court.js), and holds any of: big rebus `lines`, featured `rows` (a rebus
// line and one line of what the project is) and one-line `index` entries (a name, what it is, links).

const BASE = import.meta.env.BASE_URL

// Cut-outs (Wikimedia Commons, CC0 or public domain; Justice from The Met; the Transformer drawn for this
// site; the Blue Jay, Hopkins' mascot, from its athletics logo), developed by scripts/cast/.
export const cast = (id) => `${BASE}assets/cast/${id}.webp`

// Each chip's width at the 384 px height cut.py writes, so a line keeps its shape while they load.
export const CHIP_WIDTHS = {
  gpu: 520,
  transformer: 280,
  rope: 388,
  justice: 212,
  spanners: 500,
  paperback: 810,
  mortarboard: 322,
  'blue-jay': 379,
  moka: 256,
  'piggy-bank': 384,
  knight: 173,
  cookie: 386,
  blocks: 452,
  wheel: 324,
  iphone: 225,
  typewriter: 442,
  airmail: 534,
}

export const pictures = {
  gpu: { chip: 'gpu', word: 'compute' },
  transformer: { chip: 'transformer', word: 'agents' },
  rope: { chip: 'rope', word: 'harness' },
  justice: { chip: 'justice', word: 'evals' },
  experts: { chip: 'spanners', word: 'experts' },
  pages: { chip: 'paperback', word: 'pages, papers' },
  mortarboard: { chip: 'mortarboard', word: 'master’s' },
  jay: { chip: 'blue-jay', word: 'Johns Hopkins' },
  moka: { chip: 'moka', word: 'brewing' },
  piggy: { chip: 'piggy-bank', word: 'cache' },
  knight: { chip: 'knight', word: 'games' },
  cookie: { chip: 'cookie', word: 'reward' },
  blocks: { chip: 'blocks', word: 'childhood' },
  wheel: { chip: 'wheel', word: 'tire' },
  iphone: { chip: 'iphone', word: 'camera' },
  typewriter: { chip: 'typewriter', word: 'writing' },
  airmail: { chip: 'airmail', word: 'hello' },
}

export const sections = [
  {
    id: 'top',
    hero: true,
    band: 'court',
    headline: 'Agents [transformer] that act. Evals [justice] that check them.',
    note: 'Johns Hopkins',
    links: [['GitHub', contact.github], ['LinkedIn', contact.linkedin], ['Email', contact.mailto]],
  },
  {
    id: 'about',
    title: 'Who I am',
    lines: [
      'A master’s [mortarboard] at Johns Hopkins [jay].',
      'Two papers out. Four more brewing [moka].',
      'Tokens [piggy] cached: as many as possible.',
    ],
  },
  {
    id: 'evals',
    title: 'Evals',
    headline: 'Now: evals [justice]. How do you know it works?',
    rows: [
      {
        name: 'On-Policy DRE',
        when: 'Nov 2026 →',
        status: 'in progress',
        line: 'Learned the skill, or the test?',
        what: 'A framework that converts a verifiable natural-language benchmark into its hardest possible variant, keeping the skill it measures the same.',
      },
      {
        name: 'FairyBench',
        when: 'Oct 2026 →',
        status: 'in progress, target IJCAI 2027',
        line: 'Games [knight] no model has seen, rated in Elo.',
        what: 'A hybrid benchmark and RL environment of generated chess variants, from standard chess to random games from a grammar, with an Elo ladder for the model to climb.',
      },
    ],
  },
  {
    id: 'agents',
    title: 'Agents',
    headline: 'Before that: the harness [rope] around a model.',
    rows: [
      {
        name: 'NOSH',
        when: 'Jul 2026 →',
        status: 'built, actively developed',
        line: 'Models decide. Code judges.',
        what: 'A harness for autonomous ML research: agents run the experiments, code decides what counts.',
        links: [['Code', links.nosh], ['Site', links.noshSite]],
      },
      {
        name: 'Causal Harnessing',
        when: 'Jul 2026 →',
        status: 'in progress',
        line: 'When does stepping in actually help?',
        what: 'Finding a way to let the model’s preferences, rather than the engineer’s, dictate harness-level decisions.',
        links: [['Code', links.causalOrch]],
      },
      {
        name: 'Dissect',
        when: 'Sep 2026',
        status: 'built',
        line: 'The agent wrote it. Do you understand it?',
        what: 'An ADE-based comprehension layer for a codebase and the changes agents make to it, with a dynamic knowledge-tracking system.',
        links: [['Code', links.dissect], ['Site', links.dissectSite]],
      },
    ],
    index: [
      {
        name: 'Resource Ledger',
        what: 'a CLI tool for agents that reserves GPU, RAM and CPU, so concurrent runs never collide',
        links: [['code', links.resourceLedger]],
      },
      {
        name: 'ml-harness',
        what: 'the Pi package that grew into NOSH',
        links: [['code', links.mlHarness]],
      },
      {
        name: 'bmad-ml',
        what: 'a multi-agent dev environment on npm',
        links: [['code', links.bmad]],
      },
      {
        name: 'Parallax',
        what: 'an edge-cloud desktop agent with a local VLM on the screen',
        links: [['code', links.parallax]],
      },
      {
        name: 'Claims Copilot',
        what: 'a Chrome side panel that answers policy questions on a claim form',
        links: [['code', links.claimsCopilot]],
      },
    ],
  },
  {
    id: 'rl',
    title: 'Reinforcement learning',
    headline: 'Earlier: behaviour shaped by reward [cookie].',
    rows: [
      {
        name: 'RL Is All We Need',
        when: 'Jul 2026 →',
        status: 'in progress',
        line: 'No corpus. A childhood [blocks] of dialogue and reward.',
        what: 'Raising a language model from random weights with caregiver dialogue and RL, instead of a corpus.',
        links: [['Code', links.rlAll]],
      },
      {
        name: 'PPO policy churn',
        when: 'Jul–Oct 2026',
        status: 'accepted, ProData',
        line: 'Same states, every update: do the decisions flip?',
        what: 'A paper showing KL overstates how stable PPO’s decisions are, so lean on it less, with an exact formula for the KL distance to the nearest decision boundary.',
        links: [['Code', links.ppo]],
      },
    ],
    index: [
      {
        name: 'ChessNexus',
        what: 'a self-play chess engine with a DQN agent, where FairyBench began',
        links: [['code', links.chessNexus]],
      },
      {
        name: 'QuantumVIX',
        what: 'a PPO trading agent for S&P 500 futures and options volatility',
        links: [['code', links.quantumVix]],
      },
      {
        name: 'LSTM Stock Predictor',
        what: 'an LSTM trained on Apple OHLC data',
        links: [['code', links.lstmStock]],
      },
    ],
  },
  {
    id: 'architectures',
    title: 'Architectures',
    headline: 'First: how a model computes [gpu].',
    rows: [
      {
        name: 'MoB',
        when: 'Nov 2025 – Jul 2026',
        status: 'built',
        line: 'The router forgot. So experts bid.',
        what: 'A mixture of experts for continual learning, where experts bid in an auction instead of a learned router.',
        links: [['Paper', links.mobPaper], ['Code', links.mobCode]],
      },
      {
        name: 'MoRE',
        when: 'Aug–Nov 2025',
        status: 'exploration',
        line: 'Experts [experts] that loop, per token.',
        what: 'A mixture of experts whose experts are looped, weight-tied blocks, so depth can vary per token.',
        links: [['Code', links.more], ['Demo', links.moreDemo]],
      },
      {
        name: 'MoE survey',
        when: '2025',
        status: 'published, AIM 2026',
        line: 'Fifty pages [pages] on mixture of experts.',
        what: 'A survey of mixture-of-experts architectures, from early ensembles to sparse LLMs.',
      },
    ],
    index: [
      {
        name: 'lm-study',
        what: 'readable PyTorch versions of GPT-2, OLMo 2, DeepSeek-V3 and Qwen3-Next',
        links: [['code', links.lmStudy]],
      },
      {
        name: 'LatentLLM',
        what: 'Qwen 2.5 3B with latent reasoning and recurrent depth',
        note: 'private',
      },
      {
        name: 'Neuroplastic CoT & LLM',
        what: 'continual learning for an LLM with LoRA and EWC, then online',
        links: [['CoT', links.neuroplasticCot], ['LLM', links.neuroplasticLlm]],
      },
      {
        name: 'NeuroStack-LM',
        what: 'a cognitive architecture on a frozen LM',
        links: [['code', links.neurostack]],
      },
      {
        name: 'CSED',
        what: 'training-free experience distillation from a large model to smaller ones',
        note: 'no repo',
      },
    ],
  },
  {
    id: 'work',
    title: 'Work',
    headline: 'Meanwhile, on the job.',
    rows: [
      {
        name: 'Safe Guard Products',
        when: 'May–Aug 2026',
        status: 'AI Engineer, Atlanta',
        line: 'A VLM for tire [wheel] damage: 89.2% to 96.7%.',
        what: 'A tire-damage VLM pipeline, agentic tools for claims staff, and an internal tool that combs logged agent runs and workflows for routines the whole team can use.',
        links: [['Claims Copilot', links.claimsCopilot]],
      },
      {
        name: 'MEDxAI',
        when: 'Aug 2024 – Jan 2025',
        status: 'ML Engineer, remote',
        line: 'Models into production.',
        what: 'Predictive-analytics and recommendation models, built and put into production.',
      },
    ],
    index: [
      {
        name: 'GSU Hacks',
        what: 'treasurer and judge for a 100+ participant hackathon',
      },
      {
        name: 'GSU Panther Dev Club',
        what: 'game developer on Shotgun Jerboa, a Unity platformer/FPS',
        links: [['play', links.shotgunJerboa]],
      },
    ],
  },
  {
    id: 'elsewhere',
    title: 'Elsewhere',
    rows: [
      {
        name: 'Clicky',
        when: 'Dec 2026',
        status: 'built',
        line: 'A camera [iphone] where the look is a recipe.',
        what: 'An open-source iPhone RAW camera app where you can hijack Apple’s post-processing and swap it with yours.',
        links: [['Code', links.clicky]],
      },
    ],
    index: [
      {
        name: 'The Distance Remaining',
        what: 'a data story on Johns Hopkins’ sustainability commitments',
        links: [['site', links.susVizSite], ['code', links.susViz]],
      },
      {
        name: 'Starship Survivors',
        what: 'a top-down survival game in Godot 4',
        links: [['play', links.starshipPlay], ['code', links.starship]],
      },
      {
        name: 'Git-Fixer',
        what: 'a CLI that generates synthetic, backdated Git histories',
        links: [['code', links.gitFixer]],
      },
      {
        name: 'BillSplitter',
        what: 'a web app for splitting shared expenses',
        links: [['code', links.billSplitter]],
      },
      {
        name: 'Valorant Esports Manager Bot',
        what: 'a RAG assistant on Llama 3.2 for esports data',
        note: 'no repo',
      },
      {
        name: 'LLM-Defense-Toolkit',
        what: 'notebooks on defending LLMs',
        links: [['code', links.llmDefense]],
      },
      {
        name: 'AI Plagiarism Detector',
        what: 'paraphrase detection with an SVM',
        note: 'no repo',
      },
    ],
  },
  {
    id: 'writing',
    title: 'Writing [typewriter]',
    // Posts live on Substack now (sirnosh.substack.com).
    rows: [
      {
        name: 'Don’t Touch Page One',
        when: 'Oct 2026',
        status: 'published, Substack',
        line: 'An agent re-sends everything. The cache makes it cheap.',
        what: 'How AI coding agents stay cheap by never editing what they’ve already sent: prompt caching in opencode, pi, Codex CLI and DeepSeek Harness, read from their source code.',
        links: [['Read', 'https://sirnosh.substack.com/p/dont-touch-page-one']],
      },
    ],
  },
  {
    id: 'contact',
    title: 'Contact',
    headline: 'Say hello [airmail].',
    links: [['Email', contact.mailto], ['GitHub', contact.github], ['LinkedIn', contact.linkedin]],
  },
]
