/**
 * REVIX Tutor
 * -----------
 * A built-in tutor that answers from the open topic's lesson content. It is
 * deliberately not a general chatbot: it does not invent facts, and it does not
 * hand over answers to questions the student is currently working on.
 */

import { normalise } from './marking.js';

const COMMAND_WORDS = {
  state: 'Give a short, direct answer. One word or one sentence is enough. No explanation needed.',
  identify: 'Name the correct thing, person, process or part. You do not need to explain.',
  describe: 'Say what happens or what something is like. Include details and features, but do not explain causes.',
  explain: 'Give reasons. Link cause and effect, and use “because”. This usually needs more than one step.',
  calculate: 'Show your working and give the unit. Write the formula, substitute the values, then state the answer.',
  compare: 'Give similarities and differences. Use both subjects and comparative words such as “whereas” and “both”.',
  analyse: 'Break the idea into parts and explain how they work together. Use evidence and precise terminology.',
  evaluate: 'Give advantages and disadvantages, then a judgement. Say which matters more and why.',
  discuss: 'Present more than one view and support each with evidence, then reach a conclusion.',
  suggest: 'Apply your knowledge to a new situation. There is often more than one valid answer.',
  'to what extent': 'Give a balanced argument, then say how far you agree. Support the judgement.',
};

const GREETINGS = ['hi', 'hello', 'hey', 'good morning', 'good afternoon', 'yo'];

function words(message) {
  return normalise(message).split(' ').filter(Boolean);
}

