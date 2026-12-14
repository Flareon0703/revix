import { describe, expect, test } from 'bun:test';
import { tutorReply } from '../src/engines/tutor.js';
import { LIBRARY_TOPICS } from '../src/curriculum.js';

const photosynthesis = LIBRARY_TOPICS.find((t) => t.id === 'bio-photosynthesis');
const maths = LIBRARY_TOPICS.find((t) => t.id === 'maths-expanding-factorising');

describe('tutor grounding', () => {
  test('simple explanation uses the topic summary', () => {
    const reply = tutorReply({ message: 'explain this simply', topic: photosynthesis });
    expect(reply.text.toLowerCase()).toContain('simple');
    expect(reply.text.length).toBeGreaterThan(80);
    expect(reply.cite).toContain('lesson');
  });

  test('refuses to hand over the answer to an active question', () => {
    const question = photosynthesis.skillsCheck[0];
    const reply = tutorReply({ message: 'just tell me the answer', topic: photosynthesis, activeQuestion: question });
    expect(reply.text).toContain('will not give you the answer');
    expect(reply.text.toLowerCase()).toContain('hint');
  });

  test('gives a real hint when asked', () => {
    const question = photosynthesis.exam[0];
    const reply = tutorReply({ message: 'can I have a hint?', topic: photosynthesis, activeQuestion: question });
    expect(reply.text.length).toBeGreaterThan(40);
  });

  test('quiz returns an answerable question', () => {
    const reply = tutorReply({ message: 'quiz me', topic: maths });
    expect(reply.quiz).toBeTruthy();
    expect(reply.quiz.prompt.length).toBeGreaterThan(5);
    expect(['mcq', 'gap', 'numeric']).toContain(reply.quiz.type);
  });

  test('explains exam command words', () => {
    const reply = tutorReply({ message: 'what does explain mean in an exam?', topic: photosynthesis });
    expect(reply.text.toLowerCase()).toContain('reasons');
  });

  test('does not invent content outside the topic', () => {
    const reply = tutorReply({ message: 'Tell me about the French Revolution', topic: photosynthesis });
    expect(reply.text).toContain('not covered');
    expect(reply.text).toContain('will not guess');
  });

  test('defines a key term from the lesson', () => {
    const reply = tutorReply({ message: 'what is chlorophyll?', topic: photosynthesis });
    expect(reply.text.toLowerCase()).toContain('chlorophyll');
    expect(reply.text.toLowerCase()).toContain('green');
  });

  test('handles outline topics honestly', () => {
    const reply = tutorReply({
      message: 'teach me this',
      topic: { id: 'custom', title: 'Imported topic', sections: [], objectives: [] },
    });
    expect(reply.text).toContain('did not include its lesson content');
  });

  test('asks for a topic when none is open', () => {
    const reply = tutorReply({ message: 'hello', topic: null });
    expect(reply.text).toContain('Open a topic');
  });
});
