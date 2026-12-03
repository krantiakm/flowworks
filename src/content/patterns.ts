import type { PatternPrompt } from '../types/flowworks';

export const PATTERN_PROMPTS: PatternPrompt[] = [
  // Starting & Finishing (5)
  {
    id: 'start-not-finish',
    title: 'Enjoy starting, struggle to finish',
    category: 'Starting & Finishing',
    summary: 'Fresh projects bring a rush of energy and clarity, while the final 20% feels heavy, tedious, or easy to abandon for a newer idea.',
    whereItHelps: 'Great for exploring options, prototyping quickly, and breaking inertia when others hesitate.',
    whereItCreatesFriction: 'Leaves a trail of half-built projects and erodes trust in your own follow-through.',
    examplePrompt: 'Think of a project that felt electric in week one and quietly stalled near the end.',
    adaptations: {
      use: {
        label: 'Use the pattern constructively',
        suggestion: 'Scope this as a much smaller project (2–4 weeks) so the finish line arrives while your energy is still high.',
      },
      surroundings: {
        label: 'Change the surroundings or support',
        suggestion: 'Pair with a finishing partner or put a visible limit on new starts until this one crosses the line.',
      },
      practise: {
        label: 'Experiment with a different response',
        suggestion: 'Define "done enough" before you begin and schedule one dedicated finishing session for the last 20%.',
      },
      renegotiate: {
        label: 'Renegotiate the goal, method or timing',
        suggestion: 'Check whether this actually wants to be an exploratory experiment rather than a polished finished piece.',
      },
      defer_release: {
        label: 'Defer or release the goal',
        suggestion: 'Honour this as a possibility for a later season—or release it cleanly without guilt if it no longer fits.'
      },
    },
  },
  {
    id: 'high-activation-energy',
    title: 'Hard to begin, easy once moving',
    category: 'Starting & Finishing',
    summary: 'The first five minutes feel disproportionately steep, yet once you cross the threshold you settle in comfortably.',
    whereItHelps: 'Once underway, you sustain deep focus and rarely need external pushing to continue.',
    whereItCreatesFriction: 'Sessions get postponed indefinitely because the opening step feels vaguely intimidating.',
    examplePrompt: 'When have you avoided something for days, only to wonder afterwards why it felt so hard to start?',
    adaptations: {
      use: {
        label: 'Use the pattern constructively',
        suggestion: 'Protect fewer, slightly longer sessions so you only pay the startup cost once or twice a week.',
      },
      surroundings: {
        label: 'Change the surroundings or support',
        suggestion: 'Leave tools, instrument, or document open in plain sight the night before so step one takes under 30 seconds.',
      },
      practise: {
        label: 'Experiment with a different response',
        suggestion: 'Commit only to a 10-minute "opening ritual" with full permission to stop after ten minutes.',
      },
      renegotiate: {
        label: 'Renegotiate the goal, method or timing',
        suggestion: 'Ask whether the friction is truly startup inertia or a quiet signal that the goal is someone else’s expectation.',
      },
      defer_release: {
        label: 'Defer or release the goal',
        suggestion: 'Honour this as a possibility for a later season—or release it cleanly without guilt if it no longer fits.'
      },
    },
  },
  {
    id: 'all-or-nothing-reset',
    title: 'One missed week derails the whole run',
    category: 'Starting & Finishing',
    summary: 'When a streak breaks or a week goes sideways, it feels easier to drop the whole goal than to resume imperfectly.',
    whereItHelps: 'Creates strong commitment when conditions are smooth and predictable.',
    whereItCreatesFriction: 'Normal life disruptions (travel, illness, crunch weeks) turn small pauses into total abandonment.',
    examplePrompt: 'Recall a habit or goal that survived for weeks until a single disrupted fortnight ended it.',
    adaptations: {
      use: {
        label: 'Use the pattern constructively',
        suggestion: 'Work in short, self-contained 4-week chapters with deliberate reset points instead of unbroken year-long streaks.',
      },
      surroundings: {
        label: 'Change the surroundings or support',
        suggestion: 'Track cumulative sessions (e.g., 12 sessions this quarter) instead of consecutive days.',
      },
      practise: {
        label: 'Experiment with a different response',
        suggestion: 'Pre-write a tiny "re-entry move" (15 minutes) designed specifically for the day after a missed week.',
      },
      renegotiate: {
        label: 'Renegotiate the goal, method or timing',
        suggestion: 'Lower the baseline frequency so an ordinary, imperfect week still counts as staying in motion.',
      },
      defer_release: {
        label: 'Defer or release the goal',
        suggestion: 'Honour this as a possibility for a later season—or release it cleanly without guilt if it no longer fits.'
      },
    },
  },
  {
    id: 'deadline-clarity',
    title: 'Real deadlines sharpen my focus',
    category: 'Starting & Finishing',
    summary: 'Open-ended horizons let work drift, whereas a concrete date with real stakes pulls decisions into sharp focus.',
    whereItHelps: 'Cuts through overthinking and turns sprawling ideas into shipped outcomes.',
    whereItCreatesFriction: 'Can create unnecessary late-night sprints or stall goals that have no natural external date.',
    examplePrompt: 'When did a fixed date or public commitment help you finish something you had circled for months?',
    adaptations: {
      use: {
        label: 'Use the pattern constructively',
        suggestion: 'Create a real, lightweight milestone date—like sharing a draft with a friend or playing one song for family.',
      },
      surroundings: {
        label: 'Change the surroundings or support',
        suggestion: 'Book a class, recital, race, or show-and-tell on the calendar so the date exists outside your own head.',
      },
      practise: {
        label: 'Experiment with a different response',
        suggestion: 'Set two intermediate checkpoints so the energy spreads across the month rather than the final 48 hours.',
      },
      renegotiate: {
        label: 'Renegotiate the goal, method or timing',
        suggestion: 'If this goal is meant to be restorative, avoid artificial deadlines that turn rest into another performance.',
      },
      defer_release: {
        label: 'Defer or release the goal',
        suggestion: 'Honour this as a possibility for a later season—or release it cleanly without guilt if it no longer fits.'
      },
    },
  },
  {
    id: 'over-planning-loop',
    title: 'Researching and planning feels like progress',
    category: 'Starting & Finishing',
    summary: 'Comparing gear, courses, frameworks, or books feels productive while quietly delaying the actual messy first attempt.',
    whereItHelps: 'Prevents avoidable mistakes and leads to well-chosen tools and thoughtful setups.',
    whereItCreatesFriction: 'Burns through enthusiasm before you ever touch the real craft.',
    examplePrompt: 'Where have you spent weeks preparing or reading about an activity before doing it once?',
    adaptations: {
      use: {
        label: 'Use the pattern constructively',
        suggestion: 'Give yourself one deliberate 60-minute research box, then lock a "good enough" setup for 30 days.',
      },
      surroundings: {
        label: 'Change the surroundings or support',
        suggestion: 'Start with tools you already own before buying anything new.',
      },
      practise: {
        label: 'Experiment with a different response',
        suggestion: 'Follow every 20 minutes of reading or watching tutorials with 20 minutes of direct hands-on practice.',
      },
      renegotiate: {
        label: 'Renegotiate the goal, method or timing',
        suggestion: 'Notice if you enjoy studying the topic more than practising it—learning about it can be a valid goal on its own.',
      },
      defer_release: {
        label: 'Defer or release the goal',
        suggestion: 'Honour this as a possibility for a later season—or release it cleanly without guilt if it no longer fits.'
      },
    },
  },

  // Energy & Rhythm (5)
  {
    id: 'burst-energy',
    title: 'I work best in energetic bursts, not flat daily reps',
    category: 'Energy & Rhythm',
    summary: 'Your natural cadence comes in waves—deep, absorbed stretches followed by quieter recovery periods.',
    whereItHelps: 'Produces leaps in quality and joy when you ride a wave of genuine absorption.',
    whereItCreatesFriction: 'Rigid daily trackers make your natural troughs feel like failure.',
    examplePrompt: 'Think of a time you made more progress in two absorbed afternoons than in a month of forced micro-tasks.',
    adaptations: {
      use: {
        label: 'Use the pattern constructively',
        suggestion: 'Keep a ready menu of 3 clear next moves so whenever a burst arrives, you dive straight in without friction.',
      },
      surroundings: {
        label: 'Change the surroundings or support',
        suggestion: 'Protect one open half-day every couple of weeks for unhurried immersion instead of squeezing daily 15-minute slots.',
      },
      practise: {
        label: 'Experiment with a different response',
        suggestion: 'Add a tiny weekly "keep the pilot light lit" touchpoint between bursts so you never start cold.',
      },
      renegotiate: {
        label: 'Renegotiate the goal, method or timing',
        suggestion: 'Choose an expression of this goal that rewards periodic immersion rather than strict daily repetition.',
      },
      defer_release: {
        label: 'Defer or release the goal',
        suggestion: 'Honour this as a possibility for a later season—or release it cleanly without guilt if it no longer fits.'
      },
    },
  },
  {
    id: 'morning-clarity',
    title: 'My best thinking and willpower belong to the morning',
    category: 'Energy & Rhythm',
    summary: 'Early hours feel spacious and decisive; by evening, decision fatigue makes almost any goal easy to defer.',
    whereItHelps: 'Gives you a reliable daily window where meaningful work feels surprisingly light.',
    whereItCreatesFriction: 'Goals scheduled "after work" repeatedly lose to tiredness and reactive chores.',
    examplePrompt: 'Compare how easy a task feels at 8 a.m. versus 8 p.m. on an ordinary Tuesday.',
    adaptations: {
      use: {
        label: 'Use the pattern constructively',
        suggestion: 'Place your hardest or most creative step inside a morning window, even just twice a week.',
      },
      surroundings: {
        label: 'Change the surroundings or support',
        suggestion: 'Block a recurring morning calendar hold before meetings or messages fill the day.',
      },
      practise: {
        label: 'Experiment with a different response',
        suggestion: 'Reserve evenings strictly for low-friction, restorative aspects of the goal—never heavy decisions.',
      },
      renegotiate: {
        label: 'Renegotiate the goal, method or timing',
        suggestion: 'If your mornings are genuinely full right now, pick a goal that fits naturally into weekends or lighter seasons.',
      },
      defer_release: {
        label: 'Defer or release the goal',
        suggestion: 'Honour this as a possibility for a later season—or release it cleanly without guilt if it no longer fits.'
      },
    },
  },
  {
    id: 'evening-creative-wind',
    title: 'Quiet evenings unlock my creative side',
    category: 'Energy & Rhythm',
    summary: 'Once the daytime obligations settle and notifications stop, your mind opens up for unhurried making or reflection.',
    whereItHelps: 'Turns late hours into a sanctuary free from interruptions and daytime urgency.',
    whereItCreatesFriction: 'Can collide with sleep needs or get swallowed by passive scrolling if there is no gentle transition.',
    examplePrompt: 'When has an evening hour produced your most honest writing, music, or thinking?',
    adaptations: {
      use: {
        label: 'Use the pattern constructively',
        suggestion: 'Design a calm 45-minute evening anchor with a clear closing time so it protects sleep too.',
      },
      surroundings: {
        label: 'Change the surroundings or support',
        suggestion: 'Set a warm lamp and put the phone in another room at 8:30 p.m. to signal the shift from chores to studio time.',
      },
      practise: {
        label: 'Experiment with a different response',
        suggestion: 'Decide your one evening focus before dinner so you do not drift into screens out of tiredness.',
      },
      renegotiate: {
        label: 'Renegotiate the goal, method or timing',
        suggestion: 'Make sure this goal feels nourishing at night rather than like a second shift of daytime work.',
      },
      defer_release: {
        label: 'Defer or release the goal',
        suggestion: 'Honour this as a possibility for a later season—or release it cleanly without guilt if it no longer fits.'
      },
    },
  },
  {
    id: 'seasonal-capacity',
    title: 'My capacity swings sharply by season or work cycle',
    category: 'Energy & Rhythm',
    summary: 'Certain months are calm and spacious while others are consumed by work peaks, family care, or travel.',
    whereItHelps: 'Lets you align ambitious pushes with spacious windows instead of fighting the calendar.',
    whereItCreatesFriction: 'Year-round uniform targets collapse the moment a heavy season hits.',
    examplePrompt: 'Which months of the past year had real breathing room, and which were pure survival?',
    adaptations: {
      use: {
        label: 'Use the pattern constructively',
        suggestion: 'Place the active push inside a spacious 8–12 week season and explicitly plan a maintenance mode for busy months.',
      },
      surroundings: {
        label: 'Change the surroundings or support',
        suggestion: 'Mark your known crunch periods on the calendar now so your review points land outside them.',
      },
      practise: {
        label: 'Experiment with a different response',
        suggestion: 'Define a "storm-week minimum" (one 15-minute touchpoint) that keeps continuity alive without guilt.',
      },
      renegotiate: {
        label: 'Renegotiate the goal, method or timing',
        suggestion: 'Defer this goal to a better season if the next two months are already spoken for.',
      },
      defer_release: {
        label: 'Defer or release the goal',
        suggestion: 'Honour this as a possibility for a later season—or release it cleanly without guilt if it no longer fits.'
      },
    },
  },
  {
    id: 'movement-unlocks-mood',
    title: 'Physical movement resets my mental fog',
    category: 'Energy & Rhythm',
    summary: 'Sitting still with a stuck problem makes it heavier; a walk, stretch, or workout reliably restores perspective.',
    whereItHelps: 'Gives you a dependable lever for energy and creativity that does not rely on sheer willpower.',
    whereItCreatesFriction: 'When you skip movement to "save time" for goals, both your mood and output drop.',
    examplePrompt: 'How often does your best idea show up twenty minutes into a walk rather than at your desk?',
    adaptations: {
      use: {
        label: 'Use the pattern constructively',
        suggestion: 'Pair this goal with movement—brainstorm on a walk, listen to language audio outdoors, or stretch before practising.',
      },
      surroundings: {
        label: 'Change the surroundings or support',
        suggestion: 'Keep walking shoes or a voice-memo shortcut ready so movement and thinking flow together.',
      },
      practise: {
        label: 'Experiment with a different response',
        suggestion: 'Protect your physical baseline as a prerequisite rather than borrowing time from it when things get busy.',
      },
      renegotiate: {
        label: 'Renegotiate the goal, method or timing',
        suggestion: 'If your energy is currently depleted, prioritize vitality first and keep other goals exploratory.',
      },
      defer_release: {
        label: 'Defer or release the goal',
        suggestion: 'Honour this as a possibility for a later season—or release it cleanly without guilt if it no longer fits.'
      },
    },
  },

  // Structure & Freedom (5)
  {
    id: 'resist-rigid-rules',
    title: 'Too much rigidity makes me rebel against my own plan',
    category: 'Structure & Freedom',
    summary: 'The moment a personal goal starts feeling like a bossy checklist or strict obligation, your motivation quietly shuts down.',
    whereItHelps: 'Protects autonomy, playfulness, and genuine intrinsic motivation.',
    whereItCreatesFriction: 'Can make you avoid helpful structure altogether, leaving important goals vague and unanchored.',
    examplePrompt: 'Recall a plan you designed yourself that felt suffocating by week two.',
    adaptations: {
      use: {
        label: 'Use the pattern constructively',
        suggestion: 'Use a Flexible or light Anchored approach with a menu of 2–3 choices each session instead of a fixed script.',
      },
      surroundings: {
        label: 'Change the surroundings or support',
        suggestion: 'Replace strict daily checkboxes with an open studio log where you note what you enjoyed or noticed.',
      },
      practise: {
        label: 'Experiment with a different response',
        suggestion: 'Treat structure as a protective fence ("this hour is mine") rather than a cage ("I must obey").',
      },
      renegotiate: {
        label: 'Renegotiate the goal, method or timing',
        suggestion: 'Label this goal intentionally exploratory so curiosity stays in the driver’s seat.',
      },
      defer_release: {
        label: 'Defer or release the goal',
        suggestion: 'Honour this as a possibility for a later season—or release it cleanly without guilt if it no longer fits.'
      },
    },
  },
  {
    id: 'structure-creates-calm',
    title: 'Clear routines free me from daily decision fatigue',
    category: 'Structure & Freedom',
    summary: 'When time, place, and sequence are settled in advance, you stop negotiating with yourself and simply show up.',
    whereItHelps: 'Turns aspirational intentions into calm, repeatable weekly reality.',
    whereItCreatesFriction: 'Vague "whenever I have time" goals almost never survive against urgent requests.',
    examplePrompt: 'Think of a habit that felt effortless precisely because it always happened at the same time and place.',
    adaptations: {
      use: {
        label: 'Use the pattern constructively',
        suggestion: 'Choose an Anchored or Structured approach with a specific day, time, and pre-decided next step.',
      },
      surroundings: {
        label: 'Change the surroundings or support',
        suggestion: 'Anchor this session directly to an existing routine (e.g., right after Saturday coffee).',
      },
      practise: {
        label: 'Experiment with a different response',
        suggestion: 'Build in one flexible "swap slot" each week so an unexpected conflict does not break the whole routine.',
      },
      renegotiate: {
        label: 'Renegotiate the goal, method or timing',
        suggestion: 'Verify that you can realistically protect this recurring slot before locking it in.',
      },
      defer_release: {
        label: 'Defer or release the goal',
        suggestion: 'Honour this as a possibility for a later season—or release it cleanly without guilt if it no longer fits.'
      },
    },
  },
  {
    id: 'visible-progress-fuel',
    title: 'Seeing tangible progress keeps me engaged',
    category: 'Structure & Freedom',
    summary: 'Abstract, invisible effort fades quickly; a visible trace—pages written, songs recorded, miles logged—fuels momentum.',
    whereItHelps: 'Builds steady confidence and makes quiet effort feel real.',
    whereItCreatesFriction: 'Long, slow learning plateaus can feel discouraging when improvement is hard to see.',
    examplePrompt: 'What small visual record or artifact has made you proud to keep going in the past?',
    adaptations: {
      use: {
        label: 'Use the pattern constructively',
        suggestion: 'Create a simple visible artifact every 2–3 weeks (a voice memo, a photo, a one-page summary).',
      },
      surroundings: {
        label: 'Change the surroundings or support',
        suggestion: 'Keep a physical notebook, wall card, or dedicated folder where completed milestones accumulate.',
      },
      practise: {
        label: 'Experiment with a different response',
        suggestion: 'Pair outcome milestones with process signals ("showed up twice") so slow plateaus still register as wins.',
      },
      renegotiate: {
        label: 'Renegotiate the goal, method or timing',
        suggestion: 'Reshape an overly abstract aspiration into one concrete observable change.',
      },
      defer_release: {
        label: 'Defer or release the goal',
        suggestion: 'Honour this as a possibility for a later season—or release it cleanly without guilt if it no longer fits.'
      },
    },
  },
  {
    id: 'overcommit-enthusiasm',
    title: 'I say yes to too many goals at once',
    category: 'Structure & Freedom',
    summary: 'Everything looks worthwhile in January, so five exciting ambitions compete for the same two free evenings.',
    whereItHelps: 'Reflects genuine curiosity, generosity, and an active imagination.',
    whereItCreatesFriction: 'Spreads your attention too thin so none of the goals get the depth they deserve.',
    examplePrompt: 'How many personal projects or commitments were competing for your evenings last quarter?',
    adaptations: {
      use: {
        label: 'Use the pattern constructively',
        suggestion: 'Keep a dedicated "Later / Deferred" shelf on your canvas so good ideas are honoured without crowding this season.',
      },
      surroundings: {
        label: 'Change the surroundings or support',
        suggestion: 'Limit yourself to one primary active goal right now and explicitly defer the rest to next quarter.',
      },
      practise: {
        label: 'Experiment with a different response',
        suggestion: 'Before adding anything new, name what you will pause or shrink to make room for it.',
      },
      renegotiate: {
        label: 'Renegotiate the goal, method or timing',
        suggestion: 'Ask whether this is the single goal you most want to protect right now, or a worthy candidate for later.',
      },
      defer_release: {
        label: 'Defer or release the goal',
        suggestion: 'Honour this as a possibility for a later season—or release it cleanly without guilt if it no longer fits.'
      },
    },
  },
  {
    id: 'novelty-seeker',
    title: 'Repetition bores me unless there is fresh variation',
    category: 'Structure & Freedom',
    summary: 'Doing the exact same drill week after week drains the spark; small twists and new angles keep you alert.',
    whereItHelps: 'Sparks creative connections and keeps long-term pursuits feeling alive.',
    whereItCreatesFriction: 'Can tempt you to abandon a worthwhile skill right when foundational repetition is needed.',
    examplePrompt: 'Where did adding variety or a playful twist suddenly revive a stale routine?',
    adaptations: {
      use: {
        label: 'Use the pattern constructively',
        suggestion: 'Rotate between 2–3 formats or themes within the same goal so the container stays steady while the texture stays fresh.',
      },
      surroundings: {
        label: 'Change the surroundings or support',
        suggestion: 'Change location occasionally—a cafe, park, library, or friend’s studio—to refresh attention.',
      },
      practise: {
        label: 'Experiment with a different response',
        suggestion: 'Keep 10 minutes of core fundamentals paired with 20 minutes of playful exploration.',
      },
      renegotiate: {
        label: 'Renegotiate the goal, method or timing',
        suggestion: 'Frame the goal around a varied series (e.g., 6 different songs or 4 mini-essays) rather than one repetitive drill.',
      },
      defer_release: {
        label: 'Defer or release the goal',
        suggestion: 'Honour this as a possibility for a later season—or release it cleanly without guilt if it no longer fits.'
      },
    },
  },

  // Attention & Standards (5)
  {
    id: 'high-standards-freeze',
    title: 'High standards make early rough drafts uncomfortable',
    category: 'Attention & Standards',
    summary: 'Your taste is sharper than your current beginner output, which makes clumsy first attempts feel frustrating.',
    whereItHelps: 'Produces genuinely thoughtful, refined work once you push past the awkward middle.',
    whereItCreatesFriction: 'Triggers procrastination or premature quitting whenever something looks messy.',
    examplePrompt: 'When has wanting something to be "good" kept you from making a rough version at all?',
    adaptations: {
      use: {
        label: 'Use the pattern constructively',
        suggestion: 'Channel your taste into a dedicated "revision pass" later—never during the first draft or practice session.',
      },
      surroundings: {
        label: 'Change the surroundings or support',
        suggestion: 'Work in a deliberately rough medium first (cheap notebook, voice memo, private scratchpad) to lower the stakes.',
      },
      practise: {
        label: 'Experiment with a different response',
        suggestion: 'Set an explicit quota for "deliberately imperfect attempts" during the first month.',
      },
      renegotiate: {
        label: 'Renegotiate the goal, method or timing',
        suggestion: 'Shift from a public-performance framing to a private-practice framing until your comfort catches up.',
      },
      defer_release: {
        label: 'Defer or release the goal',
        suggestion: 'Honour this as a possibility for a later season—or release it cleanly without guilt if it no longer fits.'
      },
    },
  },
  {
    id: 'out-of-sight-out-of-mind',
    title: 'If it is out of sight, it quietly disappears',
    category: 'Attention & Standards',
    summary: 'Goals buried inside closed apps, closets, or distant folders vanish from memory during busy weeks.',
    whereItHelps: 'Means your attention responds quickly and naturally to physical cues in your space.',
    whereItCreatesFriction: 'You can care deeply about a goal and still go three weeks without thinking of it once.',
    examplePrompt: 'What changed the last time you left something visible on your desk or counter?',
    adaptations: {
      use: {
        label: 'Use the pattern constructively',
        suggestion: 'Print your composed Flowworks page and place it somewhere you naturally glance at once a day.',
      },
      surroundings: {
        label: 'Change the surroundings or support',
        suggestion: 'Put the instrument on a stand, the sketchbook on the table, or the running shoes by the door.',
      },
      practise: {
        label: 'Experiment with a different response',
        suggestion: 'Attach a gentle weekly review cue (e.g., Sunday evening) to bring the goal back into view.',
      },
      renegotiate: {
        label: 'Renegotiate the goal, method or timing',
        suggestion: 'Check whether forgetting it is purely a visual-cue issue or a sign that other priorities are louder right now.',
      },
      defer_release: {
        label: 'Defer or release the goal',
        suggestion: 'Honour this as a possibility for a later season—or release it cleanly without guilt if it no longer fits.'
      },
    },
  },
  {
    id: 'reactive-day-drift',
    title: 'Other people’s urgency crowds out my own priorities',
    category: 'Attention & Standards',
    summary: 'Messages, favours, and immediate tasks easily absorb your open hours while personal goals wait politely in line.',
    whereItHelps: 'Makes you responsive, dependable, and generous to colleagues and loved ones.',
    whereItCreatesFriction: 'Weeks end with a sense of having been busy for everyone except yourself.',
    examplePrompt: 'Think of an evening or weekend block that quietly dissolved into small favours and admin.',
    adaptations: {
      use: {
        label: 'Use the pattern constructively',
        suggestion: 'Treat your goal anchor like a real appointment with someone you respect—put it on the calendar with a clear boundary.',
      },
      surroundings: {
        label: 'Change the surroundings or support',
        suggestion: 'Step away from your inbox or phone during your protected session, even for just 40 minutes.',
      },
      practise: {
        label: 'Experiment with a different response',
        suggestion: 'Practise one polite phrase ("I can look at that after 10 a.m.") to protect your chosen window.',
      },
      renegotiate: {
        label: 'Renegotiate the goal, method or timing',
        suggestion: 'Name the explicit boundary required in Workspace 6 so this goal does not silently fail under reactive load.',
      },
      defer_release: {
        label: 'Defer or release the goal',
        suggestion: 'Honour this as a possibility for a later season—or release it cleanly without guilt if it no longer fits.'
      },
    },
  },
  {
    id: 'comparison-drain',
    title: 'Comparing myself to experts drains my enjoyment',
    category: 'Attention & Standards',
    summary: 'Scrolling polished online examples turns a joyful personal pursuit into a measuring stick where you always feel behind.',
    whereItHelps: 'Can show you what is possible when used sparingly for specific inspiration.',
    whereItCreatesFriction: 'Replaces curiosity with self-criticism and makes ordinary progress feel insignificant.',
    examplePrompt: 'When has watching polished online content made you less likely to practise rather than more?',
    adaptations: {
      use: {
        label: 'Use the pattern constructively',
        suggestion: 'Use one trusted teacher, book, or reference at a time instead of an endless feed of experts.',
      },
      surroundings: {
        label: 'Change the surroundings or support',
        suggestion: 'Compare only against your own baseline from 4 weeks ago—keep a private "Day 1" snapshot.',
      },
      practise: {
        label: 'Experiment with a different response',
        suggestion: 'Define success through how the practice feels in your own week rather than external benchmarks.',
      },
      renegotiate: {
        label: 'Renegotiate the goal, method or timing',
        suggestion: 'Strip away any borrowed status motive and keep only the part you genuinely enjoy.',
      },
      defer_release: {
        label: 'Defer or release the goal',
        suggestion: 'Honour this as a possibility for a later season—or release it cleanly without guilt if it no longer fits.'
      },
    },
  },
  {
    id: 'deep-focus-needs-runway',
    title: 'I need uninterrupted runway, not 10-minute scraps',
    category: 'Attention & Standards',
    summary: 'Fragmented micro-slots leave you frustrated; you do your best work when you can sink in for 45–90 minutes.',
    whereItHelps: 'Produces rich, cohesive progress and genuine flow states.',
    whereItCreatesFriction: 'Advice to "just do 5 minutes a day" can feel annoying or ineffective for this kind of goal.',
    examplePrompt: 'How long does it usually take before you actually hit your stride on meaningful work?',
    adaptations: {
      use: {
        label: 'Use the pattern constructively',
        suggestion: 'Design around one or two protected 60–90 minute sessions per week rather than daily tiny reps.',
      },
      surroundings: {
        label: 'Change the surroundings or support',
        suggestion: 'Silence notifications and prepare materials beforehand so none of the runway is lost to setup.',
      },
      practise: {
        label: 'Experiment with a different response',
        suggestion: 'Use short weekday scraps only for tiny prep (jotting a note), saving real making for your runway block.',
      },
      renegotiate: {
        label: 'Renegotiate the goal, method or timing',
        suggestion: 'Confirm that at least one 60-minute weekly block is realistic in your current schedule.',
      },
      defer_release: {
        label: 'Defer or release the goal',
        suggestion: 'Honour this as a possibility for a later season—or release it cleanly without guilt if it no longer fits.'
      },
    },
  },

  // People & Environment (4)
  {
    id: 'social-accountability',
    title: 'Doing things alongside others multiplies my follow-through',
    category: 'People & Environment',
    summary: 'Solo resolutions fade quietly, whereas a friend, class, group, or co-working buddy makes showing up natural and enjoyable.',
    whereItHelps: 'Turns discipline into warmth, community, and shared momentum.',
    whereItCreatesFriction: 'Going it entirely alone feels heavier than it needs to.',
    examplePrompt: 'When did having a partner, teacher, or group make a difficult habit feel almost effortless?',
    adaptations: {
      use: {
        label: 'Use the pattern constructively',
        suggestion: 'Build a social anchor right into the approach—a weekly class, study buddy, or monthly check-in with a friend.',
      },
      surroundings: {
        label: 'Change the surroundings or support',
        suggestion: 'Join a local workshop, club, or quiet co-working session where people are working on their own craft.',
      },
      practise: {
        label: 'Experiment with a different response',
        suggestion: 'Share your first experiment and review date with one trusted person who asks kindly, not judgmentally.',
      },
      renegotiate: {
        label: 'Renegotiate the goal, method or timing',
        suggestion: 'Consider whether this goal would be richer as a shared experience rather than a solo project.',
      },
      defer_release: {
        label: 'Defer or release the goal',
        suggestion: 'Honour this as a possibility for a later season—or release it cleanly without guilt if it no longer fits.'
      },
    },
  },
  {
    id: 'private-incubator',
    title: 'I protect fragile new goals best by keeping them private at first',
    category: 'People & Environment',
    summary: 'Announcing a goal too early brings premature advice, pressure, or a false sense of accomplishment before you begin.',
    whereItHelps: 'Gives tender new intentions room to grow honestly without performance pressure.',
    whereItCreatesFriction: 'Can isolate you if you never share even after you want feedback or support.',
    examplePrompt: 'Have you ever noticed your motivation dip right after telling everyone about a new plan?',
    adaptations: {
      use: {
        label: 'Use the pattern constructively',
        suggestion: 'Keep this goal quietly yours for the first 4–6 weeks until the rhythm feels settled.',
      },
      surroundings: {
        label: 'Change the surroundings or support',
        suggestion: 'Use Flowworks’ private local mode and only share selectively if and when you choose.',
      },
      practise: {
        label: 'Experiment with a different response',
        suggestion: 'Share completed experiments after they happen rather than big promises beforehand.',
      },
      renegotiate: {
        label: 'Renegotiate the goal, method or timing',
        suggestion: 'Check whether a public-facing version of this goal is adding unnecessary pressure right now.',
      },
      defer_release: {
        label: 'Defer or release the goal',
        suggestion: 'Honour this as a possibility for a later season—or release it cleanly without guilt if it no longer fits.'
      },
    },
  },
  {
    id: 'space-shapes-mood',
    title: 'My physical space strongly affects whether I feel drawn in',
    category: 'People & Environment',
    summary: 'Clutter, poor lighting, or a cramped desk creates subtle resistance; an inviting corner pulls you toward the work.',
    whereItHelps: 'A small, thoughtful environmental tweak pays off every single week with zero extra willpower.',
    whereItCreatesFriction: 'Trying to force focus in a space associated with chores or stress wears you down.',
    examplePrompt: 'Notice the difference between working in a spot you love versus a corner that feels cluttered.',
    adaptations: {
      use: {
        label: 'Use the pattern constructively',
        suggestion: 'Make your very first experiment a 30-minute space reset that creates an inviting corner for this goal.',
      },
      surroundings: {
        label: 'Change the surroundings or support',
        suggestion: 'Dedicate a specific chair, desk, café, or room exclusively to this pursuit so context does half the work.',
      },
      practise: {
        label: 'Experiment with a different response',
        suggestion: 'End every session with a 2-minute tidy so next time you arrive to a welcoming surface.',
      },
      renegotiate: {
        label: 'Renegotiate the goal, method or timing',
        suggestion: 'If your home space is tight right now, choose a portable version of the goal you can take to a library or park.',
      },
      defer_release: {
        label: 'Defer or release the goal',
        suggestion: 'Honour this as a possibility for a later season—or release it cleanly without guilt if it no longer fits.'
      },
    },
  },
  {
    id: 'guided-learning-preference',
    title: 'A good teacher or curated path beats piecing it together alone',
    category: 'People & Environment',
    summary: 'Having a trusted curriculum, coach, or mentor removes guesswork and speeds up the awkward early stage.',
    whereItHelps: 'Saves hours of wandering and gives you timely, encouraging course-correction.',
    whereItCreatesFriction: 'DIY self-study can stall when you do not know what to practise next.',
    examplePrompt: 'Where did a single great teacher, book, or structured course unlock months of stuckness?',
    adaptations: {
      use: {
        label: 'Use the pattern constructively',
        suggestion: 'Pick one respected course, book, or coach for the next 8 weeks and follow their sequence without detouring.',
      },
      surroundings: {
        label: 'Change the surroundings or support',
        suggestion: 'Budget a modest amount for 3–4 coaching sessions or a local class to establish solid fundamentals.',
      },
      practise: {
        label: 'Experiment with a different response',
        suggestion: 'Prepare one specific question before each lesson or review point so guidance stays tailored to you.',
      },
      renegotiate: {
        label: 'Renegotiate the goal, method or timing',
        suggestion: 'Factor the cost and schedule of guidance into your constraints before committing.',
      },
      defer_release: {
        label: 'Defer or release the goal',
        suggestion: 'Honour this as a possibility for a later season—or release it cleanly without guilt if it no longer fits.'
      },
    },
  },
];
