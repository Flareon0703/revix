/** Computer Science: binary and data representation. */

export const computerScienceTopics = [
  {
    id: 'cs-binary',
    subject: 'computer-science',
    title: 'Binary and data representation',
    subtitle: 'Denary, binary, hexadecimal, characters, images and sound',
    year: 10,
    tier: 'GCSE Computer Science',
    minutes: 36,
    difficulty: 3,
    objectives: [
      { id: 'o1', text: 'Convert between denary and binary' },
      { id: 'o2', text: 'Convert between binary and hexadecimal' },
      { id: 'o3', text: 'Add binary numbers and explain overflow' },
      { id: 'o4', text: 'Explain how characters, images and sound are represented' },
      { id: 'o5', text: 'Calculate the size of an image or sound file' },
    ],
    prerequisites: [],
    keyTerms: [
      { term: 'Bit', meaning: 'A binary digit: 0 or 1. The smallest unit of data.' },
      { term: 'Byte', meaning: 'Eight bits. One byte can store 256 different values.' },
      { term: 'Hexadecimal', meaning: 'Base 16, using 0–9 and A–F. Each hex digit represents four bits.' },
      { term: 'Resolution', meaning: 'The number of pixels in an image, or the number of samples per second for sound.' },
      { term: 'Colour depth', meaning: 'The number of bits used to represent the colour of one pixel.' },
    ],
    keyFacts: [
      'Place values double in binary: 128, 64, 32, 16, 8, 4, 2, 1.',
      'One hex digit represents exactly four binary digits.',
      'Two 4-bit nibbles make one byte.',
      'Image size in bits = width × height × colour depth.',
    ],
    misconceptions: [
      'Reading binary right to left when converting. Start from the leftmost place value and work right.',
      'Thinking 10 in binary is the same as 10 in denary. Binary 10 means 2.',
      'Thinking hexadecimal is only for programmers. It is a compact, readable way to represent binary.',
    ],
    summary: [
      'Binary is base 2. Each column is worth twice the one on its right.',
      'Hex groups four bits into one character, so long binary strings become shorter.',
      'Binary addition uses carry rules; an extra carry beyond the fixed width causes overflow.',
      'Images, sound and text all become patterns of bits.',
    ],
    sections: [
      {
        id: 's1',
        title: 'Denary and binary',
        minutes: 8,
        blocks: [
          {
            type: 'text',
            html: '<p>Computers store data as binary: patterns of 0s and 1s. In denary (base 10), each column is ten times the one to its right. In binary (base 2), each column is twice the one to its right.</p>',
          },
          { type: 'formula', label: '8-bit place values', body: '128 &nbsp; 64 &nbsp; 32 &nbsp; 16 &nbsp; 8 &nbsp; 4 &nbsp; 2 &nbsp; 1', note: 'If a bit is 1, include that place value. If it is 0, do not.' },
          {
            type: 'steps',
            title: 'Binary to denary',
            problem: 'Convert 1011 0110 to denary.',
            steps: [
              { do: 'Write the place values above the bits.', why: '128, 64, 32, 16, 8, 4, 2, 1.' },
              { do: 'Add the values where the bit is 1.', why: '128 + 32 + 16 + 4 + 2.' },
              { do: 'Add them up.', why: '182.' },
            ],
            answer: '182',
            practice: { prompt: 'Convert 0010 1101 to denary.', answer: 45, tolerance: 0.01, mode: 'numeric', solution: '32 + 8 + 4 + 1 = 45.' },
          },
          {
            type: 'steps',
            title: 'Denary to binary',
            problem: 'Convert 77 to an 8-bit binary number.',
            steps: [
              { do: 'Find the largest place value that fits.', why: '64 fits; 128 does not. Write 1 in the 64 column.' },
              { do: 'Subtract 64 from 77.', why: '13 remains.' },
              { do: 'Continue with 8, 4 and 1.', why: '13 = 8 + 4 + 1, so those columns are 1. The rest are 0.' },
            ],
            answer: '0100 1101',
          },
          {
            type: 'callout', tone: 'tip', title: 'Check by adding',
            html: '<p>Always convert your binary answer back to denary. If it does not match, a place value is in the wrong column.</p>',
          },
          {
            type: 'check',
            question: {
              id: 'cs-bin-c1', type: 'numeric', marks: 1,
              prompt: 'Convert the binary number 0101 1010 to denary.',
              answer: 90, tolerance: 0.01,
              explain: '64 + 16 + 8 + 2 = 90.',
              hint: 'Add 64, 16, 8 and 2.',
            },
          },
        ],
      },
      {
        id: 's2',
        title: 'Hexadecimal',
        minutes: 7,
        blocks: [
          {
            type: 'text',
            html: '<p>Hexadecimal is base 16. It uses 0–9 and A–F, where A = 10, B = 11, C = 12, D = 13, E = 14 and F = 15. One hex digit represents four bits, so a byte is two hex digits.</p>',
          },
          {
            type: 'steps',
            title: 'Binary to hex',
            problem: 'Convert 1101 0111 to hexadecimal.',
            steps: [
              { do: 'Split the byte into two nibbles.', why: '1101 and 0111.' },
              { do: 'Convert each nibble to denary.', why: '1101 = 13 and 0111 = 7.' },
              { do: 'Write the hex digits.', why: '13 is D, 7 is 7. The answer is D7.' },
            ],
            answer: 'D7',
          },
          {
            type: 'text',
            html: '<p>Hexadecimal is used because it is shorter and easier for humans to read than binary, and easy for computers to convert. Colour codes such as #5A3BF5 are written in hex. Each pair of digits represents the red, green and blue values.</p>',
          },
          {
            type: 'check',
            question: {
              id: 'cs-bin-c2', type: 'gap', marks: 1,
              prompt: 'In hexadecimal, the digit F represents the denary value ________________.',
              accepts: ['15', 'fifteen'],
              explain: 'A = 10, B = 11, C = 12, D = 13, E = 14, F = 15.',
              hint: 'Count on from A = 10.',
            },
          },
        ],
      },
      {
        id: 's3',
        title: 'Adding binary and overflow',
        minutes: 8,
        blocks: [
          {
            type: 'text',
            html: '<p>Binary addition follows four rules: 0 + 0 = 0, 1 + 0 = 1, 1 + 1 = 10 (write 0, carry 1), and 1 + 1 + 1 = 11 (write 1, carry 1). Work from the rightmost bit.</p>',
          },
          {
            type: 'steps',
            title: 'Worked example',
            problem: 'Add 0101 1010 and 0011 0111.',
            steps: [
              { do: 'Add the 1s column: 0 + 1 = 1.', why: 'No carry.' },
              { do: 'Add the 2s column: 1 + 1 = 10.', why: 'Write 0, carry 1.' },
              { do: 'Continue with the carry through each column.', why: 'The carry is added as a third bit.' },
              { do: 'Check the result in denary.', why: '90 + 55 = 145, so the result should be 1001 0001.' },
            ],
            answer: '1001 0001',
          },
          {
            type: 'callout', tone: 'misconception', title: 'Overflow',
            html: '<p>If an 8-bit addition produces a 9th carry bit, the result does not fit in 8 bits. This is overflow. The extra bit is lost or causes an error.</p>',
          },
          {
            type: 'text',
            html: '<p>A <strong>left shift</strong> by one place multiplies a binary integer by 2. A <strong>right shift</strong> divides by 2. Bits shifted off the end are lost.</p>',
          },
          {
            type: 'check',
            question: {
              id: 'cs-bin-c3', type: 'mcq', marks: 1,
              prompt: 'An 8-bit register holds 1111 1111 and 1 is added. What is the problem?',
              options: ['The answer is 0, so nothing changed', 'Overflow: the result needs 9 bits', 'The register becomes hexadecimal', 'The computer rounds the answer'],
              answer: 1,
              explain: '1111 1111 + 1 = 1 0000 0000, which needs nine bits.',
              hint: 'Count the bits in the correct answer.',
            },
          },
        ],
      },
      {
        id: 's4',
        title: 'Characters, images and sound',
        minutes: 9,
        blocks: [
          {
            type: 'text',
            html: '<p>All data is stored as bits, but the meaning depends on the format.</p>',
          },
          {
            type: 'list', items: [
              'Characters: each character has a code. ASCII uses 7 or 8 bits; Unicode uses more bits so it can represent many languages and symbols.',
              'Images: each pixel has a binary colour value. Resolution is the number of pixels; colour depth is the bits per pixel.',
              'Sound: an analogue wave is sampled at intervals. Sample rate is the number of samples per second; bit depth is the bits per sample.',
            ],
          },
          { type: 'formula', label: 'Image file size', body: 'bits = width × height × colour depth', note: 'Divide by 8 for bytes, then by 1000 or 1024 for kilobytes.' },
          {
            type: 'steps',
            title: 'Worked example',
            problem: 'An image is 800 × 600 pixels with a colour depth of 24 bits. Calculate its size in bytes.',
            steps: [
              { do: 'Multiply width by height.', why: '800 × 600 = 480,000 pixels.' },
              { do: 'Multiply by the colour depth.', why: '480,000 × 24 = 11,520,000 bits.' },
              { do: 'Divide by 8 to get bytes.', why: '1,440,000 bytes.' },
            ],
            answer: '1,440,000 bytes',
            practice: { prompt: 'An image is 100 × 100 pixels at 8-bit colour depth. Calculate its size in bytes.', answer: 10000, tolerance: 0.5, mode: 'numeric', solution: '100 × 100 × 8 = 80,000 bits, and 80,000 ÷ 8 = 10,000 bytes.' },
          },
          {
            type: 'text',
            html: '<p>For sound, the file size in bits is the sample rate × bit depth × duration in seconds. A higher sample rate or bit depth gives a more accurate recording, but a larger file.</p>',
          },
          {
            type: 'check',
            question: {
              id: 'cs-bin-c4', type: 'short', marks: 2,
              prompt: 'Explain the difference between sample rate and bit depth.',
              points: [
                { id: 'p1', text: 'Sample rate is the number of samples taken per second', marks: 1, accept: ['samples per second', 'how often samples are taken', 'number of samples per second', 'samples taken each second'] },
                { id: 'p2', text: 'Bit depth is the number of bits used for each sample', marks: 1, accept: ['bits per sample', 'number of bits for each sample', 'bits used per sample', 'how many bits per sample'] },
              ],
              model: 'Sample rate is how many samples are taken each second. Bit depth is how many bits are used to store each sample.',
              explain: 'One describes how often; the other describes how detailed each measurement is.',
              hint: 'One is about frequency, the other about precision.',
            },
          },
        ],
      },
    ],
    flashcards: [
      { id: 'cs-binary-f1', front: 'What is a bit?', back: 'A binary digit, 0 or 1', tag: 'Basics' },
      { id: 'cs-binary-f2', front: '8-bit place values', back: '128, 64, 32, 16, 8, 4, 2, 1', tag: 'Binary' },
      { id: 'cs-binary-f3', front: 'Convert 1111 1111 to denary', back: '255', tag: 'Binary' },
      { id: 'cs-binary-f4', front: 'How many bits does one hex digit represent?', back: '4 bits (one nibble)', tag: 'Hexadecimal' },
      { id: 'cs-binary-f5', front: 'Image file size formula', back: 'width × height × colour depth (in bits)', tag: 'Data representation' },
      { id: 'cs-binary-f6', front: 'What is overflow?', back: 'A result that does not fit in the available number of bits', tag: 'Binary addition' },
    ],
    skillsCheck: [
      {
        id: 'cs-bin-sk1', type: 'numeric', marks: 1, section: 's1',
        prompt: 'Convert 1011 to denary.',
        answer: 11, tolerance: 0.01,
        explain: '8 + 2 + 1 = 11.',
        objectives: ['o1'],
      },
      {
        id: 'cs-bin-sk2', type: 'gap', marks: 1, section: 's2',
        prompt: 'The hexadecimal digit B represents the denary value ________________.',
        accepts: ['11', 'eleven'],
        explain: 'A = 10, B = 11.',
        objectives: ['o2'],
      },
      {
        id: 'cs-bin-sk3', type: 'short', marks: 2, section: 's2',
        prompt: 'Explain why programmers use hexadecimal instead of binary.',
        points: [
          { id: 'p1', text: 'Hexadecimal is shorter and easier to read', marks: 1, accept: ['shorter', 'easier to read', 'more compact', 'fewer digits', 'less likely to make mistakes'] },
          { id: 'p2', text: 'Each hex digit represents four bits, so conversion is simple', marks: 1, accept: ['four bits', '4 bits', 'one nibble', 'directly converts', 'easy to convert'] },
        ],
        model: 'Hex is much shorter than binary and easier for humans to read and check. Each hex digit represents exactly four bits, so conversion between hex and binary is simple.',
        explain: 'Two marks: readability and the four-bit relationship.',
        objectives: ['o2'],
      },
      {
        id: 'cs-bin-sk4', type: 'numeric', marks: 2, section: 's4',
        prompt: 'An image is 200 × 150 pixels with an 8-bit colour depth. Calculate its size in bytes.',
        answer: 30000, tolerance: 0.5,
        explain: '200 × 150 × 8 = 240,000 bits. 240,000 ÷ 8 = 30,000 bytes.',
        objectives: ['o5'],
      },
      {
        id: 'cs-bin-sk5', type: 'mcq', marks: 1, section: 's3',
        prompt: 'A 4-bit register holds 1111. Adding 0001 produces which result, and what problem occurs?',
        options: ['0000 with overflow', '1000 with no overflow', '1111 with no overflow', '0001 with underflow'],
        answer: 0,
        explain: '1111 + 0001 = 1 0000, which needs 5 bits. The extra carry overflows a 4-bit register.',
        objectives: ['o3'],
      },
      {
        id: 'cs-bin-sk6', type: 'short', marks: 2, section: 's4',
        prompt: 'Explain why Unicode is needed as well as ASCII.',
        points: [
          { id: 'p1', text: 'ASCII has a limited number of characters', marks: 1, accept: ['ascii is limited', 'only 128 characters', 'not enough characters', 'limited character set', '256 characters at most'] },
          { id: 'p2', text: 'Unicode can represent many languages and symbols', marks: 1, accept: ['many languages', 'wider range of characters', 'more symbols', 'emoji', 'international characters'] },
        ],
        model: 'ASCII can only represent a small set of characters, mainly English letters and symbols. Unicode uses more bits and can represent characters from many languages as well as symbols and emoji.',
        explain: 'ASCII is limited; Unicode is international.',
        objectives: ['o4'],
      },
    ],
    exam: [
      {
        id: 'cs-bin-ex1', command: 'Convert', marks: 2, section: 's1', objectives: ['o1'],
        prompt: 'Convert the denary number 45 to an 8-bit binary number.',
        type: 'gap', accepts: ['00101101', '101101', '0010 1101'],
        guide: 'Use place values: 32 + 8 + 4 + 1 = 45. Write 1 in those columns and 0 elsewhere.',
        model: '45 = 32 + 8 + 4 + 1, so the 8-bit binary is 0010 1101.',
        explain: 'Leading zeros are usually required in an 8-bit answer.',
      },
      {
        id: 'cs-bin-ex2', command: 'Explain', marks: 2, section: 's2', objectives: ['o2'],
        prompt: 'Explain why hexadecimal is used to represent binary data in computer science.',
        type: 'short',
        points: [
          { id: 'p1', text: 'Hex is shorter and easier for humans to read', marks: 1, accept: ['shorter', 'easier to read', 'more compact', 'less error prone', 'easier for humans'] },
          { id: 'p2', text: 'Each hex digit represents four bits', marks: 1, accept: ['four bits', '4 bits', 'nibble', 'easy to convert to binary'] },
        ],
        model: 'Hexadecimal is more compact than binary, so it is easier to read and less likely to be mistyped. Each hex digit represents four bits, which makes conversion to and from binary simple.',
        guide: 'Give one reason about people and one about the conversion.',
        explain: 'Do not say hex is faster for the computer. The benefit is for humans.',
      },
      {
        id: 'cs-bin-ex3', command: 'Calculate', marks: 3, section: 's4', objectives: ['o5'],
        prompt: 'An image is 640 × 480 pixels with a colour depth of 24 bits. Calculate its size in bytes. Show your working.',
        type: 'numeric', answer: 921600, tolerance: 50,
        guide: 'Multiply width × height × colour depth to get bits, then divide by 8.',
        model: '640 × 480 × 24 = 7,372,800 bits. 7,372,800 ÷ 8 = 921,600 bytes.',
        explain: 'A common error is forgetting to divide by 8. Bits are not bytes.',
      },
      {
        id: 'cs-bin-ex4', command: 'Explain', marks: 3, section: 's4', objectives: ['o4'],
        prompt: 'Explain how sound is recorded digitally and how the sample rate affects the recording.',
        type: 'short',
        points: [
          { id: 'p1', text: 'An analogue wave is sampled at regular intervals', marks: 1, accept: ['sample the wave', 'samples at intervals', 'measure the wave', 'take samples', 'analogue to digital'] },
          { id: 'p2', text: 'Each sample is stored as a number of bits', marks: 1, accept: ['bits per sample', 'stored as bits', 'bit depth', 'binary value for each sample'] },
          { id: 'p3', text: 'A higher sample rate gives a more accurate recording and a larger file', marks: 1, accept: ['more accurate', 'better quality', 'closer to the original', 'larger file', 'more data'] },
        ],
        model: 'The analogue sound wave is measured at regular intervals and each measurement is stored as a binary number. A higher sample rate takes more measurements per second, which reproduces the wave more accurately and creates a larger file.',
        guide: 'Explain sampling, storage and the effect of the rate.',
        explain: 'Higher sample rate means more detail, not more volume.',
      },
    ],
  },
];
