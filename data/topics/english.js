/**
 * English topics. All poems used here are original pieces written for REVIX,
 * so they can be printed, annotated and quoted without permission issues.
 */

const HARBOUR_POEM = [
  'The gulls have gone. The boats lean into rope,',
  'their paint worn thin as breath on glass.',
  'A lamp unlocks one window on the hill.',
  'The tide goes out and leaves a line of weed,',
  'a dark seam stitched along the sand.',
  'My father’s nets are folded on the wall,',
  'still carrying the smell of salt and work.',
  'The water holds the last of the light.',
];

const CITY_POEM = [
  'The city wakes in layers: first the birds,',
  'then bins, then buses, then the bright parade',
  'of strangers walking into one another’s lives.',
  'By nine, the street is loud enough to hide a name.',
];

export const englishTopics = [
  {
    id: 'eng-unseen-poetry',
    subject: 'english',
    title: 'Analysing unseen poetry',
    subtitle: 'Reading, quoting and writing about a poem you have never seen',
    year: 10,
    tier: 'GCSE English Literature',
    minutes: 38,
    difficulty: 4,
    objectives: [
      { id: 'o1', text: 'Read an unseen poem methodically in the time available' },
      { id: 'o2', text: 'Analyse language choices and explain their effect' },
      { id: 'o3', text: 'Analyse structure, including stanzas, enjambment and shifts' },
      { id: 'o4', text: 'Write a clear interpretation supported by short quotations' },
    ],
    prerequisites: [],
    keyTerms: [
      { term: 'Connotation', meaning: 'The ideas or feelings a word suggests beyond its literal meaning.' },
      { term: 'Enjambment', meaning: 'A sentence running past the end of a line without a pause.' },
      { term: 'Caesura', meaning: 'A pause inside a line, often created by punctuation.' },
      { term: 'Volta', meaning: 'A turn in the argument or mood of a poem.' },
      { term: 'Semantic field', meaning: 'A group of words that share a meaning or theme.' },
    ],
    keyFacts: [
      'A short, precise quotation is stronger than a long one.',
      'Name the technique, then explain what it makes the reader think or feel.',
      'Structure is about order and shape, not just line length.',
      'Link every point back to the question, not to a list of techniques.',
    ],
    misconceptions: [
      'Feature spotting: naming a metaphor without explaining its effect.',
      'Retelling the poem’s story instead of analysing how it is written.',
      'Using “the reader feels” without saying what they feel or why.',
      'Treating the speaker as the poet without evidence.',
    ],
    summary: [
      'Read for the situation, the shifts and the ending before you write.',
      'Choose two or three moments and analyse them deeply.',
      'Use the pattern: quotation → method → effect → meaning.',
      'Structure comments need to explain why the shape matters.',
    ],
    sections: [
      {
        id: 's1',
        title: 'Reading a poem for the first time',
        minutes: 7,
        blocks: [
          {
            type: 'text',
            html: '<p>You will not know the poem. That is the point. In the exam you have about five minutes to read it before you write. Read it twice: once for the story, once for the writing.</p>',
          },
          {
            type: 'list', items: [
              'Title: what does it suggest before you read a word?',
              'Speaker: who is talking, and to whom?',
              'Situation: what is happening, and where?',
              'Shifts: where does the mood, time or focus change?',
              'Ending: what does the final line leave you thinking?',
            ],
          },
          {
            type: 'poem', title: 'The Harbour at Dusk', lines: HARBOUR_POEM,
          },
          {
            type: 'text',
            html: '<p>On a first read, this poem seems quiet and still: boats, a lamp, folded nets, water. On a second read, notice how much of it is about absence. The gulls have gone, the tide has gone out, the father is not there, the light is almost gone.</p>',
          },
          {
            type: 'callout', tone: 'tip', title: 'Annotate with questions',
            html: '<p>Write three questions next to the poem, not three labels. “Why ‘unlocks’ rather than ‘lights’?” is more useful than “metaphor”.</p>',
          },
          {
            type: 'check',
            question: {
              id: 'eng-poetry-c1', type: 'mcq', marks: 1,
              prompt: 'Which detail from the first read is most useful for finding the poem’s mood?',
              options: ['The rhyme scheme', 'The repeated sense of things leaving', 'The number of lines', 'The poet’s name'],
              answer: 1,
              explain: 'Repetition of absence (gone, out, last) builds the quiet, elegiac mood.',
              hint: 'Look for a pattern of meaning, not a technique.',
            },
          },
        ],
      },
      {
        id: 's2',
        title: 'Language and effect',
        minutes: 9,
        blocks: [
          {
            type: 'text',
            html: '<p>Analysis is not a list of techniques. It is an argument about what a writer is doing and why. The most reliable pattern is: <strong>quotation → method → effect → meaning</strong>.</p>',
          },
          {
            type: 'steps',
            title: 'Build one analytical sentence',
            problem: 'Analyse “A lamp unlocks one window on the hill.”',
            steps: [
              { do: 'Choose a short quotation.', why: '“unlocks” is one word and carries the most weight.' },
              { do: 'Name the method.', why: 'The verb is used metaphorically. It suggests a key turning in a lock.' },
              { do: 'Explain the effect.', why: 'It makes the light feel like something being allowed in, not just switched on.' },
              { do: 'Link to meaning.', why: 'Isolation is softened for a moment: one window, one person, one light.' },
            ],
            answer: 'The verb “unlocks” turns the lamp into a key, suggesting that light is being let into a closed, private space. It creates a brief moment of warmth in a poem about absence.',
          },
          {
            type: 'callout', tone: 'misconception', title: 'Avoid technique bingo',
            html: '<p>“The poet uses a metaphor, personification and sibilance to create effect” says very little. Choose one choice and explain it precisely.</p>',
          },
          {
            type: 'check',
            question: {
              id: 'eng-poetry-c2', type: 'short', marks: 4,
              prompt: 'Analyse the phrase “their paint worn thin as breath on glass”. Explain one method and its effect.',
              points: [
                { id: 'p1', text: 'Quotes the phrase or part of it', marks: 1, accept: ['\u201cpaint worn thin', 'worn thin as breath', 'breath on glass', 'as breath on glass', 'worn thin'] },
                { id: 'p2', text: 'Names a method (simile, fragility, decay, imagery)', marks: 1, accept: ['simile', 'image of breath', 'comparison', 'worn thin', 'fragility', 'imagery'] },
                { id: 'p3', text: 'Explains an effect or feeling', marks: 1, accept: ['suggests', 'implies', 'creates', 'conveys', 'emphasises', 'highlights', 'shows', 'makes the reader'] },
                { id: 'p4', text: 'Interprets a meaning such as age, fragility or loss', marks: 1, accept: ['age', 'fragile', 'fragility', 'decay', 'loss', 'time', 'worn', 'memory', 'impermanence'] },
              ],
              model: 'The simile “worn thin as breath on glass” compares the paint to something that vanishes almost immediately. It suggests age and fragility, making the boats seem like they belong to a way of life that is slowly disappearing.',
              explain: 'The four marks are for a quotation, a named method, an effect verb and an interpretation.',
              hint: 'Quote, name the method, say what it suggests, then link it to the poem’s idea of loss.',
            },
          },
        ],
      },
      {
        id: 's3',
        title: 'Structure and shape',
        minutes: 8,
        blocks: [
          {
            type: 'text',
            html: '<p>Structure is how the poem is organised: stanzas, line lengths, enjambment, caesura, rhyme, repetition and the order of ideas. It controls pace and emphasis.</p>',
          },
          {
            type: 'list', items: [
              'Enjambment speeds the reader on, or creates suspense before the next line.',
              'Caesura slows the line and draws attention to what follows.',
              'A short final line can feel final, isolated or unfinished.',
              'A turn, or volta, changes the direction of the poem.',
              'A cyclical structure returns to the opening idea, often changed.',
            ],
          },
          {
            type: 'text',
            html: '<p>In “The Harbour at Dusk”, the first three lines move from sky to boats to a single lit window. The middle lines pull downwards and outwards: tide, weed, sand. The last two lines move from the nets to the water. The movement is a slow emptying.</p>',
          },
          {
            type: 'check',
            question: {
              id: 'eng-poetry-c3', type: 'mcq', marks: 1,
              prompt: 'What is the effect of ending the poem with the sea “holding the last of the light”?',
              options: ['It settles the poem on an image of preservation and ending', 'It proves the poem is about the sea', 'It introduces a new character', 'It makes the poem rhyme'],
              answer: 0,
              explain: 'The final image holds loss and preservation together, so the poem ends quietly rather than dramatically.',
              hint: 'Think about what “holds” and “last” suggest together.',
            },
          },
        ],
      },
      {
        id: 's4',
        title: 'Comparison that does more than list',
        minutes: 8,
        blocks: [
          {
            type: 'text',
            html: '<p>When you compare, do not describe poem A and then poem B. Build a single argument and use both poems as evidence. The strongest comparisons are about ideas and methods, not subject matter.</p>',
          },
          { type: 'poem', title: 'City Morning', lines: CITY_POEM },
          {
            type: 'text',
            html: '<p>Both poems describe a place waking or emptying. The harbour poem removes people; the city poem crowds them in. The harbour uses long, quiet lines; the city uses a list that accelerates. A comparison can use that contrast to argue about loneliness and company.</p>',
          },
          {
            type: 'callout', tone: 'exam', title: 'Comparison sentence stems',
            html: '<p>“Both poets explore…, but while X presents…, Y suggests…”. “Where the harbour poem…, the city poem…” Use the stem to make a claim, then support it with a quotation from each.</p>',
          },
          {
            type: 'check',
            question: {
              id: 'eng-poetry-c4', type: 'short', marks: 2,
              prompt: 'Write one comparison sentence that contrasts how the two poems present people.',
              points: [
                { id: 'p1', text: 'Refers to both poems or both places', marks: 1, accept: ['harbour', 'city', 'both poems', 'both poets', 'in contrast', 'whereas'] },
                { id: 'p2', text: 'Makes a comparative point about people, presence or absence', marks: 1, accept: ['people are absent', 'crowded', 'alone', 'loneliness', 'company', 'absence', 'presence', 'isolated', 'busy'] },
              ],
              model: 'Where “The Harbour at Dusk” empties the scene of people, “City Morning” crowds strangers together, so one poem finds loneliness in absence and the other in company.',
              explain: 'One mark for both texts, one for the comparative idea.',
              hint: 'Use “where” or “whereas” to hold both poems in one sentence.',
            },
          },
        ],
      },
      {
        id: 's5',
        title: 'Writing the response',
        minutes: 6,
        blocks: [
          {
            type: 'text',
            html: '<p>A strong unseen poetry answer has an argument, not a tour. Open with a short thesis that answers the question. Then write three paragraphs, each built around one moment in the poem.</p>',
          },
          {
            type: 'list', items: [
              'Introduction: answer the question in one or two sentences.',
              'Paragraph 1: a language choice early in the poem.',
              'Paragraph 2: a development or shift in the middle.',
              'Paragraph 3: how the ending shapes the meaning.',
              'Conclusion: return to the thesis and sharpen it. Do not repeat it word for word.',
            ],
          },
          {
            type: 'callout', tone: 'exam', title: 'Timing',
            html: '<p>For a 30-minute response: 5 minutes reading and planning, 20 minutes writing, 5 minutes checking. Leave time to re-read your thesis and make sure every paragraph answers the question.</p>',
          },
          {
            type: 'check',
            question: {
              id: 'eng-poetry-c5', type: 'mcq', marks: 1,
              prompt: 'What is the best use of the first minute of writing time?',
              options: ['Copy out the poem', 'Write a thesis that answers the question', 'List every technique you can find', 'Describe the poet’s life'],
              answer: 1,
              explain: 'A clear thesis gives the response direction and prevents feature spotting.',
              hint: 'What should every paragraph connect back to?',
            },
          },
        ],
      },
    ],
    flashcards: [
      { id: 'eng-unseen-poetry-f1', front: 'What does connotation mean?', back: 'The ideas or feelings a word suggests beyond its literal meaning', tag: 'Terminology' },
      { id: 'eng-unseen-poetry-f2', front: 'What is enjambment?', back: 'A sentence running past the end of a line without a pause', tag: 'Structure' },
      { id: 'eng-unseen-poetry-f3', front: 'The four steps of an analytical sentence', back: 'Quotation → method → effect → meaning', tag: 'Analysis' },
      { id: 'eng-unseen-poetry-f4', front: 'What is a volta?', back: 'A turn in the argument or mood of a poem', tag: 'Structure' },
      { id: 'eng-unseen-poetry-f5', front: 'What is feature spotting and why is it weak?', back: 'Naming techniques without explaining their effect on meaning', tag: 'Analysis' },
      { id: 'eng-unseen-poetry-f6', front: 'How should a comparison be organised?', back: 'One argument using both texts, not a description of each poem in turn', tag: 'Comparison' },
    ],
    skillsCheck: [
      {
        id: 'eng-poetry-sk1', type: 'mcq', marks: 1, section: 's2',
        prompt: 'Which sentence analyses the writer’s choice most effectively?',
        options: [
          'The poet uses a metaphor.',
          'The word “unlocks” suggests light is being allowed into a private space.',
          'The poem is about a harbour in the evening.',
          'There are eight lines in the poem.',
        ],
        answer: 1,
        explain: 'It quotes a precise word and explains what it suggests, rather than naming a technique.',
        objectives: ['o2'],
      },
      {
        id: 'eng-poetry-sk2', type: 'gap', marks: 1, section: 's3',
        prompt: 'A sentence that runs past the end of a line without a pause uses a technique called ________________.',
        accepts: ['enjambment'],
        explain: 'Enjambment affects pace and emphasis across the line break.',
        objectives: ['o3'],
      },
      {
        id: 'eng-poetry-sk3', type: 'mcq', marks: 1, section: 's4',
        prompt: 'Which is the strongest way to compare two poems?',
        options: ['Write about one poem, then the other', 'Make a claim and use evidence from both poems', 'List the techniques each poet uses', 'Say which poem is better'],
        answer: 1,
        explain: 'A comparison needs a shared argument supported by both texts.',
        objectives: ['o4'],
      },
      {
        id: 'eng-poetry-sk4', type: 'short', marks: 4, section: 's2',
        prompt: 'Analyse the line “still carrying the smell of salt and work”. Explain the effect of one language choice.',
        points: [
          { id: 'p1', text: 'Quotes the line or part of it', marks: 1, accept: ['smell of salt and work', 'carrying the smell', 'salt and work', 'still carrying'] },
          { id: 'p2', text: 'Names a method or a precise word', marks: 1, accept: ['sensory imagery', 'imagery', 'smell', 'synaesthesia', 'noun choice', 'personification', '"work"', 'carrying'] },
          { id: 'p3', text: 'Explains an effect on the reader', marks: 1, accept: ['suggests', 'implies', 'creates', 'conveys', 'emphasises', 'highlights', 'makes the reader', 'evokes'] },
          { id: 'p4', text: 'Interprets meaning such as memory, labour or absence', marks: 1, accept: ['memory', 'memories', 'labour', 'work', 'absent father', 'absence', 'loss', 'past', 'history', 'effort'] },
        ],
        model: 'The sensory image “smell of salt and work” makes the nets feel as if they still hold the father’s presence. “Work” turns a smell into a memory of labour, so the poem suggests that absence is filled with reminders of the past.',
        explain: 'Quote, method, effect and interpretation are each worth one mark here.',
        objectives: ['o2'],
      },
      {
        id: 'eng-poetry-sk5', type: 'short', marks: 2, section: 's3',
        prompt: 'Explain one way the structure of “The Harbour at Dusk” supports its meaning.',
        points: [
          { id: 'p1', text: 'Describes a structural feature, such as the movement from sky to water', marks: 1, accept: ['moves from', 'ending', 'final line', 'stanza', 'line order', 'zooms', 'shifts', 'the poem moves'] },
          { id: 'p2', text: 'Explains how that feature creates meaning, such as emptying or fading', marks: 1, accept: ['emptying', 'fading', 'loss', 'absence', 'quiet', 'stillness', 'disappearing', 'ending with', 'creates a sense'] },
        ],
        model: 'The poem moves from the sky down to the water, following the tide out. This downward, outward movement makes the poem feel like a slow emptying, which matches its mood of loss.',
        explain: 'A structural point must say why the shape matters.',
        objectives: ['o3'],
      },
      {
        id: 'eng-poetry-sk6', type: 'extended', marks: 6, section: 's5',
        prompt: 'How does the poet present absence in “The Harbour at Dusk”? Write one paragraph.',
        points: [
          { id: 'p1', text: 'Uses a quotation', marks: 1, accept: [] , pattern: '["\u201c]' },
          { id: 'p2', text: 'Names a method', marks: 1, accept: ['metaphor', 'simile', 'personification', 'imagery', 'verb', 'sibilance', 'structure', 'enjambment', 'caesura', 'repetition', 'noun'] },
          { id: 'p3', text: 'Explains an effect', marks: 1, accept: ['suggests', 'implies', 'creates', 'conveys', 'emphasises', 'highlights', 'makes the reader'] },
          { id: 'p4', text: 'Interprets absence or loss', marks: 1, accept: ['absence', 'absent', 'loss', 'lost', 'gone', 'empty', 'emptiness', 'missing', 'loneliness', 'alone'] },
          { id: 'p5', text: 'Explores a second moment or quotation', marks: 1, accept: ['second', 'also', 'further', 'another', 'later', 'then', 'finally', 'again'] },
          { id: 'p6', text: 'Links the point to the question about presentation', marks: 1, accept: ['presents', 'presentation', 'shows', 'portrays', 'reveals', 'the poet'] },
        ],
        model: 'The poet presents absence through the repeated image of things leaving. The gulls “have gone” and the tide “goes out”, so the scene is emptied before the reader meets the father’s nets. The final image of water “holding the last of the light” keeps a trace of what has gone, which makes the absence feel tender rather than bitter.',
        explain: 'This is marked against key features, not against one perfect answer. A teacher should review extended writing.',
        objectives: ['o2', 'o4'],
      },
    ],
    exam: [
      {
        id: 'eng-poetry-ex1', command: 'Analyse', marks: 8, section: 's2', objectives: ['o2'], reviewNote: true,
        prompt: 'Read “The Harbour at Dusk”. How does the poet use language to present a sense of loss? Write about one or two moments in detail.',
        poem: HARBOUR_POEM,
        type: 'extended',
        points: [
          { id: 'p1', text: 'Uses at least one short quotation', marks: 1, accept: [], pattern: '["\u201c]' },
          { id: 'p2', text: 'Names a precise method or word choice', marks: 1, accept: ['metaphor', 'simile', 'personification', 'verb', 'imagery', 'noun', 'adjective', 'sibilance', 'enjambment', 'semantic field'] },
          { id: 'p3', text: 'Explains the effect of a choice', marks: 2, accept: ['suggests', 'implies', 'creates', 'conveys', 'emphasises', 'highlights', 'makes the reader', 'evokes'] },
          { id: 'p4', text: 'Explores loss, absence or memory', marks: 2, accept: ['loss', 'absence', 'absent', 'gone', 'memory', 'past', 'fading', 'disappearing', 'emptiness', 'left behind'] },
          { id: 'p5', text: 'Uses a second quotation or moment', marks: 1, accept: ['also', 'second', 'another', 'later', 'finally', 'the ending', 'the final'] },
          { id: 'p6', text: 'Connects the analysis to the question', marks: 1, accept: ['presents', 'presentation', 'portrays', 'reveals', 'the poet shows'] },
        ],
        model: 'The poet presents loss as something quiet and gradual. The verb “unlocks” turns a lamp into a key, suggesting a brief opening into a closed life, while the simile “worn thin as breath on glass” makes the boats seem ready to disappear. The final image of the water “holding the last of the light” preserves what is going, so loss is felt as tenderness as well as emptiness.',
        guide: 'Choose two moments. Quote precisely, name the choice, explain the effect, then connect it to loss.',
        explain: 'Extended responses are marked against features. A teacher should check the final band.',
      },
      {
        id: 'eng-poetry-ex2', command: 'Compare', marks: 8, section: 's4', objectives: ['o2', 'o3', 'o4'], reviewNote: true,
        prompt: 'Compare how “The Harbour at Dusk” and “City Morning” present people and company.',
        type: 'extended',
        points: [
          { id: 'p1', text: 'Writes about both poems', marks: 2, accept: ['harbour', 'city', 'both', 'whereas', 'in contrast', 'similarly'] },
          { id: 'p2', text: 'Uses evidence from both poems', marks: 2, accept: ['quote', 'line', 'phrase', 'the gulls', 'strangers', 'the lamp', 'the buses'] },
          { id: 'p3', text: 'Makes a comparative point about people or company', marks: 2, accept: ['absence', 'loneliness', 'crowded', 'alone', 'company', 'strangers', 'isolated', 'busy'] },
          { id: 'p4', text: 'Explains a method and its effect', marks: 2, accept: ['suggests', 'implies', 'creates', 'conveys', 'emphasises', 'the list', 'the simile', 'the metaphor', 'enjambment'] },
        ],
        model: 'Both poems explore how a place shapes the way people are present, but they move in opposite directions. The harbour poem empties the scene until only traces remain: the gulls “have gone” and the nets carry “the smell of salt and work” without the father. The city poem fills the same space with “strangers walking into one another’s lives”, using a list that gathers speed. One finds loneliness in absence, the other in crowding, and both suggest that company is not the same as connection.',
        guide: 'Make one argument that covers both poems. Use comparison words throughout, not just at the start.',
        explain: 'A comparison should run through every paragraph. Two long descriptions side by side will not score well.',
      },
      {
        id: 'eng-poetry-ex3', command: 'Explain', marks: 4, section: 's3', objectives: ['o3'],
        prompt: 'How does the poet use structure to shape the ending of “The Harbour at Dusk”?',
        type: 'short',
        points: [
          { id: 'p1', text: 'Refers to the final line or the movement of the poem', marks: 1, accept: ['final line', 'ending', 'last line', 'moves from', 'the poem moves', 'the order'] },
          { id: 'p2', text: 'Quotes or refers to “holding the last of the light”', marks: 1, accept: ['holding the last of the light', 'last of the light', 'the water holds'] },
          { id: 'p3', text: 'Names a structural effect, such as slowing or settling', marks: 1, accept: ['slows', 'settles', 'quiet', 'still', 'calm', 'finality', 'pause', 'short line'] },
          { id: 'p4', text: 'Connects the ending to loss, memory or preservation', marks: 1, accept: ['loss', 'memory', 'preserves', 'keeps', 'holds on', 'fading', 'ending'] },
        ],
        model: 'The poem moves steadily from the sky down to the water, so the final line feels like a settling. “The water holds the last of the light” slows the ending and preserves a trace of what is disappearing, which makes the loss feel gentle rather than violent.',
        guide: 'Describe the movement, then explain what the final image does to the mood.',
        explain: 'A structure answer must say why the order or shape matters.',
      },
    ],
  },

  {
    id: 'eng-descriptive-writing',
    subject: 'english',
    title: 'Descriptive and narrative writing',
    subtitle: 'Craft, structure and control in the writing exam',
    year: 11,
    tier: 'GCSE English Language',
    minutes: 36,
    difficulty: 3,
    objectives: [
      { id: 'o1', text: 'Plan a piece of writing with a clear structure' },
      { id: 'o2', text: 'Use sensory detail and show rather than tell' },
      { id: 'o3', text: 'Vary sentence length and structure for effect' },
      { id: 'o4', text: 'Proofread for accuracy and improve vocabulary choices' },
    ],
    prerequisites: [],
    keyTerms: [
      { term: 'Semantic field', meaning: 'A group of words connected by meaning, such as words of decay.' },
      { term: 'Motif', meaning: 'A repeated image or idea that carries meaning through a text.' },
      { term: 'Cyclical structure', meaning: 'Ending where the writing began, often with a change in meaning.' },
      { term: 'Zoom in', meaning: 'Moving from a wide view to a close detail.' },
    ],
    keyFacts: [
      'Examiners reward crafted writing, not decoration.',
      'A clear structure is worth more than a long list of adjectives.',
      'Vary sentence length: a short sentence after a long one creates emphasis.',
      'Accuracy matters. Errors pull the reader out of the writing.',
    ],
    misconceptions: [
      'Believing more adjectives and adverbs make writing better. Precise nouns and verbs are stronger.',
      'Starting every sentence with “As I…” or “The”.',
      'Using a thesaurus word without knowing its exact meaning.',
      'Writing a story when the task asks for a description.',
    ],
    summary: [
      'Plan five minutes, write for forty, check for five.',
      'Choose a structure: zoom in, zoom out, or a cyclical return.',
      'Show through specific detail and the senses.',
      'Control sentences deliberately: length, order and punctuation.',
    ],
    sections: [
      {
        id: 's1',
        title: 'What strong writing does',
        minutes: 7,
        blocks: [
          {
            type: 'text',
            html: '<p>Examiners look for a clear shape, a controlled voice and precise choices. Decoration is not craft. A well-chosen noun does more than three adjectives stacked in front of it.</p>',
          },
          {
            type: 'list', items: [
              'Structure: a clear beginning, development and ending.',
              'Content: specific, believable detail rather than general statements.',
              'Craft: deliberate vocabulary, imagery and sentence control.',
              'Accuracy: spelling, punctuation and grammar.',
            ],
          },
          {
            type: 'text',
            html: '<p>Compare two openings. “It was a very dark and scary street with lots of old things in it” tells the reader what to feel. “The streetlight stuttered, then failed. Something small moved behind the bins” lets the reader feel it. The second is not longer. It is more specific.</p>',
          },
          {
            type: 'check',
            question: {
              id: 'eng-writing-c1', type: 'mcq', marks: 1,
              prompt: 'Which opening shows rather than tells?',
              options: ['The room was really frightening.', 'I was scared by the room.', 'The door clicked shut behind me, and the key turned.', 'It was a scary room with scary things.'],
              answer: 2,
              explain: 'The sound and the locked door create fear through detail instead of naming the emotion.',
              hint: 'Which one does not use the word “scared” or “frightening”?',
            },
          },
        ],
      },
      {
        id: 's2',
        title: 'Show, don’t tell',
        minutes: 8,
        blocks: [
          {
            type: 'text',
            html: '<p>To show, choose details a camera would catch: objects, sounds, small movements and textures. Leave space for the reader to infer the emotion. Specificity creates atmosphere.</p>',
          },
          {
            type: 'steps',
            title: 'Turn telling into showing',
            problem: 'Show that a market is closing.',
            steps: [
              { do: 'Choose one small scene, not the whole market.', why: 'A single stall holder packing up is more vivid than a general description.' },
              { do: 'Use two senses.', why: 'The smell of cold fish and the clatter of crates.' },
              { do: 'Add one precise movement.', why: 'She folds the cloth corner over the last of the bread.' },
              { do: 'Cut the explanation.', why: 'The reader does not need to be told the day is ending.' },
            ],
            answer: 'The fishmonger folded the cloth over the last of the bread. Ice melted into a thin tide along the counter.',
          },
          {
            type: 'callout', tone: 'misconception', title: 'Not every noun needs an adjective',
            html: '<p>“The cold, grey, wet, sad sea” is weaker than “the grey sea”. Choose the one word that matters most.</p>',
          },
          {
            type: 'check',
            question: {
              id: 'eng-writing-c2', type: 'gap', marks: 1,
              prompt: 'A group of words connected by meaning, such as words of decay, is a semantic ________________.',
              accepts: ['field'],
              explain: 'A semantic field builds a consistent atmosphere without repeating ideas.',
              hint: 'The word is also used for a field of study.',
            },
          },
        ],
      },
      {
        id: 's3',
        title: 'Structure and movement',
        minutes: 8,
        blocks: [
          {
            type: 'text',
            html: '<p>Structure is the order in which the reader receives information. A description can move through space, through time, or through a change in focus. Choose the movement before you write, so the piece does not drift.</p>',
          },
          {
            type: 'list', items: [
              'Zoom in: wide scene, then a person or object, then a detail.',
              'Zoom out: a detail, then the room, then the city.',
              'Cyclical: end with the opening image, now changed by what happened.',
              'Shift in time: begin now, move to a memory, then return.',
            ],
          },
          {
            type: 'text',
            html: '<p>Paragraphing supports structure. A one-line paragraph creates impact. A long paragraph creates immersion. Use punctuation to control pace: a comma, semicolon or dash can hold a moment still.</p>',
          },
          {
            type: 'check',
            question: {
              id: 'eng-writing-c3', type: 'mcq', marks: 1,
              prompt: 'What is cyclical structure?',
              options: ['A story with no ending', 'Ending where you began, often with changed meaning', 'A list of descriptions', 'Writing in the present tense'],
              answer: 1,
              explain: 'A return to the opening image creates closure and allows the meaning to shift.',
              hint: 'Think about a circle.',
            },
          },
        ],
      },
      {
        id: 's4',
        title: 'Sentence control',
        minutes: 7,
        blocks: [
          {
            type: 'text',
            html: '<p>Sentence variety is a craft tool, not a decoration. A long sentence can build detail and then a short one lands the point. Use it deliberately.</p>',
          },
          {
            type: 'text',
            html: '<p>Try this pair: <em>The market emptied slowly, stall by stall, until only a line of crushed cabbage and a single shouting gull remained.</em> <em>Then the lights went out.</em> The short sentence has impact because the previous sentence was long.</p>',
          },
          {
            type: 'list', items: [
              'Vary sentence openings: a verb, an adverbial, a subordinate clause.',
              'Use a semicolon to hold two linked ideas in balance.',
              'Use a dash for a sudden correction or a reveal.',
              'Do not repeat a sentence pattern three times in a row.',
            ],
          },
          {
            type: 'callout', tone: 'exam', title: 'Do not overdo it',
            html: '<p>Show you can control punctuation, but do not use a semicolon in every sentence. The best writing makes the reader forget the technique.</p>',
          },
          {
            type: 'check',
            question: {
              id: 'eng-writing-c4', type: 'short', marks: 2,
              prompt: 'Rewrite this sentence to show rather than tell: “I was nervous when I walked into the exam hall.”',
              points: [
                { id: 'p1', text: 'Uses a physical detail or small action instead of naming nervousness', marks: 1, accept: ['hands', 'shaking', 'clenched', 'sweat', 'heart', 'breath', 'throat', 'fingers', 'trembled', 'tightened'] },
                { id: 'p2', text: 'Writes a complete sentence with a controlled method', marks: 1, accept: ['as i', 'when i', 'my', 'the', 'i could', 'i felt', 'i heard'] },
              ],
              model: 'My thumbs found the edges of my pencil case and pressed until the plastic bent.',
              explain: 'Any specific physical detail that implies nerves can earn the marks. There is no single right sentence.',
              hint: 'What would a camera see you doing?',
            },
          },
        ],
      },
      {
        id: 's5',
        title: 'Planning and checking',
        minutes: 6,
        blocks: [
          {
            type: 'text',
            html: '<p>Five minutes of planning saves ten minutes of confusion. Write five bullet points: opening image, second image, turn, final image, and one sentence you want to make excellent.</p>',
          },
          {
            type: 'list', items: [
              'Know your ending before you begin. It gives the piece direction.',
              'Plan one motif that repeats and changes.',
              'Leave five minutes to check tense, punctuation and spelling.',
              'Read your first and last sentences together. Do they feel like one piece?',
            ],
          },
          {
            type: 'callout', tone: 'tip', title: 'A final read',
            html: '<p>Check every sentence has a subject and a verb. Check full stops, not just commas. A well-controlled short piece beats a long, rushed one.</p>',
          },
          {
            type: 'check',
            question: {
              id: 'eng-writing-c5', type: 'mcq', marks: 1,
              prompt: 'Which is the best plan for a five-minute planning stage?',
              options: ['Write the whole first paragraph', 'List five images including a deliberate ending', 'Copy a story you know', 'Count the words you will write'],
              answer: 1,
              explain: 'A short plan of images and a planned ending gives the writing shape.',
              hint: 'What gives the piece direction before you write?',
            },
          },
        ],
      },
    ],
    flashcards: [
      { id: 'eng-descriptive-writing-f1', front: 'What does “show, don’t tell” mean?', back: 'Give specific sensory detail and let the reader infer the emotion', tag: 'Craft' },
      { id: 'eng-descriptive-writing-f2', front: 'What is a semantic field?', back: 'A group of words connected by meaning', tag: 'Terminology' },
      { id: 'eng-descriptive-writing-f3', front: 'What is cyclical structure?', back: 'Ending where you began, with the meaning changed', tag: 'Structure' },
      { id: 'eng-descriptive-writing-f4', front: 'Why vary sentence length?', back: 'To control pace and create emphasis', tag: 'Craft' },
      { id: 'eng-descriptive-writing-f5', front: 'What should a five-minute plan include?', back: 'Key images, a turn and a deliberate ending', tag: 'Planning' },
      { id: 'eng-descriptive-writing-f6', front: 'What four areas do examiners reward?', back: 'Structure, content, craft and accuracy', tag: 'Exam technique' },
    ],
    skillsCheck: [
      {
        id: 'eng-writing-sk1', type: 'mcq', marks: 1, section: 's2',
        prompt: 'Which sentence shows rather than tells?',
        options: ['The alley was terrifying.', 'I felt scared in the alley.', 'The alley smelled of wet cardboard and something older.', 'The alley was dark and scary and frightening.'],
        answer: 2,
        explain: 'Specific sensory detail creates atmosphere without naming the emotion.',
        objectives: ['o2'],
      },
      {
        id: 'eng-writing-sk2', type: 'gap', marks: 1, section: 's3',
        prompt: 'Ending where the writing began, with the meaning changed, is called a ________________ structure.',
        accepts: ['cyclical', 'circular'],
        explain: 'A cyclical structure creates closure and change.',
        objectives: ['o1'],
      },
      {
        id: 'eng-writing-sk3', type: 'mcq', marks: 1, section: 's4',
        prompt: 'Why place a short sentence after a long one?',
        options: ['To save words', 'To create emphasis and change the pace', 'To make it rhyme', 'To avoid punctuation'],
        answer: 1,
        explain: 'The contrast makes the short sentence land with more force.',
        objectives: ['o3'],
      },
      {
        id: 'eng-writing-sk4', type: 'short', marks: 2, section: 's4',
        prompt: 'Improve this sentence without adding more adjectives: “The old shop was very dark inside and it smelled bad.”',
        points: [
          { id: 'p1', text: 'Uses a specific noun or verb instead of vague description', marks: 1, accept: ['dust', 'damp', 'cardboard', 'shelves', 'counter', 'stale', 'must', 'wood', 'flour', 'damp', 'candle', 'paint', 'sacks'] },
          { id: 'p2', text: 'Keeps a complete, controlled sentence', marks: 1, accept: ['the shop', 'inside', 'smelled', 'smelt', 'stood', 'the shelves', 'i stepped', 'i stood'] },
        ],
        model: 'Inside the shop, the shelves smelled of damp cardboard and old flour.',
        explain: 'Specific nouns and verbs create atmosphere more effectively than stacked adjectives.',
        objectives: ['o3'],
      },
      {
        id: 'eng-writing-sk5', type: 'extended', marks: 6, section: 's3',
        prompt: 'Describe a place that is about to close for the night. Write one paragraph.',
        points: [
          { id: 'p1', text: 'Uses sensory detail beyond sight', marks: 1, accept: ['smell', 'smelled', 'smelt', 'sound', 'heard', 'taste', 'touch', 'cold', 'damp', 'sticky', 'silent', 'echo'] },
          { id: 'p2', text: 'Uses a specific object or small action', marks: 1, accept: ['counter', 'chair', 'cloth', 'key', 'door', 'light', 'till', 'crate', 'floor', 'turned', 'folded', 'stacked', 'wiped'] },
          { id: 'p3', text: 'Varies sentence length or opening', marks: 1, accept: ['then', 'inside', 'outside', 'after', 'one', 'the', 'a', 'beyond', 'above', 'for a moment', 'at last'] },
          { id: 'p4', text: 'Uses a precise verb instead of a vague one', marks: 1, accept: ['flickered', 'stuttered', 'clicked', 'creaked', 'settled', 'shuffled', 'rumbled', 'dripped', 'folded', 'turned', 'echoed'] },
          { id: 'p5', text: 'Builds a consistent atmosphere', marks: 1, accept: ['quiet', 'empty', 'tired', 'damp', 'cold', 'shadow', 'closing', 'ending', 'night', 'dark'] },
          { id: 'p6', text: 'Ends on a deliberate detail or image', marks: 1, accept: ['last', 'finally', 'at last', 'then', 'only', 'one last', 'the door', 'the light'] },
        ],
        model: 'The chairs went up on the tables one by one, legs in the air. Behind the counter, the till clicked and sighed. A woman in a grey apron wiped the same square of counter three times, then stopped, as if she had forgotten why. Outside, the streetlight stuttered. She turned the sign to CLOSED and stood for a moment in the sudden quiet.',
        explain: 'Extended writing is marked against key features. Try to include at least four of the six.',
        objectives: ['o1', 'o2', 'o3'],
      },
      {
        id: 'eng-writing-sk6', type: 'mcq', marks: 1, section: 's5',
        prompt: 'What is the best use of the last five minutes of a writing exam?',
        options: ['Start a new paragraph', 'Check the plan again', 'Proofread for punctuation, tense and spelling', 'Add more adjectives'],
        answer: 2,
        explain: 'Accuracy is rewarded. Proofreading catches errors that cost marks.',
        objectives: ['o4'],
      },
    ],
    exam: [
      {
        id: 'eng-writing-ex1', command: 'Write', marks: 8, section: 's3', objectives: ['o1', 'o2', 'o3'], reviewNote: true,
        prompt: 'Describe a busy market as it opens. Write about 200 words. You will be marked on structure, content, craft and accuracy.',
        type: 'extended',
        points: [
          { id: 'p1', text: 'Uses sensory detail beyond sight', marks: 1, accept: ['smell', 'smelled', 'smelt', 'sound', 'heard', 'noise', 'taste', 'cold', 'damp', 'echo', 'shout'] },
          { id: 'p2', text: 'Moves through a clear structure', marks: 1, accept: ['first', 'then', 'while', 'above', 'beyond', 'at the edge', 'in the middle', 'later', 'finally'] },
          { id: 'p3', text: 'Uses precise, varied vocabulary', marks: 1, accept: ['folded', 'stacked', 'thumbed', 'torn', 'crates', 'tarpaulin', 'awnings', 'barrows', 'scales', 'sacks'] },
          { id: 'p4', text: 'Varies sentence length or structure', marks: 1, accept: ['then', 'but', 'until', 'as', 'when', 'one', 'only', 'and yet'] },
          { id: 'p5', text: 'Builds atmosphere consistently', marks: 1, accept: ['busy', 'noise', 'noisy', 'chaos', 'colour', 'crowded', 'bright', 'warm', 'cold', 'alive'] },
          { id: 'p6', text: 'Shows a small human detail', marks: 1, accept: ['hands', 'face', 'voice', 'shouted', 'laughed', 'child', 'woman', 'man', 'vendor', 'trader'] },
          { id: 'p7', text: 'Uses a deliberate ending', marks: 1, accept: ['last', 'finally', 'at last', 'then', 'one last', 'by eight', 'by nine'] },
          { id: 'p8', text: 'Writes with control and accuracy overall', marks: 1, accept: ['the', 'and', 'as', 'when', 'where', 'which'] },
        ],
        model: 'By six the market is still half asleep. A van reverses, beeping, and a man in a hooded coat lowers the tailgate as if he has done it a thousand times. Crates of oranges appear on the pavement, bright as traffic lights. Somewhere behind them, a radio argues with itself. Then the tarpaulins come off, one by one, and the market begins to breathe.',
        guide: 'Plan before you write. Choose one movement through the market and end on a deliberate image.',
        explain: 'This is marked against features, not against one model answer. Your own structure and detail can score full marks.',
      },
      {
        id: 'eng-writing-ex2', command: 'Write', marks: 8, section: 's4', objectives: ['o2', 'o3'], reviewNote: true,
        prompt: 'Write the opening of a story about someone returning to a place they used to know. Write about 200 words.',
        type: 'extended',
        points: [
          { id: 'p1', text: 'Establishes a clear setting and situation', marks: 1, accept: ['i', 'the', 'when', 'outside', 'door', 'street', 'house', 'school'] },
          { id: 'p2', text: 'Uses a specific detail or object', marks: 1, accept: ['key', 'door', 'window', 'wall', 'garden', 'gate', 'step', 'paint', 'sign', 'lock'] },
          { id: 'p3', text: 'Shows rather than tells emotion', marks: 1, accept: ['hands', 'breath', 'throat', 'heart', 'fingers', 'stopped', 'paused', 'could not', 'trembled'] },
          { id: 'p4', text: 'Uses a structural shift (time, place or memory)', marks: 1, accept: ['remembered', 'memory', 'used to', 'years', 'once', 'before', 'then', 'now'] },
          { id: 'p5', text: 'Varies sentence length or opening', marks: 1, accept: ['then', 'when', 'inside', 'behind', 'for a moment', 'nothing'] },
          { id: 'p6', text: 'Uses a controlled motif or image', marks: 1, accept: ['light', 'door', 'dust', 'silence', 'echo', 'shadow', 'cold', 'smell'] },
          { id: 'p7', text: 'Creates a sense of change or return', marks: 1, accept: ['changed', 'different', 'same', 'smaller', 'quieter', 'older', 'returned', 'again'] },
          { id: 'p8', text: 'Writes with control and accuracy overall', marks: 1, accept: ['the', 'and', 'as', 'when', 'where', 'which'] },
        ],
        model: 'The gate still stuck. I had to lift it with my hip, the way I used to, and for a second I was fourteen again, late for dinner. The path was shorter than I remembered. The apple tree had gone. In its place, a square of concrete and a wheelie bin with someone else’s number on it. I stood with my key in my hand and did not put it in the lock.',
        guide: 'Start in the present, let one detail trigger a memory, then return to the present changed.',
        explain: 'A clear structure and a controlled return will score more than a plot twist that arrives too late.',
      },
    ],
  },
];
