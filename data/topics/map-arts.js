/**
 * REVIX GCSE topic map: Art and Design, Drama, Music, Photography,
 * Design and Technology and Food Preparation and Nutrition.
 *
 * Each row is [subjectId, year, title, summary, objectives] and is matched to
 * full REVIX lesson content in the content-*.js files. They are broad GCSE
 * areas, not exam-board-specific paper lists.
 */

export const mapRows = [
  // Art and Design (6 topics: 3 Year 10, 3 Year 11)
  ['art', 10, 'Observational drawing and recording', 'Recording shape, proportion, tone and texture from primary sources', [
    'Draw from first-hand observation and secondary sources',
    'Use line, tone and mark-making to show form',
    'Annotate what was observed and what to try next',
  ]],
  ['art', 10, 'Colour theory and tonal studies', 'Using colour relationships, mixing and tonal range to create mood', [
    'Mix and compare primary, secondary and complementary colours',
    'Build a tonal range from highlight to shadow',
    'Explain how colour and tone create mood or emphasis',
  ]],
  ['art', 10, 'Artist research and contextual study', 'Investigating artists to inform your own visual ideas', [
    'Select relevant examples from artists or designers',
    'Analyse technique, composition and context',
    'Test one idea from the research in your own work',
  ]],
  ['art', 10, 'Drawing media and mark-making', 'Experimenting with pencil, charcoal, ink and mixed media', [
    'Control a range of drawing media',
    'Use mark-making to create texture and tone',
    'Compare media and select one for a purpose',
  ]],
  ['art', 11, 'Printmaking and mixed media', 'Exploring print processes and combined materials in personal work', [
    'Experiment with relief, monoprint or stencil processes',
    'Combine printed and drawn layers with purpose',
    'Review and refine an outcome in response to feedback',
  ]],
  ['art', 11, 'Sculpture and three-dimensional form', 'Developing form, structure and space through 3D work', [
    'Plan a three-dimensional response to your theme',
    'Use materials and joining methods safely',
    'Evaluate form, scale and surface in your outcome',
  ]],
  ['art', 11, 'Independent project and final outcome', 'Planning, refining and presenting a resolved personal response', [
    'Develop a personal line of enquiry from your portfolio',
    'Refine work through purposeful experiments and decisions',
    'Present a resolved outcome and evaluate it against your intention',
  ]],
  ['art', 11, 'Portfolio selection and presentation', 'Selecting, organising and presenting work for assessment', [
    'Select work that shows development and refinement',
    'Present a portfolio with clear annotation',
    'Evaluate the final portfolio against assessment objectives',
  ]],

  // Drama (6 topics: 3 Year 10, 3 Year 11)
  ['drama', 10, 'Dramatic conventions and stagecraft', 'Using conventions, staging and stage pictures to shape meaning', [
    'Select conventions that serve the dramatic intention',
    'Use levels, space and focus to create clear stage pictures',
    'Explain how staging choices affect the audience',
  ]],
  ['drama', 10, 'Character development and rehearsal', 'Building believable characters through objectives and rehearsal techniques', [
    'Create a character profile with objectives and given circumstances',
    'Use hot seating, role on the wall or improvisation',
    'Refine vocal and physical choices in rehearsal',
  ]],
  ['drama', 10, 'Monologues and duologues', 'Performing solo and two-person scenes with clear intention', [
    'Analyse the character’s objective and subtext in a scene',
    'Shape voice, pause and movement to communicate meaning',
    'Evaluate a rehearsal and make a specific improvement',
  ]],
  ['drama', 10, 'Improvisation and devising', 'Creating and shaping drama from a stimulus', [
    'Respond to a stimulus with ideas',
    'Use improvisation to develop character and scene',
    'Shape and rehearse a short devised piece',
  ]],
  ['drama', 11, 'Scripted performance and directing', 'Interpreting a script and bringing it to performance', [
    'Analyse a script for clues about character and relationships',
    'Make directorial choices about staging, pace and emphasis',
    'Perform or present a rehearsed extract with clarity',
  ]],
  ['drama', 11, 'Theatre design and technical theatre', 'Using set, costume, lighting, sound and props to support a production', [
    'Explain the purpose of a design choice for a scene',
    'Describe how technical elements create mood or focus',
    'Evaluate a design against the production intention',
  ]],
  ['drama', 11, 'Analysing live theatre', 'Evaluating performance choices with specific evidence and theatrical vocabulary', [
    'Describe a specific moment from a live performance',
    'Analyse vocal, physical and design choices in that moment',
    'Judge the effect on the audience and support your view',
  ]],
  ['drama', 11, 'Performance skills and audience awareness', 'Using voice, body and space to communicate with an audience', [
    'Use vocal and physical skills with control',
    'Create clear stage pictures and focus',
    'Evaluate the impact of performance choices on an audience',
  ]],

  // Music (6 topics: 3 Year 10, 3 Year 11)
  ['music', 10, 'Rhythm, metre and notation', 'Reading, performing and describing rhythm and metre', [
    'Read and perform notes in treble and bass clefs',
    'Identify simple and compound metre and rhythmic devices',
    'Perform a short rhythm accurately with a steady pulse',
  ]],
  ['music', 10, 'Melody, harmony and tonality', 'Understanding melodic shape, chords, cadences and key', [
    'Identify melodic movement and intervals by ear and notation',
    'Describe major, minor and pentatonic tonality',
    'Explain how chords and cadences create tension or resolution',
  ]],
  ['music', 10, 'Musical forms and structures', 'Recognising common forms and how sections create contrast and unity', [
    'Identify binary, ternary, rondo and verse-chorus forms',
    'Describe how repetition, contrast and variation shape a piece',
    'Use musical vocabulary to compare two sections',
  ]],
  ['music', 10, 'World music and musical traditions', 'Exploring musical features from different traditions', [
    'Identify instruments, texture and rhythm in world music',
    'Compare features of two musical traditions',
    'Describe how context shapes musical style',
  ]],
  ['music', 11, 'Solo performance and technique', 'Developing control and expression in solo performance', [
    'Prepare a solo piece with accurate notes and rhythm',
    'Use dynamics, phrasing and articulation expressively',
    'Reflect on a performance and set a specific target',
  ]],
  ['music', 11, 'Ensemble performance and rehearsal', 'Playing together with balance, blend and clear communication', [
    'Follow a conductor or leader and maintain a steady pulse',
    'Balance your part against the melody and accompaniment',
    'Rehearse and evaluate an ensemble extract',
  ]],
  ['music', 11, 'Composition and music technology', 'Creating and developing musical ideas using acoustic or digital tools', [
    'Develop a motif into a longer musical idea',
    'Use texture, dynamics and structure to shape a composition',
    'Record and evaluate a composition or arrangement',
  ]],
  ['music', 11, 'Listening and appraising', 'Analysing unfamiliar music and applying musical vocabulary', [
    'Identify key musical features by ear',
    'Use musical vocabulary accurately in written answers',
    'Compare pieces using elements of music',
  ]],

  // Photography (6 topics: 3 Year 10, 3 Year 11)
  ['photography', 10, 'Image composition and framing', 'Arranging visual elements to guide the viewer and create emphasis', [
    'Use framing, viewpoint and leading lines deliberately',
    'Apply the rule of thirds and consider negative space',
    'Evaluate how composition directs attention to a subject',
  ]],
  ['photography', 10, 'Lighting and tonal control', 'Shaping light, shadow and tone in photographs', [
    'Identify natural and artificial light sources',
    'Use exposure settings to control highlights and shadows',
    'Describe how lighting changes mood and form',
  ]],
  ['photography', 10, 'Genres of photography', 'Comparing portrait, landscape, documentary and still-life approaches', [
    'Identify the conventions of key photographic genres',
    'Plan and shoot images for a chosen genre',
    'Compare two photographers’ approaches to a shared theme',
  ]],
  ['photography', 10, 'Camera settings and exposure', 'Aperture, shutter speed, ISO and focus', [
    'Explain how aperture, shutter speed and ISO affect an image',
    'Select settings for a chosen effect',
    'Take a range of exposures and evaluate the results',
  ]],
  ['photography', 11, 'Digital editing and post-production', 'Developing images through selection, retouching and tonal adjustment', [
    'Select and organise images from a shoot',
    'Use cropping, contrast and colour adjustments purposefully',
    'Evaluate the effect of editing choices on meaning',
  ]],
  ['photography', 11, 'Documentary and narrative photography', 'Telling a story or exploring an issue through a sequence of images', [
    'Research a theme and plan a documentary sequence',
    'Select images that build a clear narrative',
    'Annotate how sequencing shapes the viewer’s understanding',
  ]],
  ['photography', 11, 'Photography project development', 'Developing a personal project from research to final outcome', [
    'Create a personal brief from a theme or photographer study',
    'Experiment with techniques and refine selected images',
    'Present a resolved set and evaluate it against your intention',
  ]],
  ['photography', 11, 'Photographic research and visual analysis', 'Analysing photographers and visual ideas', [
    'Analyse a photographer’s technique and intent',
    'Use research to inform a personal shoot',
    'Evaluate visual ideas with specific evidence',
  ]],

  // Design and Technology (8 topics: 4 Year 10, 4 Year 11)
  ['dt', 10, 'Design communication and sketching', 'Communicating design ideas through sketches, diagrams and modelling', [
    'Use annotated sketches to show design thinking',
    'Apply isometric drawing and orthographic views',
    'Choose appropriate drawing methods for a design stage',
  ]],
  ['dt', 10, 'User research and design specifications', 'Investigating users and turning findings into measurable criteria', [
    'Collect primary and secondary research about users',
    'Write a design brief and a measurable specification',
    'Explain how research informs design decisions',
  ]],
  ['dt', 10, 'Prototyping and modelling', 'Testing design ideas with quick models before final manufacture', [
    'Build a card, foam or CAD prototype',
    'Test a prototype against the specification',
    'Record feedback and refine the design',
  ]],
  ['dt', 10, 'Workshop safety and hand tools', 'Working safely and accurately with materials, tools and equipment', [
    'Identify hazards and select suitable protective equipment',
    'Use marking, cutting and shaping tools accurately',
    'Describe safe working practices in the workshop',
  ]],
  ['dt', 11, 'Mechanical systems and motion', 'Using levers, linkages, gears and cams to create movement', [
    'Identify types of motion and simple mechanisms',
    'Calculate mechanical advantage or gear ratio',
    'Select a mechanism for a specific design need',
  ]],
  ['dt', 11, 'Electronic systems and components', 'Designing and testing simple electronic circuits and control systems', [
    'Recognise input, process and output components',
    'Use a circuit diagram and test a simple circuit',
    'Explain how a programmable component controls an output',
  ]],
  ['dt', 11, 'Sustainability and lifecycle assessment', 'Considering environmental impact across a product’s life', [
    'Describe the six Rs and sustainable design strategies',
    'Compare materials using a lifecycle assessment',
    'Propose design changes that reduce waste or energy use',
  ]],
  ['dt', 11, 'Final manufacture and quality control', 'Making a quality product and checking it against the specification', [
    'Select suitable materials, tools and processes',
    'Use jigs, templates or quality checks to ensure accuracy',
    'Evaluate the finished product against the specification',
  ]],

  // Food Preparation and Nutrition (8 topics: 4 Year 10, 4 Year 11)
  ['food', 10, 'Nutrients and their functions', 'Understanding macronutrients, micronutrients and their roles in the body', [
    'Identify sources and functions of macronutrients',
    'Explain the role of vitamins, minerals and fibre',
    'Link nutrient needs to health and diet',
  ]],
  ['food', 10, 'Food science and cooking methods', 'Explaining how cooking changes food and creates different outcomes', [
    'Describe heat transfer in cooking methods',
    'Explain gelatinisation, caramelisation or denaturation',
    'Choose a cooking method for a specific food',
  ]],
  ['food', 10, 'Food preparation and knife skills', 'Using safe, accurate techniques to prepare ingredients', [
    'Hold and use knives safely and accurately',
    'Prepare ingredients using appropriate cuts',
    'Work hygienically and reduce cross-contamination',
  ]],
  ['food', 10, 'Food provenance and sustainability', 'Where food comes from and how choices affect the environment', [
    'Explain food miles, seasonality and provenance',
    'Describe sustainable sourcing and food waste reduction',
    'Evaluate the environmental impact of a food choice',
  ]],
  ['food', 11, 'Diet and health through life stages', 'Adapting diets for different ages, needs and conditions', [
    'Explain dietary needs across life stages',
    'Suggest adaptations for specific health conditions',
    'Evaluate a diet against current guidance',
  ]],
  ['food', 11, 'Food choice and consumer awareness', 'Factors that influence what people eat and how they choose food', [
    'Explain personal, cultural and economic factors in food choice',
    'Analyse food labelling and marketing claims',
    'Evaluate a food product as a consumer',
  ]],
  ['food', 11, 'Food processing and preservation', 'How processing and preservation extend shelf life and change food', [
    'Compare preservation methods such as freezing and drying',
    'Explain how processing affects nutrition and sensory qualities',
    'Select a suitable preservation method for a product',
  ]],
  ['food', 11, 'Meal planning and practical cooking', 'Planning, preparing and evaluating a balanced meal or product', [
    'Plan a meal that meets a specific dietary need',
    'Prepare and cook dishes safely and accurately',
    'Evaluate the final dish for taste, nutrition and presentation',
  ]],
];