function sentenceSplit(text) {
  return String(text)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function sectionText(section) {
  const parts = [];
  for (const block of section.blocks ?? []) {
    if (block.html) parts.push(block.html);
    if (block.items) parts.push(block.items.join('. '));
    if (block.problem) parts.push(block.problem);
    if (block.answer) parts.push(block.answer);
  }
  return sentenceSplit(parts.join(' ')).join(' ');
}

function scoreSection(section, tokens) {
  const haystack = `${section.title} ${sectionText(section)}`.toLowerCase();
  let score = 0;
  for (const token of tokens) {
    if (token.length < 3 || CONTENT_STOP.has(token)) continue;
    if (haystack.includes(token)) score += 1;
  }
  return score;
}

function relevantSection(topic, message) {
  const tokens = words(message);
  const sections = topic.sections ?? [];
  if (!sections.length) return null;
  const ranked = sections
    .map((s) => ({ s, score: scoreSection(s, tokens) }))
    .sort((a, b) => b.score - a.score);
  return ranked[0].score > 0 ? ranked[0].s : sections[0];
}

function firstIdeas(topic, limit = 3) {
  const ideas = [];
  for (const section of topic.sections ?? []) {
    const sentences = sentenceSplit(sectionText(section));
    if (sentences[0]) ideas.push(sentences[0]);
    if (ideas.length >= limit) break;
  }
  return ideas;
}

function findTerm(topic, message) {
  const q = normalise(message);
  return (topic.keyTerms ?? []).find((term) => {
    const word = normalise(term.term);
    return q.includes(word) || word.split(' ').some((w) => w.length > 4 && q.includes(w));
  });
}

const CONTENT_STOP = new Set([
  'the', 'and', 'for', 'are', 'was', 'were', 'has', 'had', 'not', 'but', 'can', 'will', 'shall',
  'may', 'might', 'must', 'you', 'they', 'them', 'she', 'her', 'his', 'him', 'our', 'its', 'it',
  'is', 'be', 'been', 'being', 'do', 'does', 'did', 'done', 'so', 'such', 'than', 'then', 'too',
  'very', 'just', 'also', 'over', 'under', 'between', 'through', 'during', 'before', 'after', 'again',
  'only', 'same', 'other', 'new', 'old', 'about', 'tell', 'explain', 'which', 'there', 'their',
  'would', 'could', 'should', 'please', 'really', 'thing', 'things', 'with', 'this', 'that', 'from',
  'into', 'your', 'mine', 'what', 'when', 'where', 'have', 'want', 'need', 'know', 'like', 'give',
  'show', 'more', 'some', 'help', 'understand', 'question', 'topic', 'lesson', 'work', 'mean', 'means',
]);

function findFlashcard(topic, message) {
  const content = words(message).filter((t) => t.length > 3 && !CONTENT_STOP.has(t));
  if (!content.length) return null;
  let best = null;
  let bestScore = 0;
  for (const card of topic.flashcards ?? []) {
    const hay = normalise(`${card.front} ${card.back}`);
    const score = content.filter((t) => hay.includes(t)).length;
    if (score > bestScore) { best = card; bestScore = score; }
  }
  return bestScore >= Math.min(2, content.length) ? best : null;
}

function cite(section) {
  return section ? `From your lesson: ${section.title}` : 'From your REVIX lesson';
}

function pickQuizQuestion(topic) {
  const pool = (topic.skillsCheck ?? []).filter((q) => q.type === 'mcq' || q.type === 'gap' || q.type === 'numeric');
  if (!pool.length) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function quizPrompt(question) {
  if (!question) return '';
  if (question.type === 'mcq') {
    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
    return `${question.prompt}\n\n${question.options.map((o, i) => `${letters[i]}) ${o}`).join('\n')}`;
  }
  return question.prompt;
}

/**
 * @param {object} input
 * @param {string} input.message
 * @param {object|null} input.topic
 * @param {object|null} input.activeQuestion
 * @param {Array} input.recommendations
 */
export function tutorReply({ message = '', topic = null, activeQuestion = null, recommendations = [] }) {
  const text = String(message ?? '').trim();
  const low = normalise(text);
  const tokens = words(text);

  if (!text) {
    return {
      text: 'Ask me about anything in this topic. I can explain an idea, give an example, hint at a question, or explain an exam command word.',
      chips: ['Explain this simply', 'Give me an example', 'What does “explain” mean?'],
      localOnly: true,
    };
  }

  if (!topic) {
    return {
      text: 'Open a topic first, then I can teach from that lesson. I do not have a general knowledge base: my answers come from the REVIX curriculum.',
      chips: ['What should I learn next?'],
      localOnly: true,
    };
  }

  if (!topic.sections?.length) {
    return {
      text: `“${topic.title}” is in your curriculum map, but your school upload did not include its lesson content. I will not invent it.\n\nYou can add your own notes to the topic, or import the topic and objectives from your school document.`,
      chips: ['What should I learn next?'],
      localOnly: true,
    };
  }

  // Command word questions
  const command = Object.keys(COMMAND_WORDS).find((word) => low.includes(word));
  if ((low.includes('command word') || low.includes('what does') || low.includes('mean in an exam'))
    && command && text.length < 80) {
    return {
      text: `“${command[0].toUpperCase()}${command.slice(1)}” asks you to ${COMMAND_WORDS[command].replace(/^[A-Z]/, (c) => c.toLowerCase())}\n\nIn this topic, an ${command} question would be marked on the ideas in the mark scheme, not on perfect wording.`,
      chips: ['Give me an example question', 'How do I improve my answers?'],
      localOnly: true,
    };
  }

  if (GREETINGS.includes(low) || low.startsWith('hello') || low.startsWith('hi ')) {
    const section = topic.sections[0];
    return {
      text: `Hello. Let's work on ${topic.title}.\n\nStart with this idea: ${sentenceSplit(sectionText(section))[0] ?? 'read the first section, then test yourself.'}\n\nWhat would you like to understand better?`,
      chips: ['Explain this simply', 'Give me an example', 'Quiz me'],
      cite: cite(section),
      localOnly: true,
    };
  }

  // Refuse to give away the answer to the active question.
  if (/(give|tell|show).*(answer|solution)|just the answer|what is the answer|solve (it|this)|do (it|this) for me|complete (it|this) for me|write (it|this) for me/.test(low) && activeQuestion) {
    return {
      text: `I will not give you the answer to a question you are working on. That would take the learning away.\n\nHere is a hint: ${activeQuestion.hint ?? 'underline the command word and the key subject terms, then ask what the question wants you to do with them.'}\n\nWhat is your first step?`,
      chips: ['Give me a hint', 'Explain the command word'],
      cite: 'Tutor policy: hints, not answers',
      localOnly: true,
    };
  }

  // Check a typed answer against the active question.
  if (activeQuestion && /(is this right|check my answer|mark my answer|did i get)/.test(low)) {
    return {
      text: `Type your answer to the question and I will mark it against the mark scheme. I will show which points you hit and which are missing, not just a score.`,
      chips: ['Give me a hint'],
      cite: cite(topic.sections.find((s) => s.id === activeQuestion.section)),
      localOnly: true,
    };
  }

  if (low.includes('hint') || low.includes('stuck') || low.includes('help me start')) {
    if (activeQuestion) {
      return {
        text: `Here is a hint, not the answer:\n\n${activeQuestion.hint ?? 'Break the question into the command word, the topic and the number of marks.'}\n\nLook at the lesson section “${topic.sections.find((s) => s.id === activeQuestion.section)?.title ?? topic.sections[0].title}” and try the first step.`,
        chips: ['Explain this simply', 'Quiz me'],
        cite: cite(topic.sections.find((s) => s.id === activeQuestion.section)),
        localOnly: true,
      };
    }
    const section = relevantSection(topic, text);
    return {
      text: `A useful hint for ${topic.title}: focus on the cause-and-effect chain. ${firstIdeas(topic, 1)[0] ?? ''}\n\nTell me which part is confusing and I will break it down.`,
      chips: ['Explain this simply', 'Give me an example'],
      cite: cite(section),
      localOnly: true,
    };
  }

  if (low.includes('quiz') || low.includes('test me') || low.includes('practice question')) {
    const question = pickQuizQuestion(topic);
    if (!question) {
      return {
        text: 'This topic does not have a quick question yet. Open the Skills Check to practise the full set.',
        chips: ['Explain this simply'],
        localOnly: true,
      };
    }
    return {
      text: `Try this one. No notes.\n\n${quizPrompt(question)}`,
      quiz: question,
      chips: ['Give me a hint', 'Explain this simply'],
      localOnly: true,
    };
  }

  if (/(simpl|easy|plain english|dumb it down|break it down)/.test(low)) {
    const section = relevantSection(topic, text);
    const ideas = (topic.summary ?? []).slice(0, 2);
    const terms = (topic.keyTerms ?? []).slice(0, 2)
      .map((t) => `${t.term}: ${t.meaning}`).join('\n');
    return {
      text: `In simple terms: ${ideas.join(' ') || firstIdeas(topic, 2).join(' ')}\n\n${terms ? `Words to know:\n${terms}\n\n` : ''}Do you want an example next, or a quick question?`,
      chips: ['Give me an example', 'Quiz me'],
      cite: cite(section),
    };
  }

  if (low.includes('example')) {
    const section = (topic.sections ?? []).find((s) => (s.blocks ?? []).some((b) => b.type === 'steps'));
    const stepsBlock = section?.blocks?.find((b) => b.type === 'steps');
    if (stepsBlock) {
      const first = stepsBlock.steps?.[0];
      return {
        text: `Here is an example from the lesson:\n\n${stepsBlock.problem}\n\nStart by asking: what is the first useful step? ${first ? `${first.do} ${first.why}` : ''}\n\nTry it yourself before you read the full worked solution.`,
        chips: ['Show me the method', 'Quiz me'],
        cite: cite(section),
      };
    }
    return {
      text: `A concrete example for ${topic.title}: ${(topic.keyFacts ?? [])[0] ?? firstIdeas(topic, 1)[0] ?? 'look at the first worked example in the lesson.'}`,
      chips: ['Explain this simply'],
      cite: cite(topic.sections[0]),
    };
  }

  if (/(method|steps|how do i|how to|walk me through)/.test(low)) {
    const section = relevantSection(topic, text);
    const steps = (section.blocks ?? []).find((b) => b.type === 'steps');
    if (steps) {
      return {
        text: `Method for ${topic.title.toLowerCase()}:\n\n${steps.steps.map((s, i) => `${i + 1}. ${s.do} ${s.why}`).join('\n')}\n\nNow cover the answer and try it without looking.`,
        chips: ['Quiz me', 'Give me an example'],
        cite: cite(section),
      };
    }
    return {
      text: `Work through it in this order:\n\n1. Underline the command word.\n2. Write down what the question is really asking.\n3. Recall the key idea from “${section.title}”.\n4. Answer in the number of marks the question gives.\n\n${firstIdeas(topic, 1)[0] ?? ''}`,
      chips: ['Quiz me', 'Explain this simply'],
      cite: cite(section),
    };
  }

  if (low.includes('what should i') || low.includes('what next') || low.includes('revision plan')) {
    const top = recommendations?.[0];
    return {
      text: top
        ? `Your best next step is: ${top.title}.\n\nWhy: ${top.why}`
        : 'Open the dashboard and I will show your next best step based on your evidence.',
      chips: ['Quiz me'],
      cite: 'Based on your recent REVIX evidence',
    };
  }

  if (/(improve|better|marks|exam technique)/.test(low)) {
    return {
      text: `To improve in ${topic.title}:\n\n1. Answer in the command word’s shape: ${Object.keys(COMMAND_WORDS).slice(2, 6).join(', ')} all need different responses.\n2. Use precise subject terms: ${(topic.keyTerms ?? []).slice(0, 3).map((t) => t.term).join(', ')}.\n3. Check every mark scheme point: if the question is worth 3 marks, make three separate points.\n\nTry an exam question and I will show you which points you missed.`,
      chips: ['Quiz me', 'Give me an example'],
      cite: 'Exam technique, built from this topic’s mark schemes',
    };
  }

  const term = findTerm(topic, text);
  if (term && (low.includes('what is') || low.includes('define') || low.includes('meaning') || tokens.length <= 4)) {
    return {
      text: `${term.term}: ${term.meaning}\n\n${(topic.keyFacts ?? [])[0] ? `Useful fact: ${topic.keyFacts[0]}` : ''}`,
      chips: ['Give me an example', 'Quiz me'],
      cite: cite(relevantSection(topic, text)),
    };
  }

  if (low.includes('summary') || low.includes('summarise') || low.includes('revise')) {
    return {
      text: `${topic.title} in four lines:\n\n${(topic.summary ?? []).map((s) => `• ${s}`).join('\n')}\n\nWant a quick question to check it?`,
      chips: ['Quiz me', 'Give me an example'],
      cite: cite(topic.sections[0]),
    };
  }

  const card = findFlashcard(topic, text);
  if (card && tokens.length <= 8) {
    return {
      text: `${card.front}\n\n${card.back}`,
      chips: ['Quiz me', 'Explain this simply'],
      cite: 'From this topic’s flashcards',
    };
  }

  const section = relevantSection(topic, text);
  const sentences = sentenceSplit(sectionText(section)).slice(0, 2);
  const onTopic = scoreSection(section, tokens) > 0;
  if (onTopic) {
    return {
      text: `Here is the key idea from “${section.title}”:\n\n${sentences.join(' ')}\n\n${(topic.keyTerms ?? [])[0] ? `Key term: ${topic.keyTerms[0].term} — ${topic.keyTerms[0].meaning}` : ''}\n\nWould you like an example, or a quick question?`,
      chips: ['Give me an example', 'Quiz me', 'Explain this simply'],
      cite: cite(section),
    };
  }

  return {
    text: `That is not covered in this topic’s lesson, and I will not guess.\n\nThis topic covers: ${(topic.objectives ?? []).map((o) => o.text).join('; ')}.\n\nAsk me about one of those, or check your specification for the detail you need.`,
    chips: ['Explain this simply', 'Quiz me'],
    cite: 'Tutor scope: this lesson only',
  };
}
