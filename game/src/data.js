// WINCHLIGHT data — the counted world of the Vesper Range.
// 14 named rescues, 28 named peaks, 24 refits, 30 feats, 4 helicopters, 3 storms.
// Every count here is a concrete named artifact the player can meet, not a product of numbers.

export const WORLD = {
  name: 'the Vesper Range',
  basecamp: 'Vesper Basecamp',
  hospital: 'St. Anselm Hospital Pad',
  tagline: 'hold the hover, lift the climber',
};

// 28 named peaks, west to east. alt = summit metres, x = metres along the range from basecamp.
export const PEAKS = [
  ['Cinder Tooth', 2410, 900], ['Marrow Spire', 2680, 1750], ['Widow\'s Comb', 2890, 2600],
  ['Pale Anvil', 2540, 3400], ['Kestrel Horn', 3010, 4250], ['The Lantern', 2760, 5050],
  ['Sable Ridge', 2920, 5900], ['Grief Col', 2470, 6650], ['Vesper Major', 3380, 7500],
  ['Vesper Minor', 3120, 8300], ['Hollow Crown', 3260, 9150], ['Tarnwall', 2830, 9900],
  ['Iron Psalm', 3050, 10700], ['The Needle', 3190, 11450], ['Cairn of Bells', 2710, 12200],
  ['Foxglove Peak', 2580, 12950], ['Storm Ledger', 3310, 13750], ['Ashen Molar', 2940, 14500],
  ['The Confessional', 3080, 15250], ['Rime Bastion', 3440, 16050], ['Widowmaker', 3360, 16850],
  ['Sister Agnes', 2990, 17600], ['The Sexton', 2810, 18350], ['Glacier Gate', 2620, 19100],
  ['Copper Saint', 3150, 19850], ['Last Light', 2900, 20600], ['The Observatory', 3230, 21350],
  ['Dawn Bastion', 3070, 22100],
].map(([name, alt, x], i) => ({ id: i, name, alt, x }));

// 14 named rescues. Each is a person, a peak, a storm, and a reason the cable matters.
export const RESCUES = [
  { name: 'Mara Venn', peak: 2, storm: 0, story: 'Soloist, broken ankle above the comb, tent half-buried.', load: 78, patience: 240 },
  { name: 'Tomas & Ilya Rehn', peak: 4, storm: 0, story: 'Brothers roped together on Kestrel Horn, one unconscious.', load: 164, patience: 210 },
  { name: 'Sister Agnes Vale', peak: 21, storm: 0, story: 'Weather nun at the summit shrine, generator dead, -18 inside.', load: 64, patience: 300 },
  { name: 'Old Petter Lind', peak: 7, storm: 0, story: 'Shepherd in Grief Col with his dog, both frostbitten.', load: 96, patience: 230 },
  { name: 'The Cartographers', peak: 26, storm: 1, story: 'Two surveyors at the Observatory, whiteout took their descent.', load: 152, patience: 190 },
  { name: 'June Okafor', peak: 8, storm: 1, story: 'First winter ascent of Vesper Major, bivouac on the knife edge.', load: 71, patience: 170 },
  { name: 'Father Anselm', peak: 18, storm: 1, story: 'Priest who climbs to ring the storm bell; the bell rope snapped.', load: 88, patience: 200 },
  { name: 'The Kovač Twins', peak: 13, storm: 1, story: 'Sixteen, on the Needle with one headtorch between them.', load: 118, patience: 160 },
  { name: 'Dr. Ines Halvar', peak: 19, storm: 1, story: 'Glaciologist in a crevasse camp on Rime Bastion, leg pinned.', load: 76, patience: 180 },
  { name: 'Marco Reyes', peak: 20, storm: 2, story: 'Guide who stayed with a client who did not make it. Bring him home.', load: 92, patience: 220 },
  { name: 'The Bell Ringers', peak: 14, storm: 2, story: 'Three ringers at the Cairn of Bells, storm cut the fixed lines.', load: 228, patience: 200 },
  { name: 'Anaïs Fournier', peak: 16, storm: 2, story: 'Paraglider in the Storm Ledger couloir, wing wrapped on rock.', load: 67, patience: 175 },
  { name: 'Captain Ruth Sarr', peak: 10, storm: 2, story: 'Downed survey pilot on Hollow Crown, beacon still transmitting.', load: 84, patience: 240 },
  { name: 'Everyone at Dawn Bastion', peak: 27, storm: 2, story: 'The last hut party: four souls, one flare, dawn breaking.', load: 302, patience: 260 },
].map((r, i) => ({ id: i, ...r, patience: Math.round(r.patience * 2.4) }));

