/** Biology topics: cells, photosynthesis and enzymes. */

export const biologyTopics = [
  {
    id: 'bio-cells',
    subject: 'biology',
    title: 'Cell biology',
    subtitle: 'Cell structure, specialisation and magnification',
    year: 10,
    tier: 'Combined and Triple',
    minutes: 34,
    difficulty: 2,
    objectives: [
      { id: 'o1', text: 'Describe the structures in animal and plant cells and their functions' },
      { id: 'o2', text: 'Explain how specialised cells are adapted to their jobs' },
      { id: 'o3', text: 'Compare plant and animal cells' },
      { id: 'o4', text: 'Use the magnification equation' },
    ],
    prerequisites: [],
    keyTerms: [
      { term: 'Eukaryote', meaning: 'A cell with a nucleus and membrane-bound organelles, such as plant, animal and fungal cells.' },
      { term: 'Prokaryote', meaning: 'A cell with no nucleus, such as a bacterium.' },
      { term: 'Organelle', meaning: 'A structure inside a cell with a specific job, such as a mitochondrion.' },
      { term: 'Differentiation', meaning: 'The process by which a cell becomes specialised for a particular function.' },
      { term: 'Magnification', meaning: 'How many times larger an image is than the object.' },
    ],
    keyFacts: [
      'Both plant and animal cells have a cell membrane, cytoplasm, nucleus, mitochondria and ribosomes.',
      'Plant cells also have a cell wall made of cellulose, chloroplasts and a permanent vacuole.',
      'Red blood cells have no nucleus and are packed with haemoglobin.',
      'Magnification = image size ÷ actual size.',
    ],
    misconceptions: [
      'Saying plant cells have a nucleus but animal cells do not. Both are eukaryotes and both have a nucleus.',
      'Thinking chloroplasts are for support. They contain chlorophyll and carry out photosynthesis.',
      'Confusing the cell wall with the cell membrane. The wall is a rigid outer layer; the membrane controls what enters and leaves.',
    ],
    summary: [
      'Organelles are the cell’s equipment: nucleus controls, mitochondria release energy, ribosomes build protein.',
      'Plant cells have three extra structures: cell wall, chloroplasts and a permanent vacuole.',
      'Specialised cells have shapes and features that make their job more efficient.',
      'Magnification calculations need the image and actual sizes in the same unit.',
    ],
    sections: [
      {
        id: 's1',
        title: 'Seeing cells',
        minutes: 6,
        blocks: [
          {
            type: 'text',
            html: '<p>Cells are mostly too small to see with the naked eye. A light microscope can magnify up to about ×1000, which is enough to see the nucleus and chloroplasts. An electron microscope uses electrons instead of light and can magnify much further, revealing the internal structure of organelles.</p>',
          },
          { type: 'formula', label: 'Magnification', body: 'magnification = image size ÷ actual size', note: 'Convert both lengths to the same unit before dividing.' },
          {
            type: 'steps',
            title: 'Worked example',
            problem: 'A cell is 0.05 mm across. In a photograph it is 30 mm across. What is the magnification?',
            steps: [
              { do: 'Check the units.', why: 'Both are in millimetres, so no conversion is needed.' },
              { do: 'Divide image size by actual size.', why: '30 ÷ 0.05 = 600.' },
              { do: 'Write the answer as a magnification.', why: '×600. Magnification has no unit.' },
            ],
            answer: '×600',
            practice: { prompt: 'An image is 40 mm and the actual object is 0.02 mm. What is the magnification?', answer: 2000, tolerance: 0.01, mode: 'numeric', solution: '40 ÷ 0.02 = ×2000.' },
          },
          {
            type: 'callout', tone: 'tip', title: 'Unit trap',
            html: '<p>Exam questions often give the image in millimetres and the actual size in micrometres. Convert first: 1 mm = 1000 µm.</p>',
          },
        ],
      },
      {
        id: 's2',
        title: 'Inside a cell',
        minutes: 9,
        blocks: [
          {
            type: 'text',
            html: '<p>Both animal and plant cells are <strong>eukaryotic</strong>. They share the same basic equipment:</p><ul><li>The <strong>nucleus</strong> holds the genetic material and controls the cell.</li><li>The <strong>cytoplasm</strong> is where most reactions happen.</li><li>The <strong>cell membrane</strong> controls what enters and leaves.</li><li><strong>Mitochondria</strong> are the site of aerobic respiration and release energy.</li><li><strong>Ribosomes</strong> build proteins.</li></ul>',
          },
          {
            type: 'text',
            html: '<p>Plant cells have three additional structures. The <strong>cell wall</strong> is made of cellulose and gives support. <strong>Chloroplasts</strong> contain chlorophyll and absorb light for photosynthesis. A <strong>permanent vacuole</strong> stores cell sap and helps keep the cell firm.</p>',
          },
          {
            type: 'diagram', id: 'plant-cell', caption: 'A plant cell. Select the correct name for each marked structure.',
            hotspots: [
              { x: 47, y: 39, r: 7, label: 'A', options: ['Nucleus', 'Chloroplast', 'Vacuole'], answer: 0 },
              { x: 68, y: 63, r: 7, label: 'B', options: ['Cell wall', 'Cell membrane', 'Mitochondrion'], answer: 0 },
              { x: 36, y: 68, r: 5.5, label: 'C', options: ['Chloroplast', 'Ribosome', 'Nucleus'], answer: 0 },
              { x: 55, y: 26, r: 5.5, label: 'D', options: ['Cell membrane', 'Cell wall', 'Cytoplasm'], answer: 0 },
            ],
          },
          {
            type: 'check',
            question: {
              id: 'bio-cells-c1', type: 'mcq', marks: 1,
              prompt: 'Which organelle releases energy through aerobic respiration?',
              options: ['Nucleus', 'Ribosome', 'Mitochondrion', 'Chloroplast'],
              answer: 2,
              explain: 'Mitochondria are the site of aerobic respiration, where glucose is broken down to release energy.',
              hint: 'It is sometimes called the powerhouse of the cell.',
            },
          },
        ],
      },
      {
        id: 's3',
        title: 'Specialised cells',
        minutes: 8,
        blocks: [
          {
            type: 'text',
            html: '<p>Most cells become specialised during development. Their shape and features make one particular job more efficient. This is called <strong>differentiation</strong>.</p>',
          },
          {
            type: 'list', items: [
              'Red blood cells are packed with haemoglobin, which carries oxygen. They have no nucleus, which makes more room.',
              'Nerve cells are long so they can carry electrical impulses over distance.',
              'Root hair cells have a long, thin extension that increases the surface area for absorbing water and mineral ions.',
              'Sperm cells have a tail for swimming and many mitochondria to supply the energy.',
              'Palisade mesophyll cells are packed with chloroplasts near the top of the leaf for photosynthesis.',
            ],
          },
          {
            type: 'callout', tone: 'misconception', title: 'Structure follows function',
            html: '<p>Do not just describe the shape. Explain what the shape does. “Long extension” is a feature; “increases surface area for water uptake” is the explanation that earns the mark.</p>',
          },
          {
            type: 'check',
            question: {
              id: 'bio-cells-c2', type: 'short', marks: 2,
              prompt: 'Explain one way a root hair cell is adapted for absorbing water.',
              points: [
                { id: 'p1', text: 'Long extension or hair gives a large surface area', marks: 1, accept: ['large surface area', 'long extension', 'hair like projection', 'increases surface area', 'thin extension'] },
                { id: 'p2', text: 'So more water can be absorbed by osmosis', marks: 1, accept: ['more water absorbed', 'faster water uptake', 'more osmosis', 'absorb water faster', 'greater rate of osmosis'] },
              ],
              model: 'A root hair cell has a long, thin extension that gives a large surface area, so more water can be absorbed by osmosis.',
              explain: 'Name the feature, then link it to the rate of water uptake.',
              hint: 'Think about surface area and the process that moves water into the root.',
            },
          },
        ],
      },
      {
        id: 's4',
        title: 'The cell cycle and mitosis',
        minutes: 7,
        blocks: [
          {
            type: 'text',
            html: '<p>Cells divide for growth and repair. Before division, the cell copies its chromosomes so each new cell gets a full set.</p>',
          },
          {
            type: 'sort', prompt: 'Put the stages of mitosis in the correct order.',
            items: ['Chromosomes become visible and the nuclear membrane breaks down', 'Chromosomes line up along the middle of the cell', 'The chromosomes are pulled to opposite ends of the cell', 'A new nuclear membrane forms around each set', 'The cytoplasm divides to form two identical cells'],
            explain: 'Mitosis produces two genetically identical diploid cells. The cytoplasm division is called cytokinesis.',
          },
          {
            type: 'text',
            html: '<p><strong>Mitosis</strong> produces identical cells for growth and repair. <strong>Meiosis</strong> is different: it makes gametes with half the number of chromosomes.</p>',
          },
          {
            type: 'check',
            question: {
              id: 'bio-cells-c3', type: 'mcq', marks: 1,
              prompt: 'Why does a cell copy its chromosomes before mitosis?',
              options: ['So each new cell receives a full set', 'To make the cell larger', 'To make the cell divide faster', 'To produce gametes'],
              answer: 0,
              explain: 'Copying ensures both daughter cells receive one full copy of every chromosome.',
              hint: 'Think about what each new cell needs.',
            },
          },
        ],
      },
    ],
    flashcards: [
      { id: 'bio-cells-f1', front: 'Function of the nucleus', back: 'Holds genetic material and controls the cell', tag: 'Organelles' },
      { id: 'bio-cells-f2', front: 'Three structures in plant cells but not animal cells', back: 'Cell wall, chloroplasts, permanent vacuole', tag: 'Plant cells' },
      { id: 'bio-cells-f3', front: 'Magnification equation', back: 'magnification = image size ÷ actual size', tag: 'Maths skills' },
      { id: 'bio-cells-f4', front: 'Why does a sperm cell have many mitochondria?', back: 'To release the energy needed to swim', tag: 'Specialisation' },
      { id: 'bio-cells-f5', front: 'What is differentiation?', back: 'A cell becoming specialised for a particular function', tag: 'Specialisation' },
      { id: 'bio-cells-f6', front: 'What is mitosis for?', back: 'Growth and repair, producing identical diploid cells', tag: 'Cell cycle' },
    ],
    skillsCheck: [
      {
        id: 'bio-cells-sk1', type: 'mcq', marks: 1, section: 's2',
        prompt: 'Which structure controls what enters and leaves a cell?',
        options: ['Cell wall', 'Cell membrane', 'Nucleus', 'Vacuole'],
        answer: 1,
        explain: 'The cell membrane is partially permeable and controls movement in and out.',
        objectives: ['o1'],
      },
      {
        id: 'bio-cells-sk2', type: 'gap', marks: 1, section: 's2',
        prompt: 'Aerobic respiration takes place mainly in the ________________ of a cell.',
        accepts: ['mitochondria', 'mitochondrion'],
        explain: 'Mitochondria release energy through aerobic respiration.',
        objectives: ['o1'],
      },
      {
        id: 'bio-cells-sk3', type: 'short', marks: 2, section: 's3',
        prompt: 'Explain how the shape of a nerve cell helps it carry out its function.',
        points: [
          { id: 'p1', text: 'It is long', marks: 1, accept: ['long', 'elongated', 'long thin', 'long fibre', 'extended'] },
          { id: 'p2', text: 'So it can carry impulses over long distances', marks: 1, accept: ['carry impulses long distances', 'transmit signals', 'move electrical impulses around the body', 'connect distant parts', 'carry messages to and from the brain'] },
        ],
        model: 'A nerve cell is long and thin, so it can carry electrical impulses over long distances around the body.',
        explain: 'Feature plus function. The long shape reduces the need for many connections.',
        objectives: ['o2'],
      },
      {
        id: 'bio-cells-sk4', type: 'numeric', marks: 1, section: 's1',
        prompt: 'A cell is 0.02 mm wide. In a photograph it appears 8 mm wide. What is the magnification?',
        answer: 400, tolerance: 0.5,
        explain: '8 ÷ 0.02 = 400. Magnification has no unit.',
        objectives: ['o4'],
      },
      {
        id: 'bio-cells-sk5', type: 'short', marks: 3, section: 's2',
        prompt: 'Compare plant and animal cells. Give three differences.',
        points: [
          { id: 'p1', text: 'Plant cells have a cell wall; animal cells do not', marks: 1, accept: ['cell wall', 'plant cells have a wall', 'animal cells have no cell wall'] },
          { id: 'p2', text: 'Plant cells have chloroplasts; animal cells do not', marks: 1, accept: ['chloroplast', 'chloroplasts', 'plant cells have chloroplast', 'animal cells have no chloroplasts'] },
          { id: 'p3', text: 'Plant cells have a permanent vacuole; animal cells do not', marks: 1, accept: ['vacuole', 'permanent vacuole', 'large vacuole', 'animal cells have no vacuole'] },
        ],
        model: 'Plant cells have a cellulose cell wall, chloroplasts and a permanent vacuole. Animal cells have none of these structures, but both cell types share a nucleus, cytoplasm, membrane, mitochondria and ribosomes.',
        explain: 'Give each difference clearly. Do not forget that many structures are shared.',
        objectives: ['o3'],
      },
      {
        id: 'bio-cells-sk6', type: 'mcq', marks: 1, section: 's4',
        prompt: 'What is the main purpose of mitosis?',
        options: ['To make gametes', 'To produce genetically identical cells for growth and repair', 'To create genetic variation', 'To halve the chromosome number'],
        answer: 1,
        explain: 'Mitosis produces identical diploid cells for growth and repair. Meiosis makes gametes.',
        objectives: ['o1'],
      },
    ],
    exam: [
      {
        id: 'bio-cells-ex1', command: 'Compare', marks: 4, section: 's2', objectives: ['o3'],
        prompt: 'Compare the structure of a plant cell with the structure of an animal cell.',
        type: 'short',
        points: [
          { id: 'p1', text: 'Plant cells have a cell wall', marks: 1, accept: ['cell wall', 'cellulose wall', 'rigid wall'] },
          { id: 'p2', text: 'Plant cells have chloroplasts', marks: 1, accept: ['chloroplast', 'chloroplasts', 'chlorophyll'] },
          { id: 'p3', text: 'Plant cells have a permanent vacuole', marks: 1, accept: ['permanent vacuole', 'large vacuole', 'vacuole containing cell sap'] },
          { id: 'p4', text: 'Both have a nucleus, membrane, cytoplasm, mitochondria and ribosomes', marks: 1, accept: ['both have a nucleus', 'both have mitochondria', 'both have a cell membrane', 'both have cytoplasm', 'both have ribosomes', 'share the same organelles'] },
        ],
        model: 'Plant cells have a cellulose cell wall, chloroplasts and a permanent vacuole. Animal cells do not have these three structures. Both types have a nucleus, cytoplasm, cell membrane, mitochondria and ribosomes.',
        guide: 'Compare means give both sides. State what the plant cell has that the animal cell does not, and what both share.',
        explain: 'Each valid difference or similarity earns a mark, up to four.',
      },
      {
        id: 'bio-cells-ex2', command: 'Explain', marks: 3, section: 's3', objectives: ['o2'],
        prompt: 'A root hair cell has a long, thin extension. Explain how this adaptation helps the cell absorb water and mineral ions.',
        type: 'short',
        points: [
          { id: 'p1', text: 'It increases the surface area', marks: 1, accept: ['increases surface area', 'larger surface area', 'more surface area', 'greater surface area'] },
          { id: 'p2', text: 'So more water can be absorbed by osmosis', marks: 1, accept: ['more water absorbed', 'faster osmosis', 'more osmosis', 'water moves in faster', 'increases rate of water uptake'] },
          { id: 'p3', text: 'Mineral ions are absorbed by active transport', marks: 1, accept: ['active transport', 'mineral ions by active transport', 'uses energy to take in ions', 'ions absorbed using energy'] },
        ],
        model: 'The extension gives a large surface area, so more water can be absorbed by osmosis. Mineral ions are taken up by active transport, which needs energy from respiration.',
        guide: 'Give the feature, then the process, then the benefit. Water and ions use different processes.',
        explain: 'The mark scheme separates surface area, osmosis of water and active transport of ions.',
      },
      {
        id: 'bio-cells-ex3', command: 'Calculate', marks: 2, section: 's1', objectives: ['o4'],
        prompt: 'A photograph of a cell is 45 mm wide. The actual cell is 0.03 mm wide. Calculate the magnification.',
        type: 'numeric', answer: 1500, tolerance: 0.5,
        guide: 'Magnification = image size ÷ actual size. Check that both lengths use the same unit.',
        model: '45 ÷ 0.03 = 1500, so the magnification is ×1500.',
        explain: 'A common error is to divide the wrong way round. The image is always larger than the object.',
      },
    ],
  },

  {
    id: 'bio-photosynthesis',
    subject: 'biology',
    title: 'Photosynthesis',
    subtitle: 'The equation, limiting factors and leaf adaptations',
    year: 10,
    tier: 'Combined and Triple',
    minutes: 36,
    difficulty: 3,
    objectives: [
      { id: 'o1', text: 'State the word and balanced symbol equations for photosynthesis' },
      { id: 'o2', text: 'Explain how light intensity, carbon dioxide and temperature limit the rate' },
      { id: 'o3', text: 'Relate leaf structure to photosynthesis' },
      { id: 'o4', text: 'Describe how the rate can be measured using pondweed' },
    ],
    prerequisites: ['bio-cells'],
    keyTerms: [
      { term: 'Chlorophyll', meaning: 'The green pigment in chloroplasts that absorbs light energy.' },
      { term: 'Limiting factor', meaning: 'The factor in shortest supply that is holding back the rate of photosynthesis.' },
      { term: 'Stomata', meaning: 'Pores in the lower leaf surface that let carbon dioxide in and oxygen out.' },
      { term: 'Endothermic', meaning: 'A reaction that takes in energy from its surroundings.' },
    ],
    keyFacts: [
      'Carbon dioxide + water → glucose + oxygen, using light energy and chlorophyll.',
      '6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂.',
      'Photosynthesis is endothermic: it takes in energy from the environment.',
      'The rate can be measured by counting oxygen bubbles from pondweed.',
    ],
    misconceptions: [
      'Saying plants get their food from the soil. They make glucose in photosynthesis; the soil supplies water and minerals.',
      'Thinking more light always increases the rate. Another factor becomes limiting once the rate plateaus.',
      'Saying photosynthesis happens in the mitochondria. It happens in chloroplasts.',
    ],
    summary: [
      'Photosynthesis transfers light energy into chemical energy in glucose.',
      'The rate is limited by whichever factor is in shortest supply.',
      'Leaves are adapted with a large surface area, thin shape, stomata and palisade cells full of chloroplasts.',
      'Above about 45°C, enzymes denature and the rate falls.',
    ],
    sections: [
      {
        id: 's1',
        title: 'The equation',
        minutes: 7,
        blocks: [
          {
            type: 'text',
            html: '<p>Plants make their own food. In photosynthesis, light energy is used to combine carbon dioxide and water into glucose, releasing oxygen as a by-product.</p>',
          },
          { type: 'formula', label: 'Word equation', body: 'carbon dioxide + water → glucose + oxygen', note: 'Light energy and chlorophyll are needed, but they are not reactants.' },
          { type: 'formula', label: 'Balanced equation', body: '6CO<sub>2</sub> + 6H<sub>2</sub>O → C<sub>6</sub>H<sub>12</sub>O<sub>6</sub> + 6O<sub>2</sub>', note: 'Light energy is absorbed by chlorophyll in the chloroplasts.' },
          {
            type: 'steps',
            title: 'Follow the atoms',
            problem: 'Why is the equation balanced?',
            steps: [
              { do: 'Count carbon atoms.', why: 'Six on the left in 6CO₂ and six on the right in glucose.' },
              { do: 'Count hydrogen atoms.', why: 'Twelve in 6H₂O and twelve in glucose.' },
              { do: 'Count oxygen atoms.', why: 'Six in CO₂ plus six in water gives twelve on the left. The right has six in glucose plus six in O₂, also twelve.' },
            ],
            answer: 'Every type of atom is conserved.',
          },
          {
            type: 'callout', tone: 'misconception', title: 'Food from soil?',
            html: '<p>Plants do not take in food from the soil. Soil provides water and mineral ions. The glucose is made inside the leaf using light energy, carbon dioxide and water.</p>',
          },
          {
            type: 'check',
            question: {
              id: 'bio-photo-c1', type: 'gap', marks: 1,
              prompt: 'Complete the products: carbon dioxide + water → glucose + ________________.',
              accepts: ['oxygen', 'o2'],
              explain: 'Oxygen is released as a by-product of photosynthesis.',
              hint: 'It is the gas plants release during the day.',
            },
          },
        ],
      },
      {
        id: 's2',
        title: 'Limiting factors',
        minutes: 8,
        blocks: [
          {
            type: 'text',
            html: '<p>Several factors affect the rate of photosynthesis: light intensity, carbon dioxide concentration and temperature. At any moment, the <strong>limiting factor</strong> is the one in shortest supply. Increasing any other factor will not help until that one changes.</p>',
          },
          {
            type: 'text',
            html: '<p>On a graph, a plateau shows that light is no longer the limiting factor. Something else, usually carbon dioxide concentration or temperature, is now holding the rate back. If the line is still rising, light intensity is still limiting.</p>',
          },
          {
            type: 'callout', tone: 'exam', title: 'Reading the graph',
            html: '<p>Say what the graph shows, then explain why. “The rate levels off because another factor becomes limiting” earns more than “the line goes flat”.</p>',
          },
          {
            type: 'check',
            question: {
              id: 'bio-photo-c2', type: 'mcq', marks: 1,
              prompt: 'A plant is given more light but the rate of photosynthesis does not increase. What can you conclude?',
              options: ['Light is the limiting factor', 'Another factor is limiting', 'Photosynthesis has stopped', 'The plant has no chlorophyll'],
              answer: 1,
              explain: 'If more light has no effect, light is not limiting. Carbon dioxide or temperature must be limiting.',
              hint: 'What does a plateau mean?',
            },
          },
          {
            type: 'text',
            html: '<p>Temperature has a different pattern. The rate rises as molecules move faster, up to an optimum near 25–30°C. Above about 45°C, the enzymes controlling photosynthesis denature and the rate falls sharply.</p>',
          },
        ],
      },
      {
        id: 's3',
        title: 'Leaf adaptations',
        minutes: 7,
        blocks: [
          {
            type: 'text',
            html: '<p>A leaf is built for photosynthesis. Each feature increases the rate at which reactants arrive or light is absorbed.</p>',
          },
          {
            type: 'diagram', id: 'leaf', caption: 'A cross-section of a leaf. Select the correct name for each marked part.',
            hotspots: [
              { x: 50, y: 16, r: 6, label: 'A', options: ['Waxy cuticle', 'Stoma', 'Xylem'], answer: 0 },
              { x: 56, y: 38, r: 6, label: 'B', options: ['Palisade mesophyll', 'Spongy mesophyll', 'Epidermis'], answer: 0 },
              { x: 30, y: 79, r: 6, label: 'C', options: ['Stoma', 'Vein', 'Chloroplast'], answer: 0 },
            ],
          },
          {
            type: 'list', items: [
              'Large surface area: absorbs more light and takes in more carbon dioxide.',
              'Thin: carbon dioxide only has a short distance to diffuse to the cells.',
              'Transparent waxy cuticle: lets light reach the palisade cells.',
              'Palisade mesophyll: packed with chloroplasts near the top of the leaf.',
              'Stomata: allow carbon dioxide to diffuse in and oxygen to diffuse out.',
              'Spongy mesophyll with air spaces: increases the surface area for gas exchange.',
            ],
          },
          {
            type: 'check',
            question: {
              id: 'bio-photo-c3', type: 'short', marks: 2,
              prompt: 'Explain how the thin shape of a leaf helps photosynthesis.',
              points: [
                { id: 'p1', text: 'Carbon dioxide has a short diffusion distance', marks: 1, accept: ['short diffusion distance', 'shorter distance to diffuse', 'thin so gases diffuse quickly', 'carbon dioxide diffuses in quickly'] },
                { id: 'p2', text: 'Light can reach the cells and more photosynthesis occurs', marks: 1, accept: ['light reaches the cells', 'light penetrates', 'more light absorbed', 'more photosynthesis', 'faster rate'] },
              ],
              model: 'A thin leaf means carbon dioxide has only a short distance to diffuse to the cells. Light can also reach the palisade cells, so photosynthesis happens faster.',
              explain: 'The thin shape helps both gas exchange and light penetration.',
              hint: 'Think about diffusion distance and light.',
            },
          },
        ],
      },
      {
        id: 's4',
        title: 'What happens to the glucose',
        minutes: 6,
        blocks: [
          {
            type: 'text',
            html: '<p>Glucose is not just used immediately. Plants convert it into several useful substances.</p>',
          },
          {
            type: 'list', items: [
              'Starch: an insoluble store of energy, kept in leaves, roots and tubers.',
              'Sucrose: a soluble sugar used to transport energy around the plant.',
              'Cellulose: builds cell walls and keeps cells strong.',
              'Amino acids: glucose combines with nitrate ions from the soil to make proteins.',
              'Respiration: glucose is broken down to release energy for growth.',
            ],
          },
          {
            type: 'callout', tone: 'memory', title: 'Remember the five uses',
            html: '<p>Starch, sucrose, cellulose, amino acids and respiration. The first letters make <strong>SSCAR</strong>.</p>',
          },
          {
            type: 'check',
            question: {
              id: 'bio-photo-c4', type: 'mcq', marks: 1,
              prompt: 'Which substance is made from glucose and nitrate ions?',
              options: ['Starch', 'Cellulose', 'Amino acids', 'Oxygen'],
              answer: 2,
              explain: 'Glucose provides the carbon skeleton and nitrate ions provide nitrogen, which together form amino acids.',
              hint: 'The missing element comes from nitrate ions.',
            },
          },
        ],
      },
      {
        id: 's5',
        title: 'Measuring the rate',
        minutes: 6,
        blocks: [
          {
            type: 'text',
            html: '<p>A common practical uses pondweed. As photosynthesis happens, oxygen bubbles collect in a capillary tube or rise from the cut stem. Counting bubbles in a fixed time gives a simple measure of the rate.</p>',
          },
          {
            type: 'steps',
            title: 'Planning the practical',
            problem: 'How would you investigate the effect of light intensity on the rate of photosynthesis?',
            steps: [
              { do: 'Change the independent variable.', why: 'Move a lamp to different distances from the pondweed.' },
              { do: 'Measure the dependent variable.', why: 'Count the oxygen bubbles produced in one minute, or measure the volume of gas collected.' },
              { do: 'Control the other variables.', why: 'Keep the temperature, carbon dioxide concentration and pondweed length the same.' },
              { do: 'Repeat and average.', why: 'Repeats reduce the effect of random error.' },
            ],
            answer: 'Distance to lamp against bubbles per minute, with the other factors controlled.',
          },
          {
            type: 'callout', tone: 'misconception', title: 'Counting bubbles is approximate',
            html: '<p>Bubbles vary in size, so counting is only a rough measure. Collecting the gas in a syringe gives a more reliable volume.</p>',
          },
          {
            type: 'check',
            question: {
              id: 'bio-photo-c5', type: 'mcq', marks: 1,
              prompt: 'In the pondweed practical, which variable should be kept constant?',
              options: ['Distance from the lamp', 'Temperature', 'Number of bubbles per minute', 'Light intensity'],
              answer: 1,
              explain: 'Temperature must be controlled so it does not become a second changing variable.',
              hint: 'Which one is neither the thing you change nor the thing you measure?',
            },
          },
        ],
      },
    ],
    flashcards: [
      { id: 'bio-photosynthesis-f1', front: 'Word equation for photosynthesis', back: 'carbon dioxide + water → glucose + oxygen', tag: 'Equation' },
      { id: 'bio-photosynthesis-f2', front: 'Balanced symbol equation for photosynthesis', back: '6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂', tag: 'Equation' },
      { id: 'bio-photosynthesis-f3', front: 'What is a limiting factor?', back: 'The factor in shortest supply that limits the rate of photosynthesis', tag: 'Limiting factors' },
      { id: 'bio-photosynthesis-f4', front: 'Why does the rate fall above about 45°C?', back: 'The enzymes controlling photosynthesis denature', tag: 'Temperature' },
      { id: 'bio-photosynthesis-f5', front: 'Three adaptations of a leaf for photosynthesis', back: 'Large surface area, thin shape, stomata and palisade cells with chloroplasts', tag: 'Leaf' },
      { id: 'bio-photosynthesis-f6', front: 'Name two substances made from glucose in a plant', back: 'Starch, cellulose, sucrose, amino acids (any two)', tag: 'Glucose uses' },
    ],
    skillsCheck: [
      {
        id: 'bio-photo-sk1', type: 'short', marks: 3, section: 's1',
        prompt: 'Explain why plants need sunlight.',
        points: [
          { id: 'p1', text: 'Sunlight provides energy', marks: 1, accept: ['provides energy', 'gives energy', 'supplies energy', 'energy source', 'light energy', 'energy for photosynthesis'] },
          { id: 'p2', text: 'The energy is used in photosynthesis', marks: 1, accept: ['photosynthesis', 'to make glucose', 'to produce glucose', 'used to make food'] },
          { id: 'p3', text: 'Light is absorbed by chlorophyll in chloroplasts', marks: 1, accept: ['chlorophyll', 'chloroplasts', 'absorbed by chlorophyll', 'green pigment absorbs light'] },
        ],
        model: 'Sunlight provides the energy that chlorophyll in the chloroplasts absorbs. This energy is used in photosynthesis to make glucose from carbon dioxide and water.',
        explain: 'The three marking points are energy, photosynthesis and chlorophyll. Any two of the first three ideas can earn marks, but a full answer links them.',
        objectives: ['o1'],
      },
      {
        id: 'bio-photo-sk2', type: 'mcq', marks: 1, section: 's2',
        prompt: 'On a graph, the rate of photosynthesis stops rising as light intensity increases. What does the plateau show?',
        options: ['Light is the limiting factor', 'Another factor is now limiting', 'The plant is respiring only', 'Chlorophyll has been used up'],
        answer: 1,
        explain: 'Once the graph flattens, light is no longer limiting. Carbon dioxide or temperature is now the limiting factor.',
        objectives: ['o2'],
      },
      {
        id: 'bio-photo-sk3', type: 'gap', marks: 1, section: 's1',
        prompt: 'The gas released during photosynthesis is ________________.',
        accepts: ['oxygen', 'o2'],
        explain: 'Oxygen is produced when water is split in photosynthesis.',
        objectives: ['o1'],
      },
      {
        id: 'bio-photo-sk4', type: 'numeric', marks: 1, section: 's5',
        prompt: 'A pondweed produces 36 bubbles in 3 minutes. What is the rate in bubbles per minute?',
        answer: 12, tolerance: 0.01,
        explain: '36 ÷ 3 = 12 bubbles per minute.',
        objectives: ['o4'],
      },
      {
        id: 'bio-photo-sk5', type: 'short', marks: 2, section: 's3',
        prompt: 'Explain how stomata help a leaf carry out photosynthesis.',
        points: [
          { id: 'p1', text: 'They let carbon dioxide diffuse into the leaf', marks: 1, accept: ['carbon dioxide diffuses in', 'let carbon dioxide in', 'allow carbon dioxide to enter', 'gas exchange'] },
          { id: 'p2', text: 'They let oxygen diffuse out', marks: 1, accept: ['oxygen diffuses out', 'oxygen leaves', 'release oxygen', 'oxygen escapes'] },
        ],
        model: 'Stomata are pores that let carbon dioxide diffuse into the leaf for photosynthesis and oxygen diffuse out.',
        explain: 'Name both gases and the direction each moves.',
        objectives: ['o3'],
      },
      {
        id: 'bio-photo-sk6', type: 'short', marks: 2, section: 's2',
        prompt: 'Explain why the rate of photosynthesis decreases at temperatures above 45°C.',
        points: [
          { id: 'p1', text: 'Enzymes denature', marks: 1, accept: ['enzymes denature', 'enzyme is denatured', 'enzymes lose their shape', 'active site changes shape'] },
          { id: 'p2', text: 'So the reactions slow down or stop', marks: 1, accept: ['rate decreases', 'reactions slow', 'reactions stop', 'less glucose made', 'cannot catalyse the reaction'] },
        ],
        model: 'Above about 45°C the enzymes that control photosynthesis denature. Their active sites change shape, so the reactions slow down and the rate falls.',
        explain: 'Link the shape change to the loss of reaction rate.',
        objectives: ['o2'],
      },
    ],
    exam: [
      {
        id: 'bio-photo-ex1', command: 'Explain', marks: 3, section: 's2', objectives: ['o2'],
        prompt: 'A student increases the light intensity on a plant, but the rate of photosynthesis stops increasing after a while. Explain why.',
        type: 'short',
        points: [
          { id: 'p1', text: 'Light is no longer the limiting factor', marks: 1, accept: ['light is not limiting', 'light is no longer limiting', 'something else is limiting', 'another factor is limiting'] },
          { id: 'p2', text: 'Carbon dioxide concentration or temperature is limiting', marks: 1, accept: ['carbon dioxide is limiting', 'co2 is limiting', 'temperature is limiting', 'co2 concentration', 'not enough carbon dioxide'] },
          { id: 'p3', text: 'So increasing light has no further effect on the rate', marks: 1, accept: ['no further increase', 'rate stays the same', 'graph plateaus', 'does not increase the rate', 'rate levels off'] },
        ],
        model: 'Once the graph levels off, light is no longer the limiting factor. Carbon dioxide concentration or temperature is now in shortest supply, so adding more light has no effect on the rate.',
        guide: 'Name the new limiting factor and explain what that means for the rate.',
        explain: 'The plateau is the evidence. The mark is for explaining, not just describing, it.',
      },
      {
        id: 'bio-photo-ex2', command: 'Describe', marks: 4, section: 's5', objectives: ['o4'],
        prompt: 'Describe how you would investigate the effect of light intensity on the rate of photosynthesis using pondweed.',
        type: 'short',
        points: [
          { id: 'p1', text: 'Measure oxygen produced, for example bubbles per minute', marks: 1, accept: ['count bubbles', 'bubbles per minute', 'collect oxygen', 'measure gas volume', 'volume of oxygen'] },
          { id: 'p2', text: 'Change the distance of a lamp', marks: 1, accept: ['move the lamp', 'change the distance', 'different distances from the lamp', 'vary light intensity'] },
          { id: 'p3', text: 'Keep temperature and carbon dioxide constant', marks: 1, accept: ['keep temperature constant', 'control temperature', 'same carbon dioxide', 'control co2', 'same pondweed'] },
          { id: 'p4', text: 'Repeat and calculate a mean', marks: 1, accept: ['repeat', 'average', 'calculate a mean', 'take repeats'] },
        ],
        model: 'Place pondweed in a test tube and move a lamp to different distances. Count the oxygen bubbles produced in one minute at each distance. Keep the temperature and carbon dioxide concentration constant, repeat each distance, and calculate a mean.',
        guide: 'Say what you change, what you measure and what you control. Then add reliability.',
        explain: 'One mark for each of: dependent variable, independent variable, controls and repeats.',
      },
      {
        id: 'bio-photo-ex3', command: 'Explain', marks: 2, section: 's1', objectives: ['o1'],
        prompt: 'A student says, “Plants get their food from the soil.” Explain why this is not correct.',
        type: 'short',
        points: [
          { id: 'p1', text: 'Plants make glucose by photosynthesis', marks: 1, accept: ['make glucose', 'make their own food', 'produce glucose', 'photosynthesis makes food'] },
          { id: 'p2', text: 'The soil supplies water and minerals, not food', marks: 1, accept: ['soil supplies water', 'soil provides minerals', 'water and mineral ions', 'not food from soil', 'soil gives water and nutrients'] },
        ],
        model: 'Plants make their own food as glucose in photosynthesis. The soil supplies water and mineral ions such as nitrates, but not glucose.',
        guide: 'Correct the misconception directly, then say what the soil actually provides.',
        explain: 'Two marks: what photosynthesis makes, and what the soil really supplies.',
      },
    ],
  },

  {
    id: 'bio-enzymes',
    subject: 'biology',
    title: 'Enzymes and digestion',
    subtitle: 'Biological catalysts, active sites and the digestive system',
    year: 10,
    tier: 'Combined and Triple',
    minutes: 33,
    difficulty: 3,
    objectives: [
      { id: 'o1', text: 'Explain how enzymes work as biological catalysts' },
      { id: 'o2', text: 'Explain the effect of temperature and pH on enzyme activity' },
      { id: 'o3', text: 'Describe the role of amylase, protease and lipase in digestion' },
      { id: 'o4', text: 'Describe how enzyme activity can be investigated' },
    ],
    prerequisites: ['bio-cells'],
    keyTerms: [
      { term: 'Catalyst', meaning: 'A substance that speeds up a reaction without being used up.' },
      { term: 'Active site', meaning: 'The part of an enzyme that binds to its substrate.' },
      { term: 'Substrate', meaning: 'The molecule an enzyme acts on.' },
      { term: 'Denaturation', meaning: 'A permanent change in the shape of an enzyme’s active site, so it no longer works.' },
      { term: 'Bile', meaning: 'A liquid made by the liver that neutralises stomach acid and emulsifies fats.' },
    ],
    keyFacts: [
      'Enzymes are proteins that speed up reactions and are not used up.',
      'Each enzyme has a specific active site that fits one substrate.',
      'High temperature and extreme pH denature enzymes.',
      'Amylase breaks down starch, protease breaks down protein and lipase breaks down fat.',
    ],
    misconceptions: [
      'Saying enzymes are alive. They are proteins made by living cells.',
      'Saying an enzyme is “killed” by heat. It is denatured: its shape is changed.',
      'Thinking all enzymes work best at body temperature and pH 7. Pepsin works best in acidic conditions.',
    ],
    summary: [
      'Enzymes lower the energy needed for a reaction and are unchanged afterwards.',
      'The lock-and-key model explains specificity.',
      'Temperature and pH change the shape of the active site.',
      'Digestive enzymes break large insoluble molecules into smaller soluble ones that can be absorbed.',
    ],
    sections: [
      {
        id: 's1',
        title: 'Biological catalysts',
        minutes: 7,
        blocks: [
          {
            type: 'text',
            html: '<p>Enzymes are proteins that speed up chemical reactions in living things. They are <strong>catalysts</strong>: they are not used up, so a small amount can work again and again.</p>',
          },
          {
            type: 'text',
            html: '<p>Each enzyme has a region called the <strong>active site</strong>. The molecule it acts on, the <strong>substrate</strong>, fits into this site. This is the lock-and-key model. Only a substrate with the right shape can bind, which is why enzymes are specific.</p>',
          },
          {
            type: 'steps',
            title: 'The lock-and-key model',
            problem: 'Describe what happens when an enzyme breaks down a substrate.',
            steps: [
              { do: 'The substrate collides with the enzyme.', why: 'Random movement brings them together.' },
              { do: 'The substrate binds to the active site.', why: 'The shapes are complementary.' },
              { do: 'The reaction takes place.', why: 'The enzyme lowers the energy needed to break the bonds.' },
              { do: 'The products are released.', why: 'The enzyme is unchanged and can be used again.' },
            ],
            answer: 'Substrate → enzyme–substrate complex → products + unchanged enzyme.',
          },
          {
            type: 'callout', tone: 'misconception', title: 'Not used up',
            html: '<p>Enzymes are not changed or used up by the reaction. That is why they can catalyse the same reaction many times per second.</p>',
          },
          {
            type: 'check',
            question: {
              id: 'bio-enz-c1', type: 'gap', marks: 1,
              prompt: 'The part of an enzyme that binds to the substrate is called the ________________ site.',
              accepts: ['active'],
              explain: 'The active site has a shape complementary to its substrate.',
              hint: 'It is the “working” part of the enzyme.',
            },
          },
        ],
      },
      {
        id: 's2',
        title: 'Temperature and pH',
        minutes: 8,
        blocks: [
          {
            type: 'text',
            html: '<p>Enzymes work fastest at an optimum temperature. As temperature rises, particles move faster and collide more often, so the rate increases. Above the optimum, the bonds holding the enzyme’s shape break. The active site changes shape and the substrate no longer fits. This is <strong>denaturation</strong>, and it is permanent.</p>',
          },
          {
            type: 'text',
            html: '<p>pH also affects shape. Each enzyme has an optimum pH. Most human enzymes work best around pH 7, but pepsin in the stomach works best at pH 2. Extreme changes in pH denature the enzyme in the same way as high temperature.</p>',
          },
          {
            type: 'callout', tone: 'exam', title: 'Explain, do not describe',
            html: '<p>“The rate decreases because the enzyme denatures” is a description. Add “the active site changes shape, so the substrate no longer fits” to explain why.</p>',
          },
          {
            type: 'check',
            question: {
              id: 'bio-enz-c2', type: 'mcq', marks: 1,
              prompt: 'What happens to an enzyme at a temperature well above its optimum?',
              options: ['It is used up', 'It works faster', 'Its active site changes shape and it denatures', 'It becomes a substrate'],
              answer: 2,
              explain: 'The bonds holding the enzyme’s shape break, so the active site no longer fits the substrate.',
              hint: 'Think about the shape of the active site.',
            },
          },
        ],
      },
      {
        id: 's3',
        title: 'Digestion',
        minutes: 9,
        blocks: [
          {
            type: 'text',
            html: '<p>Digestion turns large, insoluble molecules into small, soluble ones that can be absorbed into the blood. Enzymes do the chemical work.</p>',
          },
          {
            type: 'list', items: [
              'Amylase breaks starch into maltose and other sugars. It is made in the salivary glands and pancreas.',
              'Protease breaks proteins into amino acids. It is made in the stomach, pancreas and small intestine.',
              'Lipase breaks fats into fatty acids and glycerol. It is made in the pancreas and small intestine.',
            ],
          },
          { type: 'formula', label: 'Digestion summaries', body: 'starch → sugars &nbsp;•&nbsp; protein → amino acids &nbsp;•&nbsp; fat → fatty acids + glycerol', note: 'Each reaction is catalysed by a different enzyme.' },
          {
            type: 'text',
            html: '<p>The stomach produces hydrochloric acid, which kills bacteria and gives pepsin its acidic optimum. Bile, made by the liver and stored in the gall bladder, neutralises this acid in the small intestine and emulsifies fats into small droplets. Emulsification increases the surface area for lipase.</p>',
          },
          {
            type: 'check',
            question: {
              id: 'bio-enz-c3', type: 'short', marks: 2,
              prompt: 'Explain why bile helps lipase digest fats.',
              points: [
                { id: 'p1', text: 'Bile emulsifies fats into small droplets', marks: 1, accept: ['emulsifies fats', 'breaks fat into droplets', 'small droplets', 'emulsification'] },
                { id: 'p2', text: 'This increases the surface area for lipase', marks: 1, accept: ['increases surface area', 'larger surface area', 'more surface area for lipase', 'faster digestion of fat'] },
              ],
              model: 'Bile emulsifies fats into small droplets, which increases the surface area for lipase to act on, so fats are digested faster.',
              explain: 'Emulsification is physical, not chemical. The benefit is surface area.',
              hint: 'Think about surface area for the enzyme.',
            },
          },
        ],
      },
      {
        id: 's4',
        title: 'Investigating enzymes',
        minutes: 7,
        blocks: [
          {
            type: 'text',
            html: '<p>A classic practical investigates how pH affects amylase. Starch solution is mixed with amylase at different pH values. Every 30 seconds, a drop is tested with iodine solution.</p>',
          },
          {
            type: 'steps',
            title: 'The iodine test',
            problem: 'How do you know when the starch has been digested?',
            steps: [
              { do: 'Put a drop of the mixture on a spotting tile.', why: 'This samples the reaction at that moment.' },
              { do: 'Add a drop of iodine solution.', why: 'Iodine detects starch.' },
              { do: 'Record the colour.', why: 'Blue-black means starch is still present; orange-brown means it has been broken down.' },
              { do: 'Find the time taken to reach a negative result.', why: 'A shorter time means a faster rate of digestion.' },
            ],
            answer: 'The time for iodine to stop turning blue-black.',
          },
          {
            type: 'callout', tone: 'tip', title: 'Control the variables',
            html: '<p>Keep the starch concentration, enzyme concentration, volume and temperature the same. Only change the pH. Use a buffer solution to hold the pH steady.</p>',
          },
          {
            type: 'check',
            question: {
              id: 'bio-enz-c4', type: 'mcq', marks: 1,
              prompt: 'Iodine solution turns blue-black. What does this show?',
              options: ['Starch is present', 'Sugar is present', 'Protein is present', 'The enzyme has denatured'],
              answer: 0,
              explain: 'Iodine is the test for starch. Orange-brown means starch is absent.',
              hint: 'Iodine tests for a carbohydrate store.',
            },
          },
        ],
      },
    ],
    flashcards: [
      { id: 'bio-enzymes-f1', front: 'What is an enzyme?', back: 'A protein that speeds up a reaction as a biological catalyst', tag: 'Enzymes' },
      { id: 'bio-enzymes-f2', front: 'What is the active site?', back: 'The part of the enzyme that binds to the substrate', tag: 'Structure' },
      { id: 'bio-enzymes-f3', front: 'What does amylase break down?', back: 'Starch → sugars such as maltose', tag: 'Digestion' },
      { id: 'bio-enzymes-f4', front: 'What is denaturation?', back: 'The active site loses its shape, so the substrate no longer fits', tag: 'Temperature and pH' },
      { id: 'bio-enzymes-f5', front: 'Two jobs of bile', back: 'Neutralises stomach acid and emulsifies fats', tag: 'Digestion' },
      { id: 'bio-enzymes-f6', front: 'Why does the rate of an enzyme reaction increase with temperature at first?', back: 'Particles move faster and collide more often', tag: 'Temperature and pH' },
    ],
    skillsCheck: [
      {
        id: 'bio-enz-sk1', type: 'mcq', marks: 1, section: 's1',
        prompt: 'Which statement about enzymes is correct?',
        options: ['They are used up in reactions', 'They are proteins that speed up reactions', 'They work on any substrate', 'They are only found in the stomach'],
        answer: 1,
        explain: 'Enzymes are protein catalysts. They are not used up and each one is specific.',
        objectives: ['o1'],
      },
      {
        id: 'bio-enz-sk2', type: 'gap', marks: 1, section: 's3',
        prompt: 'The enzyme that breaks down starch is called ________________.',
        accepts: ['amylase'],
        explain: 'Amylase catalyses the breakdown of starch into sugars.',
        objectives: ['o3'],
      },
      {
        id: 'bio-enz-sk3', type: 'short', marks: 3, section: 's2',
        prompt: 'Explain why enzyme activity decreases at temperatures above the optimum.',
        points: [
          { id: 'p1', text: 'The enzyme denatures', marks: 1, accept: ['denatures', 'denatured', 'loses its shape', 'shape changes'] },
          { id: 'p2', text: 'The active site changes shape', marks: 1, accept: ['active site changes shape', 'active site is damaged', 'active site no longer fits', 'substrate no longer fits'] },
          { id: 'p3', text: 'Fewer enzyme–substrate complexes form, so the rate falls', marks: 1, accept: ['fewer collisions', 'no enzyme substrate complexes', 'substrate cannot bind', 'reaction slows down', 'rate decreases'] },
        ],
        model: 'Above the optimum temperature the enzyme denatures. Its active site changes shape, so the substrate no longer fits and fewer enzyme–substrate complexes form. The rate therefore falls.',
        explain: 'Three linked ideas: denaturation, shape of the active site, loss of binding.',
        objectives: ['o2'],
      },
      {
        id: 'bio-enz-sk4', type: 'numeric', marks: 1, section: 's4',
        prompt: 'Starch is fully digested after 150 seconds. What is the rate of digestion in seconds⁻¹? Give the value to 3 decimal places.',
        answer: 0.007, tolerance: 0.0006,
        explain: 'Rate = 1 ÷ 150 = 0.00667, which rounds to 0.007 s⁻¹.',
        objectives: ['o4'],
      },
      {
        id: 'bio-enz-sk5', type: 'short', marks: 2, section: 's3',
        prompt: 'Explain why the stomach produces hydrochloric acid.',
        points: [
          { id: 'p1', text: 'It kills bacteria in food', marks: 1, accept: ['kills bacteria', 'kills pathogens', 'destroys microorganisms', 'stops infection'] },
          { id: 'p2', text: 'It gives pepsin its optimum acidic pH', marks: 1, accept: ['optimum ph for pepsin', 'pepsin works best in acid', 'acidic condition for enzymes', 'low ph for pepsin'] },
        ],
        model: 'Hydrochloric acid kills bacteria in food and provides the acidic pH that pepsin needs to work at its optimum.',
        explain: 'Two separate benefits: protection and enzyme optimum.',
        objectives: ['o2', 'o3'],
      },
      {
        id: 'bio-enz-sk6', type: 'mcq', marks: 1, section: 's4',
        prompt: 'In the amylase practical, what is the dependent variable?',
        options: ['The pH of the solution', 'The time taken for starch to disappear', 'The volume of starch solution', 'The temperature of the water bath'],
        answer: 1,
        explain: 'The dependent variable is what you measure: the time for the iodine test to stop turning blue-black.',
        objectives: ['o4'],
      },
    ],
    exam: [
      {
        id: 'bio-enz-ex1', command: 'Explain', marks: 3, section: 's2', objectives: ['o2'],
        prompt: 'A student investigates an enzyme at different pH values. The rate is highest at pH 7 and very low at pH 2 and pH 12. Explain these results.',
        type: 'short',
        points: [
          { id: 'p1', text: 'pH 7 is the optimum pH', marks: 1, accept: ['optimum ph', 'best ph is 7', 'ph 7 is optimum', 'works best at ph 7'] },
          { id: 'p2', text: 'Extreme pH denatures the enzyme', marks: 1, accept: ['denatures', 'denatured', 'changes the active site shape', 'active site damaged'] },
          { id: 'p3', text: 'The substrate no longer fits the active site, so the rate falls', marks: 1, accept: ['substrate no longer fits', 'no enzyme substrate complexes', 'cannot bind', 'fewer collisions', 'rate decreases'] },
        ],
        model: 'The enzyme has an optimum pH of 7, where its active site best fits the substrate. At pH 2 and pH 12 the enzyme is denatured, so the active site changes shape, the substrate cannot bind and the rate falls.',
        guide: 'Explain the peak and both extremes. Link shape to rate.',
        explain: 'One mark each for the optimum, denaturation and the consequence for binding.',
      },
      {
        id: 'bio-enz-ex2', command: 'Describe', marks: 3, section: 's3', objectives: ['o3'],
        prompt: 'Describe the digestion of starch in the human body. Include the enzyme, the products and where it is made.',
        type: 'short',
        points: [
          { id: 'p1', text: 'Amylase breaks down starch', marks: 1, accept: ['amylase', 'amylase breaks down starch', 'starch is digested by amylase'] },
          { id: 'p2', text: 'Starch is broken into sugars such as maltose', marks: 1, accept: ['maltose', 'sugars', 'glucose', 'sugar molecules', 'smaller sugars'] },
          { id: 'p3', text: 'Amylase is made in the salivary glands and pancreas', marks: 1, accept: ['salivary glands', 'pancreas', 'mouth and pancreas', 'saliva'] },
        ],
        model: 'Starch is digested by amylase, which is made in the salivary glands and the pancreas. Amylase breaks starch into smaller sugars such as maltose.',
        guide: 'Name the enzyme, the products and at least one site of production.',
        explain: 'Do not say starch is broken into amino acids. That is protease’s job.',
      },
      {
        id: 'bio-enz-ex3', command: 'Evaluate', marks: 3, section: 's4', objectives: ['o4'],
        prompt: 'A student tests enzyme activity by measuring how long starch takes to disappear. Suggest one limitation of this method and explain how to improve it.',
        type: 'short',
        points: [
          { id: 'p1', text: 'The end point is judged by eye, which is subjective', marks: 1, accept: ['judged by eye', 'subjective', 'hard to see the colour change', 'personal judgement', 'human error'] },
          { id: 'p2', text: 'Take samples at fixed intervals or use a colorimeter', marks: 1, accept: ['colorimeter', 'fixed time intervals', 'take samples regularly', 'use a light meter', 'measure absorbance'] },
          { id: 'p3', text: 'Repeat and calculate a mean to reduce random error', marks: 1, accept: ['repeat', 'mean', 'average', 'multiple trials'] },
        ],
        model: 'Deciding when the blue-black colour disappears is judged by eye and can differ between observers. Sampling at fixed intervals, or using a colorimeter to measure absorbance, makes the end point objective. Repeating and calculating a mean reduces random error.',
        guide: 'Name a real limitation, then give a practical improvement. “Human error” alone is too vague.',
        explain: 'Marks come from the limitation, the improvement and reliability.',
      },
    ],
  },
];
