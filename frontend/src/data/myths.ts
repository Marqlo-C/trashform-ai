export interface Myth {
  myth: string;
  fact: string;
}

export const MYTHS: Myth[] = [
  {
    myth: 'If it has the recycling arrows, it’s recyclable.',
    fact: 'The number inside the arrows is a resin code: it says what kind of plastic it is, not whether your city accepts it.',
  },
  {
    myth: 'When in doubt, toss it in recycling.',
    fact: '“Wishcycling” contaminates loads and slows sorting lines. When in doubt, leave it out, or look it up.',
  },
  {
    myth: 'Bag your recyclables to keep them tidy.',
    fact: 'Plastic bags wrap around sorting machinery. Put recyclables in the bin loose.',
  },
  {
    myth: 'Containers have to be spotless.',
    fact: 'A quick rinse or scrape is enough. Leftover food is the problem, not a little residue.',
  },
  {
    myth: 'Compostable plastic breaks down in a backyard pile.',
    fact: 'Most compostable plastics need the heat of an industrial facility. At home they can last for years.',
  },
  {
    myth: 'Shredded paper is easy to recycle.',
    fact: 'Shredding cuts fibers short and the pieces jam machines. Many cities want shreds bagged, or composted instead.',
  },
];