export const STORMS = [
  { name: 'First Snow', wind: 6, gust: 5, icing: 0.25, vis: 0.85, dawn: 0 },
  { name: 'Whiteout', wind: 11, gust: 11, icing: 0.7, vis: 0.45, dawn: 0.15 },
  { name: 'Dawn Break', wind: 8, gust: 8, icing: 0.4, vis: 0.7, dawn: 1 },
];

// 4 helicopters, distinct handling: power, agility, hoist speed, icing tolerance, fuel.
export const HELIS = [
  { name: 'Kestrel K-2 "Moth"', power: 0.92, agility: 1.25, hoist: 1.15, iceTol: 0.8, fuel: 420, mass: 1450, blurb: 'Light, twitchy, sips fuel. Hates ice.' },
  { name: 'Vesper V-9 "Lantern"', power: 1.0, agility: 1.0, hoist: 1.0, iceTol: 1.0, fuel: 560, mass: 2100, blurb: 'The basecamp workhorse. Honest in a hover.' },
  { name: 'Bastion B-14 "Anvil"', power: 1.18, agility: 0.78, hoist: 0.85, iceTol: 1.35, fuel: 720, mass: 2900, blurb: 'Heavy twin. Shrugs off icing, wallows in gusts.' },
  { name: 'Sister S-1 "Agnes"', power: 1.06, agility: 1.1, hoist: 1.3, iceTol: 1.1, fuel: 500, mass: 1850, blurb: 'Fast hoist, bright lamp, built for the night shift.' },
];

// 24 refits, bought with rescue scrip between sorties.
export const REFITS = [
  'Heated rotor blades', 'Cable damper gyro', 'Longer winch cable', 'Faster hoist motor',
  'Searchlight array', 'Thermal climber scope', 'De-ice boot kit', 'Gust-compensating autopilot',
  'Extra fuel bladder', 'Lightweight stretcher', 'Tail-rotor guard', 'Engine intake screens',
  'Hover hold computer', 'Radio direction finder', 'Snow baskets', 'Reinforced hoist arm',
  'Cockpit defroster', 'Wind shear radar', 'Rescue winch brake', 'Night-vision visor',
  'Fuel flow optimizer', 'Rotor brake upgrade', 'Emergency cable cutter', 'St. Anselm blessing plate',
].map((name, i) => ({ id: i, name, cost: 40 + (i % 6) * 25, slot: ['rotor', 'hoist', 'lamp', 'engine'][i % 4] }));

// 30 feats.
export const FEATS = [
  'First Lift', 'Feather Touch', 'Clean Cable', 'No Swing', 'Whiteout Walker',
  'Dawn Patrol', 'All Fourteen', 'Never Aborted', 'Dry Tanks Home', 'Ice Shedding',
  'Gust Rider', 'Hover Saint', 'Night Bell', 'Twin Lift', 'Heavy Haul',
  'Low Fuel Landing', 'Perfect Pad', 'Storm Ledger Closed', 'Widowmaker Tamed', 'Sister\'s Own',
  'Moth in a Gale', 'Anvil\'s Patience', 'Lantern Keeper', 'Cable Dancer', 'Ring Bearer',
  'Basecamp Favourite', 'No Damage Night', 'Three Storms', 'Every Peak Seen', 'Winchlight',
].map((name, i) => ({ id: i, name }));
