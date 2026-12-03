import { useRef } from 'react';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useRevealOnScroll } from '@/lib/useRevealOnScroll';
import { FaqItem } from './faq/FaqItem';

const QUESTIONS = [
  {
    question: 'Do I need any experience to fly?',
    answer:
      'None. Every guest spends six weeks with us in Lisbon before launch: centrifuge sessions, a parabolic flight, emergency drills and plenty of time with the crew who will fly you.',
  },
  {
    question: 'How fit do I need to be?',
    answer:
      'Roughly as fit as a private pilot. Our flight surgeons assess every guest a year ahead and again before training; most healthy adults between 21 and 75 qualify.',
  },
  {
    question: 'What is it like to sleep in orbit?',
    answer:
      'On the ring, the slow spin gives you about a third of your weight, so you sleep in a real bed. In the core and the cupola you float freely.',
  },
  {
    question: 'Can I bring a companion?',
    answer:
      'Yes. Aurora cabins and Cupola Suites take two guests; Apogee includes a companion seat at 20% of the fare. Every guest goes through the same preparation.',
  },
  {
    question: 'What happens if a launch moves?',
    answer:
      'Launch dates can slip for weather or technical reasons. Your seat moves with the mission, your preparation stays valid for twelve months, and your deposit stays refundable until medical clearance.',
  },
  {
    question: 'When are the first flights?',
    answer: 'The 2031 season has six missions, from March to October, with twelve guests on each.',
  },
] as const;

/** Chapter 06: an index list with hairlines. */
export function Faq() {
  const root = useRef<HTMLElement>(null);
  useRevealOnScroll(root);

  return (
    <section
      ref={root}
      id="faq"
      aria-labelledby="faq-title"
      className="page-grid gap-y-section-sm py-section"
    >
      <SectionHeader
        index="06"
        eyebrow="Questions"
        id="faq-title"
        title={
          <>
            Before you <em>go up.</em>
          </>
        }
      />
      <ol data-reveal className="col-span-12 border-t hairline lg:col-span-10 lg:col-start-3">
        {QUESTIONS.map((item, index) => (
          <FaqItem key={item.question} index={index} {...item} />
        ))}
      </ol>
    </section>
  );
}
