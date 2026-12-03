export interface Formula {
  id: string;
  tabLabel: string;
  name: string;
  rank: number;
  description: string;
  optimalLine: string;
}

// MOCK DEMO DATA: formula cards are static content, not derived from any live data.
export const FORMULAS: readonly Formula[] = [
  {
    id: 'recall',
    tabLabel: 'Recall Elixir',
    name: 'Elixir of Focus Recall',
    rank: 2,
    description: 'Sharpens memory just long enough to survive an oral exam.',
    optimalLine: 'Optimal: Eye of Newt + Cold Brew + Spores',
  },
  {
    id: 'night',
    tabLabel: 'Night Draught',
    name: 'Draught of the Long Night',
    rank: 3,
    description: 'Keeps the brewer alert through the darkest study hours.',
    optimalLine: 'Optimal: Cold Brew + Bat Wing + Pumpkin Ember',
  },
  {
    id: 'astral',
    tabLabel: 'Astral Tonic',
    name: 'Astral Clarity Tonic',
    rank: 4,
    description: 'Lets the mind wander the stacks without losing the thread.',
    optimalLine: 'Optimal: Spider Silk + Toadstool Spore + Eye of Newt',
  },
];
