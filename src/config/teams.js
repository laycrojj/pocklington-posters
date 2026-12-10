// Club teams, in display order. Defaults pre-fill the poster forms.
export const teams = [
  { id: '1st-xv', name: '1st XV', section: 'mens', league: 'Regional 2 North East', defaultKO: '2.15pm', defaultDay: 'Sat' },
  { id: '2nd-xv', name: 'Panthers', section: 'mens', league: 'Counties 3 Yorkshire A', defaultKO: '2.15pm', defaultDay: 'Sat' },
  { id: '3rd-xv', name: 'Pilgrims', section: 'mens', league: 'East Yorkshire Merit Table', defaultKO: '12.30pm', defaultDay: 'Sat' },
  { id: 'vets', name: 'Merovingians', section: 'vets', league: 'Friendly', defaultKO: '1pm', defaultDay: 'Sat' },
  { id: 'womens', name: "Women's", section: 'womens', league: 'Women\'s NC 2 North', defaultKO: '2pm', defaultDay: 'Sat' },
  { id: 'minis-juniors', name: 'Minis & Juniors', section: 'juniors', league: 'U7-U19', defaultKO: '10am', defaultDay: 'Sun', teamLevelOnly: true },
];

export const teamById = (id) => teams.find((t) => t.id === id) || teams[0];
