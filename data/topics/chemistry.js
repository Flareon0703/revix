/** Chemistry topics: atomic structure and rates of reaction. */

export const chemistryTopics = [
  {
    id: 'chem-atomic-structure',
    subject: 'chemistry',
    title: 'Atomic structure and the periodic table',
    subtitle: 'Subatomic particles, isotopes, groups and ions',
    year: 10,
    tier: 'Combined and Triple',
    minutes: 34,
    difficulty: 3,
    objectives: [
      { id: 'o1', text: 'Describe protons, neutrons and electrons and their charges' },
      { id: 'o2', text: 'Use atomic number and mass number to find particles in atoms and ions' },
      { id: 'o3', text: 'Explain isotopes and calculate relative atomic mass' },
      { id: 'o4', text: 'Explain trends in groups 1, 7 and 0' },
      { id: 'o5', text: 'Explain how ions form and why ionic compounds are neutral' },
    ],
    prerequisites: [],
    keyTerms: [
      { term: 'Atomic number', meaning: 'The number of protons in an atom. It identifies the element.' },
      { term: 'Mass number', meaning: 'The total number of protons and neutrons.' },
      { term: 'Isotope', meaning: 'An atom of the same element with a different number of neutrons.' },
      { term: 'Ion', meaning: 'A charged particle formed when an atom loses or gains electrons.' },
      { term: 'Relative atomic mass', meaning: 'The weighted average mass of the isotopes of an element compared with 1/12 of a carbon-12 atom.' },
    ],
    keyFacts: [
      'Protons are positive, electrons are negative and neutrons are neutral.',
      'Atoms are neutral because protons and electrons are equal in number.',
      'Group number equals the number of electrons in the outer shell.',
      'Relative atomic mass uses the percentage abundance of each isotope.',
    ],
    misconceptions: [
      'Saying the mass number is the number of neutrons. It is protons plus neutrons.',
      'Thinking isotopes have different chemical properties. They react the same way because they have the same electron arrangement.',
      'Writing Mg⁺ for a magnesium ion. Magnesium is in group 2, so it loses two electrons and forms Mg²⁺.',
    ],
    summary: [
      'Atomic number = protons. Mass number = protons + neutrons.',
      'Electrons fill shells 2, 8, 8 from the inside out.',
      'Isotopes have the same protons but different neutrons.',
      'Metals lose electrons to form positive ions; non-metals gain electrons to form negative ions.',
    ],
    sections: [
      {
        id: 's1',
        title: 'Inside the atom',
        minutes: 8,
        blocks: [
          {
            type: 'text',
            html: '<p>An atom has a tiny, dense nucleus surrounded by electrons. The nucleus contains protons and neutrons.</p>',
          },
          {
            type: 'list', items: [
              'Proton: relative mass 1, relative charge +1.',
              'Neutron: relative mass 1, relative charge 0.',
              'Electron: relative mass almost 0 (1/1836), relative charge −1.',
            ],
          },
          { type: 'formula', label: 'Key relationships', body: 'atomic number = protons &nbsp;•&nbsp; mass number = protons + neutrons', note: 'In a neutral atom, electrons = protons.' },
          {
            type: 'steps',
            title: 'Worked example',
            problem: 'A sodium atom has mass number 23 and atomic number 11. How many protons, neutrons and electrons does it have?',
            steps: [
              { do: 'Protons = atomic number.', why: '11 protons.' },
              { do: 'Neutrons = mass number − atomic number.', why: '23 − 11 = 12 neutrons.' },
              { do: 'Electrons = protons in a neutral atom.', why: '11 electrons.' },
            ],
            answer: '11 protons, 12 neutrons, 11 electrons',
          },
          {
            type: 'text',
            html: '<p>Electrons occupy shells. The first shell holds up to 2 electrons, the second up to 8, and the third up to 8. The outer shell electrons, called valence electrons, control chemical behaviour. Sodium (2, 8, 1) has one outer electron, so it reacts by losing that electron.</p>',
          },
          {
            type: 'check',
            question: {
              id: 'chem-atomic-c1', type: 'numeric', marks: 1,
              prompt: 'An atom has mass number 39 and atomic number 19. How many neutrons does it have?',
              answer: 20, tolerance: 0.01,
              explain: 'Neutrons = 39 − 19 = 20.',
              hint: 'Subtract the atomic number from the mass number.',
            },
          },
        ],
      },
      {
        id: 's2',
        title: 'Isotopes and relative atomic mass',
        minutes: 8,
        blocks: [
          {
            type: 'text',
            html: '<p><strong>Isotopes</strong> are atoms of the same element with different numbers of neutrons. They have the same protons and electrons, so they react in the same way, but their masses differ.</p>',
          },
          { type: 'formula', label: 'Relative atomic mass', body: 'Ar = Σ (mass of isotope × percentage abundance) ÷ 100', note: 'The answer is a weighted mean, so it can be a decimal.' },
          {
            type: 'steps',
            title: 'Worked example',
            problem: 'Chlorine is 75% chlorine-35 and 25% chlorine-37. Calculate its relative atomic mass.',
            steps: [
              { do: 'Multiply each mass by its abundance.', why: '35 × 75 = 2625 and 37 × 25 = 925.' },
              { do: 'Add the products.', why: '2625 + 925 = 3550.' },
              { do: 'Divide by 100.', why: '3550 ÷ 100 = 35.5.' },
            ],
            answer: '35.5',
            practice: { prompt: 'An element is 80% of isotope 10 and 20% of isotope 11. Calculate its relative atomic mass.', answer: 10.2, tolerance: 0.01, mode: 'numeric', solution: '(10 × 80 + 11 × 20) ÷ 100 = 10.2.' },
          },
          {
            type: 'callout', tone: 'misconception', title: 'Mass number is not a mass',
            html: '<p>Mass number is a count of particles. Relative atomic mass is a weighted average and is often not a whole number.</p>',
          },
          {
            type: 'check',
            question: {
              id: 'chem-atomic-c2', type: 'mcq', marks: 1,
              prompt: 'Two isotopes of an element have different numbers of which particle?',
              options: ['Protons', 'Electrons', 'Neutrons', 'Ions'],
              answer: 2,
              explain: 'Isotopes have the same protons and electrons but different neutrons.',
              hint: 'Their chemical properties are the same, so the proton and electron counts must be the same.',
            },
          },
        ],
      },
      {
        id: 's3',
        title: 'Groups and periods',
        minutes: 9,
        blocks: [
          {
            type: 'text',
            html: '<p>The periodic table is arranged by increasing atomic number. Metals are on the left and non-metals on the right.</p>',
          },
          {
            type: 'list', items: [
              'Group number = number of electrons in the outer shell.',
              'Period number = number of electron shells used.',
              'Group 1 (alkali metals): one outer electron, reactive, soft metals.',
              'Group 7 (halogens): seven outer electrons, diatomic non-metals.',
              'Group 0 (noble gases): full outer shell, very unreactive.',
            ],
          },
          {
            type: 'text',
            html: '<p>Going down group 1, atoms get larger and the outer electron is further from the nucleus. The attraction is weaker, so the electron is lost more easily and reactivity increases. Going down group 7, the outer shell is further from the nucleus, so it is harder to attract an extra electron and reactivity decreases.</p>',
          },
          {
            type: 'check',
            question: {
              id: 'chem-atomic-c3', type: 'gap', marks: 1,
              prompt: 'Elements in group 7 have ________________ electrons in their outer shell.',
              accepts: ['7', 'seven'],
              explain: 'Group number matches the number of outer-shell electrons.',
              hint: 'The group number tells you.',
            },
          },
          {
            type: 'callout', tone: 'exam', title: 'Explain the trend',
            html: '<p>For group 1 reactivity, the chain is: larger atom → outer electron further from nucleus → weaker attraction → electron lost more easily → more reactive.</p>',
          },
        ],
      },
      {
        id: 's4',
        title: 'Ions and ionic bonding',
        minutes: 9,
        blocks: [
          {
            type: 'text',
            html: '<p>Atoms react to gain a full outer shell. Metal atoms lose electrons and become positive ions. Non-metal atoms gain electrons and become negative ions.</p>',
          },
          {
            type: 'text',
            html: '<p>Sodium (2, 8, 1) loses one electron to form Na⁺, which has the electron arrangement of neon. Chlorine (2, 8, 7) gains one electron to form Cl⁻. The oppositely charged ions attract each other. This electrostatic attraction is an <strong>ionic bond</strong>.</p>',
          },
          {
            type: 'steps',
            title: 'Worked example',
            problem: 'What is the formula of magnesium oxide?',
            steps: [
              { do: 'Find the charge on each ion.', why: 'Magnesium is in group 2, so Mg²⁺. Oxygen is in group 6 and gains two electrons, so O²⁻.' },
              { do: 'Balance the charges.', why: 'One Mg²⁺ balances one O²⁻.' },
              { do: 'Write the formula without charges.', why: 'MgO.' },
            ],
            answer: 'MgO',
          },
          {
            type: 'text',
            html: '<p>Calcium is group 2 (Ca²⁺) and chlorine is group 7 (Cl⁻). Two chloride ions are needed for each calcium ion, so the formula is CaCl₂.</p>',
          },
          {
            type: 'check',
            question: {
              id: 'chem-atomic-c4', type: 'mcq', marks: 1,
              prompt: 'What ion does magnesium form?',
              options: ['Mg⁺', 'Mg²⁺', 'Mg⁻', 'Mg²⁻'],
              answer: 1,
              explain: 'Magnesium is in group 2, so it loses two electrons and forms Mg²⁺.',
              hint: 'Group 2 metals lose two electrons.',
            },
          },
        ],
      },
    ],
    flashcards: [
      { id: 'chem-atomic-structure-f1', front: 'Charge and mass of a proton', back: 'Charge +1, relative mass 1', tag: 'Particles' },
      { id: 'chem-atomic-structure-f2', front: 'How do you find the number of neutrons?', back: 'Mass number − atomic number', tag: 'Particles' },
      { id: 'chem-atomic-structure-f3', front: 'What is an isotope?', back: 'An atom with the same number of protons but a different number of neutrons', tag: 'Isotopes' },
      { id: 'chem-atomic-structure-f4', front: 'Why are noble gases unreactive?', back: 'They have a full outer electron shell', tag: 'Periodic table' },
      { id: 'chem-atomic-structure-f5', front: 'What ion does oxygen form?', back: 'O²⁻ (gains two electrons)', tag: 'Ions' },
      { id: 'chem-atomic-structure-f6', front: 'What does the group number tell you?', back: 'The number of electrons in the outer shell', tag: 'Periodic table' },
    ],
    skillsCheck: [
      {
        id: 'chem-atomic-sk1', type: 'numeric', marks: 1, section: 's1',
        prompt: 'A magnesium atom has mass number 24 and atomic number 12. How many neutrons does it have?',
        answer: 12, tolerance: 0.01,
        explain: '24 − 12 = 12 neutrons.',
        objectives: ['o2'],
      },
      {
        id: 'chem-atomic-sk2', type: 'gap', marks: 1, section: 's3',
        prompt: 'Elements in group 0 have a ________________ outer shell, so they are unreactive.',
        accepts: ['full', 'complete', 'filled'],
        explain: 'A full outer shell means there is no tendency to gain or lose electrons.',
        objectives: ['o4'],
      },
      {
        id: 'chem-atomic-sk3', type: 'numeric', marks: 2, section: 's2',
        prompt: 'An element is 75% isotope 35 and 25% isotope 37. Calculate its relative atomic mass.',
        answer: 35.5, tolerance: 0.05,
        explain: '(35 × 75 + 37 × 25) ÷ 100 = (2625 + 925) ÷ 100 = 35.5.',
        objectives: ['o3'],
      },
      {
        id: 'chem-atomic-sk4', type: 'short', marks: 3, section: 's3',
        prompt: 'Explain why reactivity increases down group 1.',
        points: [
          { id: 'p1', text: 'The atom gets larger or has more shells down the group', marks: 1, accept: ['atom gets larger', 'more shells', 'outer electron is further from the nucleus', 'more electron shells'] },
          { id: 'p2', text: 'The attraction from the nucleus is weaker', marks: 1, accept: ['weaker attraction', 'less attraction from the nucleus', 'outer electron held less strongly', 'weaker force'] },
          { id: 'p3', text: 'The outer electron is lost more easily', marks: 1, accept: ['loses the electron more easily', 'electron lost more easily', 'easier to lose an electron', 'more easily lost'] },
        ],
        model: 'Down group 1 the atoms get larger and the outer electron is in a shell further from the nucleus. The attraction on that electron is weaker, so it is lost more easily and the metal is more reactive.',
        explain: 'The chain is size, distance, weaker attraction, easier loss.',
        objectives: ['o4'],
      },
      {
        id: 'chem-atomic-sk5', type: 'mcq', marks: 1, section: 's4',
        prompt: 'Which ion is formed by calcium?',
        options: ['Ca⁺', 'Ca²⁺', 'Ca²⁻', 'Ca⁻'],
        answer: 1,
        explain: 'Calcium is in group 2, so it loses two electrons and forms Ca²⁺.',
        objectives: ['o5'],
      },
      {
        id: 'chem-atomic-sk6', type: 'short', marks: 2, section: 's4',
        prompt: 'Explain how sodium and chlorine form an ionic compound.',
        points: [
          { id: 'p1', text: 'Sodium loses an electron to form Na⁺', marks: 1, accept: ['sodium loses one electron', 'na+', 'sodium forms a positive ion', 'sodium loses an electron'] },
          { id: 'p2', text: 'Chlorine gains the electron to form Cl⁻ and opposite charges attract', marks: 1, accept: ['chlorine gains an electron', 'cl-', 'oppositely charged ions attract', 'electrostatic attraction', 'ionic bond'] },
        ],
        model: 'Sodium loses its one outer electron to form Na⁺. Chlorine gains that electron to form Cl⁻. The oppositely charged ions attract each other strongly, forming an ionic bond in sodium chloride.',
        explain: 'Transfer first, then the attraction between the ions.',
        objectives: ['o5'],
      },
    ],
    exam: [
      {
        id: 'chem-atomic-ex1', command: 'Calculate', marks: 3, section: 's2', objectives: ['o3'],
        prompt: 'Magnesium has three isotopes: 79% magnesium-24, 10% magnesium-25 and 11% magnesium-26. Calculate its relative atomic mass to 2 decimal places.',
        type: 'numeric', answer: 24.32, tolerance: 0.05,
        guide: 'Multiply each mass by its percentage, add, then divide by 100.',
        model: '(24 × 79 + 25 × 10 + 26 × 11) ÷ 100 = (1896 + 250 + 286) ÷ 100 = 2432 ÷ 100 = 24.32.',
        explain: 'A common error is to take a simple average of 24, 25 and 26. The abundances must be used as weights.',
      },
      {
        id: 'chem-atomic-ex2', command: 'Explain', marks: 3, section: 's3', objectives: ['o4'],
        prompt: 'Explain why potassium is more reactive than lithium, even though both are in group 1.',
        type: 'short',
        points: [
          { id: 'p1', text: 'Potassium has more shells and a larger atomic radius', marks: 1, accept: ['more shells', 'larger atom', 'bigger atom', 'outer electron further from nucleus', 'more energy levels'] },
          { id: 'p2', text: 'The outer electron is less strongly attracted to the nucleus', marks: 1, accept: ['weaker attraction', 'less attraction', 'electron held less tightly', 'weaker nuclear attraction'] },
          { id: 'p3', text: 'It loses its outer electron more easily', marks: 1, accept: ['loses electron more easily', 'easier to lose an electron', 'given up more readily', 'electron removed more easily'] },
        ],
        model: 'Potassium has more electron shells than lithium, so its outer electron is further from the nucleus and less strongly attracted. It loses that electron more easily, so potassium reacts more vigorously.',
        guide: 'Compare the atoms, then link the structure to the loss of the outer electron.',
        explain: 'Do not just say “potassium is bigger”. Explain why size changes the electron loss.',
      },
      {
        id: 'chem-atomic-ex3', command: 'Explain', marks: 3, section: 's4', objectives: ['o5'],
        prompt: 'Explain why the formula of magnesium chloride is MgCl₂.',
        type: 'short',
        points: [
          { id: 'p1', text: 'Magnesium forms Mg²⁺', marks: 1, accept: ['mg2+', 'magnesium loses two electrons', 'mg 2+', 'magnesium ion has a 2+ charge'] },
          { id: 'p2', text: 'Chlorine forms Cl⁻', marks: 1, accept: ['cl-', 'chlorine gains one electron', 'chloride ion has a 1- charge', 'chloride is -1'] },
          { id: 'p3', text: 'Two chloride ions balance one magnesium ion', marks: 1, accept: ['two chloride ions', '2 cl-', 'charges must balance', 'total charge is zero', '2 chloride for every magnesium'] },
        ],
        model: 'Magnesium loses two electrons to form Mg²⁺. Each chlorine gains one electron to form Cl⁻. Two Cl⁻ ions are needed to balance the 2+ charge, so the formula is MgCl₂.',
        guide: 'Show the charge on each ion, then show how the charges balance.',
        explain: 'The compound must be electrically neutral overall, so the total positive and negative charges are equal.',
      },
    ],
  },

  {
    id: 'chem-rates',
    subject: 'chemistry',
    title: 'Rates of reaction',
    subtitle: 'Collision theory, changing conditions and measuring rate',
    year: 11,
    tier: 'Combined and Triple',
    minutes: 34,
    difficulty: 3,
    objectives: [
      { id: 'o1', text: 'Explain rate using collision theory and activation energy' },
      { id: 'o2', text: 'Explain how concentration, temperature, surface area, pressure and catalysts affect rate' },
      { id: 'o3', text: 'Calculate the rate of reaction from data and graphs' },
      { id: 'o4', text: 'Describe how the rate can be measured practically' },
    ],
    prerequisites: [],
    keyTerms: [
      { term: 'Activation energy', meaning: 'The minimum energy particles need to collide successfully.' },
      { term: 'Collision theory', meaning: 'Particles must collide with enough energy for a reaction to happen.' },
      { term: 'Catalyst', meaning: 'A substance that speeds up a reaction by lowering activation energy, without being used up.' },
      { term: 'Rate', meaning: 'The change in amount of reactant or product per unit time.' },
    ],
    keyFacts: [
      'Rate increases when successful collisions happen more often.',
      'Temperature increases both collision frequency and the energy of particles.',
      'A catalyst lowers activation energy and is not used up.',
      'A steeper gradient on a graph means a faster rate.',
    ],
    misconceptions: [
      'Saying a catalyst increases the yield. It speeds the reaction; it does not change how much product forms.',
      'Saying rate increases because particles get bigger. Surface area matters because more particles are exposed.',
      'Thinking the rate stays constant. It usually slows because reactant concentration falls.',
    ],
    summary: [
      'Reactions need collisions with at least the activation energy.',
      'Concentration, pressure, surface area and temperature change the frequency or energy of collisions.',
      'Catalysts provide an alternative path with lower activation energy.',
      'Rate = amount of reactant used or product formed ÷ time.',
    ],
    sections: [
      {
        id: 's1',
        title: 'Collision theory',
        minutes: 8,
        blocks: [
          {
            type: 'text',
            html: '<p>Particles must collide for a reaction to happen. Not every collision works: the particles also need enough energy. The minimum energy needed is the <strong>activation energy</strong>.</p>',
          },
          { type: 'formula', label: 'Rate', body: 'rate = amount of reactant used or product formed ÷ time', note: 'Units depend on what is measured, such as cm³/s or g/min.' },
          {
            type: 'text',
            html: '<p>Anything that increases the number of successful collisions per second increases the rate. That can mean more collisions, or the same number of collisions with more energy.</p>',
          },
          {
            type: 'callout', tone: 'misconception', title: 'Catalysts and yield',
            html: '<p>A catalyst lowers the activation energy, so more collisions are successful. It does not add more reactant, so it does not increase the amount of product made.</p>',
          },
          {
            type: 'check',
            question: {
              id: 'chem-rates-c1', type: 'gap', marks: 1,
              prompt: 'The minimum energy needed for a successful collision is called the ________________ energy.',
              accepts: ['activation'],
              explain: 'Particles below the activation energy bounce apart without reacting.',
              hint: 'It is the energy needed to start the reaction.',
            },
          },
        ],
      },
      {
        id: 's2',
        title: 'Changing the conditions',
        minutes: 9,
        blocks: [
          {
            type: 'list', items: [
              'Concentration: more particles in the same volume means more frequent collisions, so a faster rate.',
              'Pressure (gases): particles are closer together, so collisions are more frequent.',
              'Surface area: smaller pieces expose more particles to collisions.',
              'Temperature: particles move faster, so collisions are more frequent and more energetic. A larger proportion have the activation energy.',
              'Catalyst: lowers the activation energy, so more collisions are successful.',
            ],
          },
          {
            type: 'text',
            html: '<p>In each case, the same explanation works: more successful collisions per second. Use the phrase “successful collisions” rather than “more collisions” on its own, because energy matters too.</p>',
          },
          {
            type: 'check',
            question: {
              id: 'chem-rates-c2', type: 'mcq', marks: 1,
              prompt: 'Marble chips react with acid. Which change makes the reaction faster?',
              options: ['Use larger chips', 'Use powdered marble of the same mass', 'Lower the temperature', 'Dilute the acid'],
              answer: 1,
              explain: 'Powder has a much larger surface area, so acid particles collide with more marble particles.',
              hint: 'Which option exposes more surface?',
            },
          },
          {
            type: 'callout', tone: 'tip', title: 'The same reason, different words',
            html: '<p>Temperature has a double effect: particles collide more often <em>and</em> more of them have enough energy. This is why a temperature rise often has a bigger effect than a small concentration change.</p>',
          },
        ],
      },
      {
        id: 's3',
        title: 'Graphs and calculating rate',
        minutes: 8,
        blocks: [
          {
            type: 'text',
            html: '<p>When a product is formed, the graph rises and then flattens as the reactants run out. The gradient shows the rate: steep at the start, gentle near the end.</p>',
          },
          {
            type: 'steps',
            title: 'Worked example',
            problem: 'A reaction produces 96 cm³ of gas in 8 minutes. Calculate the mean rate.',
            steps: [
              { do: 'Choose the formula.', why: 'rate = volume ÷ time.' },
              { do: 'Substitute the values.', why: '96 ÷ 8.' },
              { do: 'Give the unit.', why: '12 cm³/min.' },
            ],
            answer: '12 cm³/min',
            practice: { prompt: 'A reaction produces 75 cm³ of gas in 5 minutes. What is the mean rate in cm³/min?', answer: 15, tolerance: 0.01, mode: 'numeric', solution: '75 ÷ 5 = 15 cm³/min.' },
          },
          {
            type: 'callout', tone: 'exam', title: 'Tangent, not average',
            html: '<p>To find the rate at a particular moment, draw a tangent to the curve at that time and find its gradient. A mean rate from the start is different.</p>',
          },
          {
            type: 'check',
            question: {
              id: 'chem-rates-c3', type: 'numeric', marks: 1,
              prompt: 'A graph shows 40 cm³ of gas produced after 10 seconds. What is the mean rate in cm³/s?',
              answer: 4, tolerance: 0.01, unit: 'cm³/s',
              explain: '40 ÷ 10 = 4 cm³/s.',
              hint: 'Divide the volume by the time.',
            },
          },
        ],
      },
      {
        id: 's4',
        title: 'Measuring rate: the disappearing cross',
        minutes: 8,
        blocks: [
          {
            type: 'text',
            html: '<p>Sodium thiosulfate solution reacts with dilute hydrochloric acid to make a cloudy yellow precipitate of sulfur. A printed cross under the flask disappears as the sulfur forms.</p>',
          },
          {
            type: 'steps',
            title: 'The method',
            problem: 'How do you investigate the effect of concentration on rate?',
            steps: [
              { do: 'Put a fixed volume of sodium thiosulfate in a flask over a printed cross.', why: 'The cross is the visual end point.' },
              { do: 'Add a fixed volume of acid and start the timer.', why: 'The reaction begins immediately.' },
              { do: 'Stop the timer when the cross can no longer be seen.', why: 'This measures how long the reaction takes.' },
              { do: 'Repeat with different concentrations and calculate 1 ÷ time.', why: 'A shorter time means a faster rate.' },
            ],
            answer: 'Time for the cross to disappear at each concentration.',
          },
          {
            type: 'list', items: [
              'Independent variable: concentration of sodium thiosulfate.',
              'Dependent variable: time for the cross to disappear.',
              'Controls: volume of acid, temperature, same cross and same observer.',
              'Safety: dilute acid is an irritant; sulfur dioxide is produced in small amounts, so work in a ventilated room.',
            ],
          },
          {
            type: 'callout', tone: 'misconception', title: 'Same observer',
            html: '<p>“When the cross disappears” is a human judgement. Use the same person for every trial, or a light sensor, so the end point is consistent.</p>',
          },
          {
            type: 'check',
            question: {
              id: 'chem-rates-c4', type: 'mcq', marks: 1,
              prompt: 'Why is the time for the cross to disappear a measure of rate?',
              options: ['It measures the mass of sulfur', 'A shorter time means the reaction is faster', 'It shows the activation energy', 'It measures the temperature'],
              answer: 1,
              explain: 'The cross disappears when enough sulfur has formed. Less time means the precipitate formed faster.',
              hint: 'Think about what a shorter time tells you.',
            },
          },
        ],
      },
    ],
    flashcards: [
      { id: 'chem-rates-f1', front: 'What is activation energy?', back: 'The minimum energy particles need for a successful collision', tag: 'Collision theory' },
      { id: 'chem-rates-f2', front: 'How does a catalyst increase rate?', back: 'It lowers the activation energy', tag: 'Catalysts' },
      { id: 'chem-rates-f3', front: 'Why does increasing concentration increase rate?', back: 'More particles in the same volume, so more frequent successful collisions', tag: 'Factors' },
      { id: 'chem-rates-f4', front: 'Why does surface area affect rate?', back: 'More exposed particles, so more collisions per second', tag: 'Factors' },
      { id: 'chem-rates-f5', front: 'Rate equation', back: 'amount of reactant used or product formed ÷ time', tag: 'Maths skills' },
      { id: 'chem-rates-f6', front: 'Why does the rate usually slow down over time?', back: 'Reactant concentration falls, so fewer collisions happen', tag: 'Graphs' },
    ],
    skillsCheck: [
      {
        id: 'chem-rates-sk1', type: 'mcq', marks: 1, section: 's2',
        prompt: 'Which change does NOT increase the rate of a reaction between a solid and an acid?',
        options: ['Heating the acid', 'Using a more concentrated acid', 'Grinding the solid into powder', 'Adding water to the acid'],
        answer: 3,
        explain: 'Adding water dilutes the acid, so collisions become less frequent and the rate falls.',
        objectives: ['o2'],
      },
      {
        id: 'chem-rates-sk2', type: 'gap', marks: 1, section: 's1',
        prompt: 'A catalyst speeds up a reaction by lowering the ________________ energy.',
        accepts: ['activation'],
        explain: 'With a lower activation energy, more collisions are successful.',
        objectives: ['o1'],
      },
      {
        id: 'chem-rates-sk3', type: 'short', marks: 3, section: 's2',
        prompt: 'Explain why increasing the temperature increases the rate of reaction.',
        points: [
          { id: 'p1', text: 'Particles move faster and collide more often', marks: 1, accept: ['move faster', 'collide more often', 'more frequent collisions', 'greater collision frequency', 'faster particles'] },
          { id: 'p2', text: 'More particles have at least the activation energy', marks: 1, accept: ['more energy', 'more particles have the activation energy', 'more successful collisions', 'collisions are more energetic', 'greater proportion with enough energy'] },
          { id: 'p3', text: 'So the rate increases', marks: 1, accept: ['rate increases', 'reaction is faster', 'more reactions per second', 'rate goes up'] },
        ],
        model: 'At a higher temperature, particles move faster and collide more frequently. More collisions have at least the activation energy, so there are more successful collisions per second and the rate increases.',
        explain: 'Both effects matter: frequency and energy. State both for full marks.',
        objectives: ['o2'],
      },
      {
        id: 'chem-rates-sk4', type: 'numeric', marks: 1, section: 's3',
        prompt: 'A reaction produces 96 cm³ of gas in 8 minutes. Calculate the mean rate in cm³/min.',
        answer: 12, tolerance: 0.05, unit: 'cm³/min',
        explain: '96 ÷ 8 = 12 cm³/min.',
        objectives: ['o3'],
      },
      {
        id: 'chem-rates-sk5', type: 'short', marks: 2, section: 's2',
        prompt: 'Explain why powdered calcium carbonate reacts faster than the same mass of large chips.',
        points: [
          { id: 'p1', text: 'Powder has a larger surface area', marks: 1, accept: ['larger surface area', 'bigger surface area', 'more surface exposed', 'greater surface area'] },
          { id: 'p2', text: 'So acid particles collide with it more frequently', marks: 1, accept: ['more collisions', 'collide more often', 'more frequent collisions', 'more successful collisions per second'] },
        ],
        model: 'Powder has a much larger surface area than large chips, so acid particles collide with the calcium carbonate more frequently and the rate increases.',
        explain: 'Surface area alone is a feature. The mark is for linking it to collisions.',
        objectives: ['o2'],
      },
      {
        id: 'chem-rates-sk6', type: 'short', marks: 2, section: 's3',
        prompt: 'The graph of gas produced against time becomes less steep. Explain why.',
        points: [
          { id: 'p1', text: 'The reactants are being used up', marks: 1, accept: ['reactants used up', 'concentration falls', 'less reactant remains', 'reactant concentration decreases'] },
          { id: 'p2', text: 'So there are fewer collisions and the rate decreases', marks: 1, accept: ['fewer collisions', 'rate decreases', 'fewer successful collisions', 'reaction slows down'] },
        ],
        model: 'As the reaction continues, the reactants are used up and their concentration falls. Fewer successful collisions happen each second, so the rate decreases and the graph flattens.',
        explain: 'The gradient measures rate. A falling gradient means fewer successful collisions.',
        objectives: ['o3'],
      },
    ],
    exam: [
      {
        id: 'chem-rates-ex1', command: 'Explain', marks: 3, section: 's2', objectives: ['o2'],
        prompt: 'Explain why increasing the concentration of hydrochloric acid increases the rate of reaction with magnesium.',
        type: 'short',
        points: [
          { id: 'p1', text: 'There are more acid particles in the same volume', marks: 1, accept: ['more particles in the same volume', 'more acid particles', 'higher concentration of particles', 'more particles per unit volume'] },
          { id: 'p2', text: 'So collisions with magnesium are more frequent', marks: 1, accept: ['more frequent collisions', 'collide more often', 'more collisions per second', 'greater frequency of collisions'] },
          { id: 'p3', text: 'More successful collisions per second increases the rate', marks: 1, accept: ['more successful collisions', 'rate increases', 'faster reaction'] },
        ],
        model: 'A more concentrated acid has more acid particles in the same volume. They collide with the magnesium surface more frequently, so there are more successful collisions per second and the rate increases.',
        guide: 'Particles per volume, collision frequency, then rate. Keep the chain in that order.',
        explain: 'Do not say the particles are “stronger”. Concentration changes how often they collide.',
      },
      {
        id: 'chem-rates-ex2', command: 'Describe', marks: 4, section: 's4', objectives: ['o4'],
        prompt: 'Describe how you would investigate the effect of temperature on the rate of reaction between sodium thiosulfate and hydrochloric acid.',
        type: 'short',
        points: [
          { id: 'p1', text: 'Measure the time for the cross to disappear', marks: 1, accept: ['time for cross to disappear', 'cross disappears', 'time until the cross is hidden', 'stopwatch until cross invisible'] },
          { id: 'p2', text: 'Change the temperature of the solutions', marks: 1, accept: ['change temperature', 'different temperatures', 'heat the solutions', 'water bath at different temperatures'] },
          { id: 'p3', text: 'Keep concentration and volumes constant', marks: 1, accept: ['same concentration', 'same volume', 'control concentration', 'fixed volumes of acid and thiosulfate'] },
          { id: 'p4', text: 'Repeat and use the same observer or a light sensor', marks: 1, accept: ['repeat', 'same observer', 'light sensor', 'calculate a mean', 'average'] },
        ],
        model: 'Put a fixed volume and concentration of sodium thiosulfate over a printed cross. Heat it to a chosen temperature, add a fixed volume of acid and start a timer. Stop when the cross disappears. Repeat at different temperatures, use the same observer and calculate a mean.',
        guide: 'Independent variable, dependent variable, controls, reliability. Four marks, four ideas.',
        explain: 'The disappearing cross is a visual end point, so consistency between trials matters.',
      },
      {
        id: 'chem-rates-ex3', command: 'Calculate', marks: 2, section: 's3', objectives: ['o3'],
        prompt: 'In a reaction, 240 cm³ of gas is collected in 4 minutes. Calculate the mean rate of reaction in cm³/s.',
        type: 'numeric', answer: 1, tolerance: 0.02, unit: 'cm³/s',
        guide: 'Convert 4 minutes to 240 seconds, then divide the volume by the time.',
        model: '4 minutes = 240 s. Rate = 240 ÷ 240 = 1 cm³/s.',
        explain: 'The unit in the question is per second, so the time must be in seconds.',
      },
    ],
  },
];
