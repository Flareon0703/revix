/** Geography: river landscapes. */

export const geographyTopics = [
  {
    id: 'geo-rivers',
    subject: 'geography',
    title: 'River landscapes',
    subtitle: 'Processes, landforms, flooding and management',
    year: 10,
    tier: 'GCSE Geography',
    minutes: 36,
    difficulty: 3,
    objectives: [
      { id: 'o1', text: 'Use drainage basin vocabulary accurately' },
      { id: 'o2', text: 'Explain erosion, transportation and deposition processes' },
      { id: 'o3', text: 'Explain the formation of waterfalls, meanders and oxbow lakes' },
      { id: 'o4', text: 'Interpret a storm hydrograph and explain flood risk' },
      { id: 'o5', text: 'Compare hard and soft flood management strategies' },
    ],
    prerequisites: [],
    keyTerms: [
      { term: 'Watershed', meaning: 'The boundary between two drainage basins. Rain falling on either side flows to different rivers.' },
      { term: 'Discharge', meaning: 'The volume of water passing a point per second, measured in cubic metres per second (cumecs).' },
      { term: 'Hydraulic action', meaning: 'The force of water forcing air into cracks in a rock.' },
      { term: 'Abrasion', meaning: 'Rocks carried by the river scrape and wear away the channel bed and banks.' },
      { term: 'Hydrograph', meaning: 'A graph showing how river discharge responds to rainfall over time.' },
    ],
    keyFacts: [
      'The long profile is steep in the upper course and gentle in the lower course.',
      'Waterfalls form where a band of resistant rock lies over softer rock.',
      'Meanders form where lateral erosion and deposition create a corkscrew flow.',
      'Urbanisation increases flood risk by reducing infiltration and speeding up runoff.',
    ],
    misconceptions: [
      'Saying rivers only erode in the upper course. Erosion, transport and deposition happen throughout, but their balance changes.',
      'Thinking meanders form because the river “wants” to turn. The corkscrew flow and differential erosion cause them.',
      'Saying hard engineering removes flood risk. It reduces risk in one place and can increase it downstream.',
    ],
    summary: [
      'A drainage basin is a system with inputs, stores, flows and outputs.',
      'Erosion widens and deepens; deposition builds landforms where the river slows.',
      'Waterfalls, meanders and oxbow lakes each follow a sequence of processes.',
      'Flood management involves trade-offs between cost, environment and protection.',
    ],
    sections: [
      {
        id: 's1',
        title: 'The drainage basin',
        minutes: 7,
        blocks: [
          {
            type: 'text',
            html: '<p>A drainage basin is the area of land drained by a river and its tributaries. It is an open system: water enters as precipitation, is stored in the soil, vegetation and channel, flows through the basin, and leaves at the river mouth.</p>',
          },
          {
            type: 'list', items: [
              'Source: where the river begins.',
              'Tributary: a smaller river joining the main channel.',
              'Confluence: the point where two rivers meet.',
              'Watershed: the boundary between two basins.',
              'Mouth: where the river enters the sea or a lake.',
            ],
          },
          { type: 'formula', label: 'Discharge', body: 'discharge = cross-sectional area × velocity', note: 'Measured in cumecs (m³/s).' },
          {
            type: 'check',
            question: {
              id: 'geo-river-c1', type: 'gap', marks: 1,
              prompt: 'The boundary between two drainage basins is called the ________________.',
              accepts: ['watershed', 'divide'],
              explain: 'Rain on one side flows to one basin, and rain on the other side flows to another.',
              hint: 'It marks the edge of the basin.',
            },
          },
        ],
      },
      {
        id: 's2',
        title: 'Erosion, transport and deposition',
        minutes: 9,
        blocks: [
          {
            type: 'text',
            html: '<p>Rivers shape the landscape through three groups of processes.</p>',
          },
          {
            type: 'list', items: [
              'Hydraulic action: the force of water compresses air in cracks, weakens rock and can cause it to break away.',
              'Abrasion: material carried by the river scrapes the bed and banks like sandpaper.',
              'Attrition: stones collide and become smaller and rounder.',
              'Solution: soluble rock such as limestone dissolves in the water.',
            ],
          },
          {
            type: 'text',
            html: '<p>Transport happens in four ways: <strong>traction</strong> (rolling large stones), <strong>saltation</strong> (bouncing smaller stones), <strong>suspension</strong> (fine particles carried in the water) and <strong>solution</strong> (dissolved material). Deposition happens when the river loses energy, often on the inside of a bend or where the gradient flattens.</p>',
          },
          {
            type: 'callout', tone: 'misconception', title: 'Attrition vs abrasion',
            html: '<p>Attrition is stones wearing each other down. Abrasion is stones wearing down the river bed and banks. Exam questions often use both.</p>',
          },
          {
            type: 'check',
            question: {
              id: 'geo-river-c2', type: 'mcq', marks: 1,
              prompt: 'Which process describes stones colliding and becoming rounder?',
              options: ['Hydraulic action', 'Abrasion', 'Attrition', 'Solution'],
              answer: 2,
              explain: 'Attrition is the collision of stones against each other.',
              hint: 'Think about stones hitting stones, not the bed.',
            },
          },
        ],
      },
      {
        id: 's3',
        title: 'Waterfalls and gorges',
        minutes: 8,
        blocks: [
          {
            type: 'text',
            html: '<p>A waterfall forms where a band of resistant rock lies over softer rock. The sequence is worth learning as a chain.</p>',
          },
          {
            type: 'steps',
            title: 'The formation chain',
            problem: 'Explain how a waterfall forms.',
            steps: [
              { do: 'The softer rock is eroded faster than the resistant rock.', why: 'Abrasion and hydraulic action remove the weaker layer.' },
              { do: 'An overhang of resistant rock is left unsupported.', why: 'The softer rock beneath is worn away.' },
              { do: 'The overhang collapses under its own weight.', why: 'Gravity pulls the unsupported block down.' },
              { do: 'The process repeats and the waterfall retreats upstream.', why: 'A steep-sided gorge is left behind.' },
            ],
            answer: 'Undercutting → collapse → retreat → gorge.',
          },
          { type: 'diagram', id: 'waterfall', caption: 'Resistant rock over softer rock; the plunge pool deepens by hydraulic action and abrasion.' },
          {
            type: 'check',
            question: {
              id: 'geo-river-c3', type: 'short', marks: 3,
              prompt: 'Explain the sequence that forms a gorge below a waterfall.',
              points: [
                { id: 'p1', text: 'Softer rock is eroded faster, leaving an overhang', marks: 1, accept: ['softer rock eroded faster', 'overhang', 'undercutting', 'hard rock over soft rock'] },
                { id: 'p2', text: 'The overhang collapses', marks: 1, accept: ['overhang collapses', 'rock falls', 'collapse', 'gravity pulls it down'] },
                { id: 'p3', text: 'The waterfall retreats upstream, leaving a steep-sided gorge', marks: 1, accept: ['waterfall retreats', 'retreats upstream', 'gorge', 'steep sided valley', 'leaves a gorge'] },
              ],
              model: 'Softer rock below the waterfall is eroded faster, leaving an overhang of resistant rock. The overhang collapses and the waterfall retreats upstream. Repeated collapse leaves a steep-sided gorge.',
              explain: 'A sequence answer needs the order: erosion, collapse, retreat, gorge.',
              hint: 'Use “softer rock”, “collapse” and “retreat”.',
            },
          },
        ],
      },
      {
        id: 's4',
        title: 'Meanders, oxbow lakes and flooding',
        minutes: 8,
        blocks: [
          {
            type: 'text',
            html: '<p>A <strong>meander</strong> is a bend in a river. In the middle and lower course, the river flows in a corkscrew pattern. The fastest flow is on the outside of the bend, where erosion creates a river cliff. The slowest flow is on the inside, where deposition creates a slip-off slope.</p>',
          },
          {
            type: 'text',
            html: '<p>Over time, further erosion narrows the neck of a meander. When the river breaks through during a flood, it takes the straighter route. The old bend is left as an <strong>oxbow lake</strong> and gradually fills with sediment and vegetation.</p>',
          },
          {
            type: 'text',
            html: '<p>Flooding is part of a river’s natural behaviour. Physical causes include intense rainfall, impermeable rock, steep slopes and saturated soil. Human causes include urbanisation, deforestation and building on floodplains, all of which reduce infiltration and increase surface runoff.</p>',
          },
          { type: 'diagram', id: 'hydrograph', caption: 'A storm hydrograph. A short lag time and a high peak show a rapid response to rainfall.' },
          {
            type: 'check',
            question: {
              id: 'geo-river-c4', type: 'mcq', marks: 1,
              prompt: 'Where does erosion create a river cliff in a meander?',
              options: ['On the inside of the bend', 'On the outside of the bend', 'In the middle of the channel', 'At the source'],
              answer: 1,
              explain: 'Faster flow on the outside of the bend causes lateral erosion, undercutting the bank.',
              hint: 'Fastest flow is on the outside.',
            },
          },
        ],
      },
      {
        id: 's5',
        title: 'Managing flood risk',
        minutes: 7,
        blocks: [
          {
            type: 'text',
            html: '<p>Flood management aims to reduce risk, but every strategy has costs and trade-offs.</p>',
          },
          {
            type: 'list', items: [
              'Dams: store water and reduce peak discharge, but flood land upstream and interrupt sediment movement.',
              'Embankments: raise the channel sides to hold more water, but can increase flood risk downstream and fail in extreme floods.',
              'Flood walls: protect valuable urban land, but are expensive and visually intrusive.',
              'River restoration: reconnects the river with its floodplain, creating habitat and storing water, but needs large areas of land.',
              'Flood warnings and planning: cheap and effective, but rely on people acting and receiving information.',
            ],
          },
          {
            type: 'callout', tone: 'exam', title: 'Evaluate means both sides',
            html: '<p>For an evaluate question, give one advantage, one disadvantage, then a judgement about which matters more in the specific place. Do not simply list strategies.</p>',
          },
          {
            type: 'check',
            question: {
              id: 'geo-river-c5', type: 'short', marks: 2,
              prompt: 'Explain one disadvantage of building a dam to manage a river.',
              points: [
                { id: 'p1', text: 'Land upstream is flooded', marks: 1, accept: ['floods land upstream', 'valley flooded', 'land is flooded', 'people displaced', 'habitats lost'] },
                { id: 'p2', text: 'Sediment is trapped or downstream erosion/coastal effects increase', marks: 1, accept: ['traps sediment', 'sediment is trapped', 'less sediment downstream', 'downstream erosion', 'coastal erosion'] },
              ],
              model: 'A dam creates a reservoir that floods the valley upstream, which can destroy habitats and force people to move. It also traps sediment, so downstream areas may experience more erosion.',
              explain: 'A disadvantage must be explained, not just named.',
              hint: 'Think upstream land and downstream sediment.',
            },
          },
        ],
      },
    ],
    flashcards: [
      { id: 'geo-rivers-f1', front: 'What is a watershed?', back: 'The boundary between two drainage basins', tag: 'Vocabulary' },
      { id: 'geo-rivers-f2', front: 'What is discharge?', back: 'The volume of water passing a point per second (cumecs)', tag: 'Vocabulary' },
      { id: 'geo-rivers-f3', front: 'How does a waterfall form?', back: 'Softer rock erodes faster, the overhang collapses, the waterfall retreats upstream', tag: 'Landforms' },
      { id: 'geo-rivers-f4', front: 'Where does deposition happen in a meander?', back: 'On the inside of the bend, forming a slip-off slope', tag: 'Landforms' },
      { id: 'geo-rivers-f5', front: 'What does a short lag time mean on a hydrograph?', back: 'The river responds quickly to rainfall, increasing flood risk', tag: 'Flooding' },
      { id: 'geo-rivers-f6', front: 'Give one cause of increased flood risk in cities', back: 'Impermeable surfaces reduce infiltration and increase surface runoff', tag: 'Flooding' },
    ],
    skillsCheck: [
      {
        id: 'geo-river-sk1', type: 'mcq', marks: 1, section: 's2',
        prompt: 'Which type of erosion is described as rocks scraping the river bed like sandpaper?',
        options: ['Hydraulic action', 'Attrition', 'Abrasion', 'Solution'],
        answer: 2,
        explain: 'Abrasion is the wearing away of the bed and banks by material carried by the river.',
        objectives: ['o2'],
      },
      {
        id: 'geo-river-sk2', type: 'gap', marks: 1, section: 's1',
        prompt: 'Discharge is measured in cubic metres per second, also called ________________.',
        accepts: ['cumecs', 'cumec'],
        explain: 'One cumec is one cubic metre per second.',
        objectives: ['o1'],
      },
      {
        id: 'geo-river-sk3', type: 'short', marks: 4, section: 's3',
        prompt: 'Explain how a waterfall forms and retreats upstream.',
        points: [
          { id: 'p1', text: 'Resistant rock lies over softer rock', marks: 1, accept: ['hard rock over soft', 'resistant rock over softer', 'band of hard rock', 'soft rock underneath'] },
          { id: 'p2', text: 'The softer rock is eroded faster, leaving an overhang', marks: 1, accept: ['softer rock eroded faster', 'undercutting', 'overhang', 'plunge pool'] },
          { id: 'p3', text: 'The overhang collapses', marks: 1, accept: ['overhang collapses', 'rock collapses', 'fall of rock', 'gravity'] },
          { id: 'p4', text: 'The waterfall retreats upstream and leaves a gorge', marks: 1, accept: ['retreats upstream', 'retreat', 'gorge', 'leaves a steep sided valley'] },
        ],
        model: 'A band of resistant rock lies over softer rock. The softer rock is eroded by abrasion and hydraulic action, leaving an overhang. The overhang becomes unsupported and collapses. The waterfall retreats upstream and leaves a steep-sided gorge.',
        explain: 'Four marks follow the sequence: harder rock, faster erosion, collapse, retreat.',
        objectives: ['o3'],
      },
      {
        id: 'geo-river-sk4', type: 'numeric', marks: 1, section: 's1',
        prompt: 'A river has a cross-sectional area of 12 m² and a velocity of 1.5 m/s. Calculate the discharge in m³/s.',
        answer: 18, tolerance: 0.05, unit: 'm³/s',
        explain: 'Discharge = area × velocity = 12 × 1.5 = 18 m³/s.',
        objectives: ['o1'],
      },
      {
        id: 'geo-river-sk5', type: 'short', marks: 2, section: 's4',
        prompt: 'Explain why a storm hydrograph for an urban area has a shorter lag time than one for a rural area.',
        points: [
          { id: 'p1', text: 'Impermeable surfaces reduce infiltration', marks: 1, accept: ['impermeable surfaces', 'concrete', 'tarmac', 'less infiltration', 'no infiltration', 'reduced infiltration'] },
          { id: 'p2', text: 'More surface runoff reaches the river quickly', marks: 1, accept: ['more surface runoff', 'faster runoff', 'water reaches the river quickly', 'drains quickly'] },
        ],
        model: 'Urban areas have impermeable surfaces such as tarmac and concrete, so less rainwater infiltrates the ground. More water flows over the surface and reaches the river quickly, which shortens the lag time.',
        explain: 'Link the surface to infiltration, then to runoff speed.',
        objectives: ['o4'],
      },
      {
        id: 'geo-river-sk6', type: 'short', marks: 3, section: 's5',
        prompt: 'Evaluate one hard engineering strategy for managing flood risk.',
        points: [
          { id: 'p1', text: 'Names a strategy and its purpose', marks: 1, accept: ['dam', 'embankment', 'flood wall', 'barrier', 'storage reservoir', 'channel straightening', 'levee'] },
          { id: 'p2', text: 'Gives a benefit', marks: 1, accept: ['reduces flood risk', 'stores water', 'protects homes', 'reduces peak discharge', 'protects towns', 'prevents flooding'] },
          { id: 'p3', text: 'Gives a cost, limitation or downside', marks: 1, accept: ['expensive', 'cost', 'floods land upstream', 'displaces people', 'can fail', 'visual impact', 'increases risk downstream', 'damages habitats'] },
        ],
        model: 'Dams store water and reduce peak discharge, which protects towns downstream. However, they are expensive and create a reservoir that floods land upstream, displacing people and destroying habitats.',
        explain: 'A judgement should show both sides. Name the strategy, then a benefit and a cost.',
        objectives: ['o5'],
      },
    ],
    exam: [
      {
        id: 'geo-river-ex1', command: 'Explain', marks: 4, section: 's4', objectives: ['o3'],
        prompt: 'Explain how an oxbow lake forms.',
        type: 'short',
        points: [
          { id: 'p1', text: 'Erosion on the outside of a meander narrows the neck', marks: 1, accept: ['erosion on the outside', 'river cliff', 'lateral erosion', 'narrows the neck', 'neck becomes narrow'] },
          { id: 'p2', text: 'During a flood the river takes the straighter route', marks: 1, accept: ['flood', 'straight route', 'breaks through', 'shortcut', 'takes a new course'] },
          { id: 'p3', text: 'The old meander is cut off', marks: 1, accept: ['cut off', 'isolated', 'abandoned', 'separated from the river'] },
          { id: 'p4', text: 'Deposition and vegetation fill the old bend', marks: 1, accept: ['deposition', 'sediment', 'fills with mud', 'vegetation grows', 'silts up'] },
        ],
        model: 'Erosion on the outside of a meander narrows the neck between two bends. During a flood, the river breaks through the neck and takes the straighter route. The old bend is cut off and becomes an oxbow lake. Deposition and vegetation gradually fill it.',
        guide: 'Sequence the answer: meander, erosion, breakthrough, cut-off, deposition.',
        explain: 'Each stage earns one mark. Keep the events in the correct order.',
      },
      {
        id: 'geo-river-ex2', command: 'Evaluate', marks: 6, section: 's5', objectives: ['o5'],
        prompt: 'A town on a floodplain is considering either a dam upstream or restoring the river to its natural floodplain. Evaluate both options.',
        type: 'short',
        points: [
          { id: 'p1', text: 'Dam stores water and reduces peak discharge', marks: 1, accept: ['stores water', 'reduces peak discharge', 'reduces flood risk', 'controls flow'] },
          { id: 'p2', text: 'Dam is expensive or floods land upstream', marks: 1, accept: ['expensive', 'cost', 'floods land upstream', 'reservoir', 'displaces people', 'habitat loss'] },
          { id: 'p3', text: 'Restoration creates storage on the floodplain', marks: 1, accept: ['floodplain storage', 'stores water on the floodplain', 'reconnects the river', 'creates wetland'] },
          { id: 'p4', text: 'Restoration creates habitats or reduces cost', marks: 1, accept: ['habitat', 'biodiversity', 'wildlife', 'cheaper', 'low cost', 'recreation'] },
          { id: 'p5', text: 'Restoration needs land and may not protect all areas', marks: 1, accept: ['needs land', 'takes land', 'land is limited', 'cannot protect everywhere', 'not suitable in towns', 'requires space'] },
          { id: 'p6', text: 'Makes a clear judgement for this town', marks: 1, accept: ['judgement', 'overall', 'best option', 'should choose', 'better choice', 'most suitable', 'depends on'] },
        ],
        model: 'A dam would store water and reduce peak discharge, giving strong protection to the town. It is expensive and floods land upstream, which displaces people and destroys habitat. Restoring the floodplain is cheaper, creates wetland habitat and stores water naturally, but it needs a large area of land, which a town may not have. For a town with little spare land, a dam may protect more houses, but the environmental cost means a combination of restoration upstream and flood warnings might be the better choice.',
        guide: 'Cover both options, then judge for the specific place. A balanced answer is not the same as an undecided one.',
        explain: 'Six marks: two for each option and two for the judgement and support.',
      },
      {
        id: 'geo-river-ex3', command: 'Interpret', marks: 3, section: 's4', objectives: ['o4'],
        prompt: 'A hydrograph shows rainfall for 2 hours, a peak discharge after 3 hours and a rapid fall. Explain two reasons why this catchment responds quickly to rainfall.',
        type: 'short',
        points: [
          { id: 'p1', text: 'Impermeable rock or urban surfaces reduce infiltration', marks: 1, accept: ['impermeable rock', 'impermeable surface', 'urban', 'concrete', 'less infiltration', 'reduced infiltration'] },
          { id: 'p2', text: 'Steep slopes increase surface runoff', marks: 1, accept: ['steep slopes', 'steep gradient', 'fast runoff', 'increases runoff'] },
          { id: 'p3', text: 'Saturated soil or lack of vegetation reduces storage', marks: 1, accept: ['saturated soil', 'already wet', 'little vegetation', 'deforestation', 'less interception', 'reduces storage'] },
        ],
        model: 'The catchment may have impermeable rock or urban surfaces, so little water infiltrates and most flows over the surface. Steep slopes also increase the speed of surface runoff. Both make water reach the channel quickly, producing a short lag time and a high peak.',
        guide: 'Give two distinct reasons and link each to faster runoff.',
        explain: 'Any two valid physical or human reasons are accepted, provided they explain speed.',
      },
    ],
  },
];
