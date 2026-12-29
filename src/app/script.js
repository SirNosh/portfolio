import { links } from './links'
import { contact } from './siteData'

// The site's words: the home page, then the sections, each a page of its own.
// A section's `id` is its address (/portfolio/evals/) and its painting (src/lib/scenes.js). They run newest
// first.
// A section holds any of: featured `rows` (a line and one line of what the project is) and one-line
// `index` entries (a name, what it is, links). A line never breaks at \u00a0.

export const home = {
  headline: 'Agents, Evals and Mech\u00a0Interp',
  note: 'Johns Hopkins',
  links: [['GitHub', contact.github], ['LinkedIn', contact.linkedin], ['Email', contact.mailto]],
  about: {
    title: 'Who I am',
    lines: [
      'A master’s at Johns Hopkins.',
      'Two papers out. Four more brewing.',
      'Tokens cached: as\u00a0many as possible.',
    ],
  },
}

export const sections = [
  {
    id: 'interp',
    title: 'Mechanistic interpretability',
    headline: 'Which part of the model did it?',
    rows: [
      {
        name: 'Finding Circuits',
        when: 'Dec 2026 →',
        status: 'in progress',
        line: 'Find the circuit. Skip the brute force.',
        what: 'Separating systems test Gemma-2-2B-it in random groups of heads and MLPs, not one by one, to find the circuit behind its answer in far fewer runs. Tried on sycophancy: suggest a wrong answer, and Gemma drops its right one 44% of the time. Brute force takes 70,200 runs to find the 52 of 234 heads and MLPs that shift the answer; a separating system finds 43 of them in 29,714 runs, 42% as many. Restoring the 15 strongest undoes 97% of the suggestion’s effect; a\u00a0random\u00a015, only\u00a016%.',
      },
    ],
  },
  {
    id: 'evals',
    title: 'Evals',
    headline: 'How do you know it works?',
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
        line: 'Games no model has\u00a0seen, rated in Elo.',
        what: 'A hybrid benchmark and RL environment of generated chess variants, from standard chess to random games from a grammar, with an Elo ladder for the model to climb.',
      },
    ],
  },
  {
    id: 'agents',
    title: 'Agents',
    headline: 'The harness around a model.',
    rows: [
      {
        name: 'NOSH',
        when: 'Jul 2026 →',
        status: 'built, actively developed',
        line: 'Models decide. Code judges.',
        what: 'A harness for autonomous ML research: agents run the experiments, code decides what counts. It can work towards one research problem for 40 hours without drift.',
        links: [['Code', links.nosh], ['Site', links.noshSite]],
      },
      {
        name: 'Dissect',
        when: 'Sep 2026',
        status: 'built',
        line: 'The agent wrote it. Do you understand it?',
        what: 'An ADE-based comprehension layer for a codebase and the changes agents make to it, with a dynamic knowledge-tracking system.',
        links: [['Site', links.dissectSite]],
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
        name: 'Resource Ledger',
        when: 'Oct 2026',
        status: 'built',
        line: 'Many agents,\u00a0one\u00a0GPU. Take\u00a0a\u00a0ticket.',
        what: 'A CLI tool where coding agents reserve GPU, RAM and CPU before heavy work and wait their turn, so concurrent runs never collide.',
        links: [['Code', links.resourceLedger]],
      },
      {
        name: 'Parallax',
        when: 'Mar–May 2026',
        status: 'built',
        line: 'The cloud plans. A\u00a0local model clicks.',
        what: 'An edge-cloud desktop agent: a cloud model plans and checks for drift, while a local 4B vision model finds where to click.',
        links: [['Code', links.parallax]],
      },
      {
        name: 'Ignis',
        when: 'Apr 2026',
        status: 'built',
        line: 'An old simulator learns plain\u00a0English.',
        what: 'An agent that converts FireMapSim, a legacy wildfire simulator with a hard-to-use interface, into a tool non-technical people can use in natural language. Its custom harness and tools inject each burn plan into\u00a0the\u00a0page’s\u00a0DOM.',
        links: [['Code', links.ignis]],
      },
    ],
    index: [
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
        name: 'Claims Copilot',
        what: 'a Chrome side panel that answers policy questions on a claim form',
        links: [['code', links.claimsCopilot]],
      },
    ],
  },
  {
    id: 'rl',
    title: 'Reinforcement learning',
    headline: 'Behaviour shaped by reward.',
    rows: [
      {
        name: 'RL Is All We Need',
        when: 'Jul 2026 →',
        status: 'in progress',
        line: 'No corpus. A childhood of dialogue and reward.',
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
    headline: 'How a model computes.',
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
        line: 'Experts that loop, per token.',
        what: 'A mixture of experts whose experts are looped, weight-tied blocks, so depth can vary per token.',
        links: [['Code', links.more], ['Demo', links.moreDemo]],
      },
      {
        name: 'MoE survey',
        when: '2025',
        status: 'published, AIM 2026',
        line: 'Fifty pages on mixture of experts.',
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
    headline: 'On the job.',
    rows: [
      {
        name: 'Safe Guard Products',
        when: 'May–Aug 2026',
        status: 'AI Engineer, Atlanta',
        line: 'A VLM for tire damage: 89.2% to 96.7% accuracy.',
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
        line: 'A camera where the look is a recipe.',
        what: 'An open-source iPhone RAW camera app where you can hijack Apple’s post-processing and swap it with yours.',
        links: [['Code', links.clicky]],
      },
      {
        name: 'Starship Survivors',
        when: 'Dec 2025',
        status: 'built, with a team',
        line: 'How long can one ship last?',
        what: 'A top-down survival game for the browser, made in Godot 4: waves of enemies, an arsenal that upgrades as you go, and a backend for global high scores.',
        links: [['Play', links.starshipPlay], ['Code', links.starship]],
      },
      {
        name: 'splitthebill',
        when: 'Mar 2025',
        status: 'built',
        line: 'Who pays for the oat milk?',
        what: 'A minimal Splitwise clone that splits bills by who used what, tax included, and adds up who owes whom across\u00a0all\u00a0of\u00a0them.',
        links: [['Site', links.splitthebill]],
      },
    ],
    index: [
      {
        name: 'The Distance Remaining',
        what: 'a data story on Johns Hopkins’ sustainability commitments',
        links: [['site', links.susVizSite], ['code', links.susViz]],
      },
      {
        name: 'Git-Fixer',
        what: 'a CLI that generates synthetic, backdated Git histories',
        links: [['code', links.gitFixer]],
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
    title: 'Writing',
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
    headline: 'Say hello.',
    links: [['Email', contact.mailto], ['GitHub', contact.github], ['LinkedIn', contact.linkedin]],
  },
]
