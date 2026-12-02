// The feeling-to-flower pairings are visual associations for this game.
// Each entry gives the petal count, silhouette, and bloom colors.
const flowers = {
  joy:['Joy','Sunflower',14,'ray','#f3be38','#7a4934'],
  sadness:['Sadness','Bluebell',5,'bell','#6d91dc','#334e90'],
  anger:['Anger','Red tulip',3,'cup','#e45b4b','#9d353f'],
  nervousness:['Nervousness','Lavender',8,'spike','#9274be','#5a408b'],
  calm:['Calm','Water lily',8,'point','#f8c7dd','#d889a5'],
  excitement:['Excitement','Marigold',13,'frill','#f69c36','#bd5128'],
  fear:['Fear','Iris',6,'fold','#7164ac','#edc46a'],
  surprise:['Surprise','Stargazer lily',6,'point','#ea83ac','#972968'],
  love:['Love','Rose',8,'rose','#dc6782','#9d335b'],
  pride:['Pride','Dahlia',12,'point','#cb649d','#913463'],
  gratitude:['Gratitude','Daisy',12,'ray','#fff2df','#c69133'],
  hope:['Hope','Daffodil',6,'trumpet','#ffe47a','#e6a343'],
  loneliness:['Loneliness','Snowdrop',3,'bell','#f8f7e7','#6f9473'],
  frustration:['Frustration','Carnation',11,'frill','#e790a8','#ae4b6b'],
  curiosity:['Curiosity','Pansy',5,'fold','#9985ca','#4e347e'],
  embarrassment:['Embarrassment','Cosmos',8,'notch','#eea8c6','#c2763e']
};

const petalPaths = {
  ray:'M0 4Q-12-10-7-27Q0-37 7-27Q12-10 0 4Z',
  point:'M0 6Q-17-12 0-36Q17-12 0 6Z',
  fold:'M0 6Q-28-1-22-20Q-17-32-2-26Q14-32 19-13Q18 2 0 6Z',
  frill:'M0 8Q-17-5-13-21L-9-25-6-23-3-30 1-26 5-30 8-24 13-25Q19-10 0 8Z',
  notch:'M0 7Q-17-9-12-26L-7-30-4-26 0-30 4-26 8-30 12-26Q17-9 0 7Z',
  rose:'M0 12Q-24 3-18-19Q-12-32 4-26Q24-22 17-3Q12 10 0 12Z',
  trumpet:'M0 4Q-16-6-12-24Q0-35 12-24Q16-6 0 4Z'
};

function flowerHead(spec) {
  const [, , count, shape, color, center] = spec;
  if (shape === 'bell') return `<path fill="${color}" d="M-7-24Q-19-8-22 12L-13 8-7 15 0 9 8 15 14 8 22 12Q20-8 7-24Z"/><path d="M-7-16Q-12-7-13 4M7-14Q11-6 12 4" fill="none" stroke="${center}" opacity=".55"/>`;
  if (shape === 'cup') return `<path fill="${color}" d="M-25-25Q-16-23-10-13L0-31 11-14Q17-23 25-24Q28 11 0 17Q-28 11-25-25Z"/><path d="M-10-13Q-3-2 0 12Q7-3 11-14" fill="none" stroke="${center}"/>`;
  if (shape === 'spike') return Array.from({length:count}, (_, i) => `<ellipse cx="${i%2 ? -8 : 8}" cy="${-29+i*6}" rx="${6+i/2}" ry="5" transform="rotate(${i%2 ? 26 : -26} ${i%2 ? -8 : 8} ${-29+i*6})" fill="${i%3 ? color : center}"/>`).join('');
  const petals = Array.from({length:count}, (_, i) => `<path d="${petalPaths[shape]}" transform="rotate(${i*360/count}) scale(${i%2 ? .91 : 1})" fill="${color}" stroke="${center}" stroke-opacity=".32"/>`).join('');
  const middle = shape === 'rose' ? `<path d="M-12 4Q-16-8-3-13Q13-15 14-2Q12 9 0 7Q-7 5-4-2Q0-6 5-2" stroke="${center}" stroke-width="4" fill="none"/>` : `<ellipse rx="${shape==='trumpet'?14:11}" ry="10" fill="${center}"/><path d="M-5-3h2m6 0h2m-8 5h2m5 1h2" stroke="#fff4cc" stroke-opacity=".7" stroke-linecap="round"/>`;
  return petals + middle;
}

function plantSVG(first, second) {
  const a = flowers[first];
  const b = flowers[second];
  let petals = flowerHead(a);
  if (b) {
    // A single hybrid bloom with two layers. Sorted keys keep each cross stable.
    const outerCount = 9 + (a[2] + b[2]) % 7;
    const [outer, inner] = [first, second].sort().map(key => flowers[key]);
    petals = Array.from({length:outerCount}, (_, i) => `<path d="M0 7Q-18-7-12-20Q-9-29 0-37Q9-29 12-20Q18-7 0 7Z" transform="rotate(${i*360/outerCount})" fill="${i%2 ? outer[4] : inner[4]}" stroke="${outer[5]}" stroke-opacity=".45"/>`).join('')
      + `<g transform="translate(0 -2) scale(.48)">${flowerHead(inner)}</g><path d="M-6 10q6-7 12 0-6 9-12 0" fill="${outer[5]}"/>`;
  }
  return `<svg class="plant-icon ${second ? 'hybrid' : first}" viewBox="0 0 120 125" aria-hidden="true"><ellipse cx="60" cy="113" rx="33" ry="7" fill="#70482c" opacity=".2"/><path d="M58 110q8-30 2-66" fill="none" stroke="#4f7954" stroke-width="5" stroke-linecap="round"/><path d="M61 96Q37 69 26 87Q37 105 61 99M61 86Q76 64 100 73Q89 94 61 90" fill="#729761"/><path d="M31 88 57 98m10-11 28-12" stroke="#446d48" fill="none"/><g transform="translate(60 44)"><g class="bloom-petals">${petals}</g><path class="bloom-bud" fill="${a[4]}" stroke="${a[5]}" d="M0 9C-15 2-14-12-5-20L0-25 5-20C14-12 15 2 0 9Z"/><path class="bloom-bud" fill="#729761" d="M0 10Q-13 8-14-5Q-6-3 0 6Q6-3 14-5Q13 8 0 10Z"/></g></svg>`;
}

function avatarArt(girl) {
  const shirt = girl ? '#e29484' : '#e1b660';
  const overalls = girl ? '#718c79' : '#557e91';
  return `<svg viewBox="0 0 126 160" aria-hidden="true">
    ${girl ? '<path d="M38 55q-22 3-15 30 4 12 18 10l12-23m32-17q22 3 15 30-4 12-18 10L70 72" fill="#674238"/><path d="M29 73l11 3m55-3-11 3" stroke="#edc26f" stroke-width="5"/>' : ''}
    <path d="M44 126l-3 22m29-22 4 22" stroke="${overalls}" stroke-width="16" stroke-linecap="round"/>
    <path d="M34 145h15l2 10H30q-3-4 4-10zm33 0h15q8 5 6 10H66z" fill="#59453b"/>
    <path d="M40 86Q26 95 26 111M76 87l17 19" stroke="#b77658" stroke-width="12" stroke-linecap="round"/>
    <path d="M35 80q22-9 49 1l9 17-13 8 3 26H34l3-26-12-6z" fill="${shirt}"/>
    <path d="M39 83l9 3 1 15h24l1-15 8-4 1 48H35z" fill="${overalls}"/>
    <path d="M52 107h16v10q-8 8-16 0z" fill="#ffffff30"/><circle cx="45" cy="100" r="2.5" fill="#eed38c"/><circle cx="76" cy="100" r="2.5" fill="#eed38c"/>
    <g class="gardener-arm"><path d="m84 94 16 13" stroke="#cc8d67" stroke-width="10" stroke-linecap="round"/><g class="watering-can"><path d="M94 105q-11-7-12 6 2 7 12 4m16-5 11-8" fill="none" stroke="#507f83" stroke-width="4"/><path d="M92 103h22l-2 17H95z" fill="#86babb"/></g></g>
    <circle cx="36" cy="57" r="7" fill="#c98a68"/><circle cx="85" cy="57" r="7" fill="#c98a68"/><path d="M34 48q0-27 27-28 26 1 26 28v12q-1 21-26 22-26-2-27-22Z" fill="#e8aa83"/>
    <path d="M35 55q-8-39 25-39 30 1 28 34l-9-10-5-10q-14 18-39 25" fill="#674238"/>
    <path d="M33 37Q34 11 59 9q26-1 31 26" fill="#d2a861"/><path d="M35 30q23 6 51-2l4 7H34" fill="${overalls}"/><path d="M26 38q28-5 67-5 14 3 6 8-34 6-71 4-10-1-2-7" fill="#e7c483"/>
    <path d="M48 54v3m24-3v3" stroke="#493732" stroke-width="4" stroke-linecap="round"/><path d="M55 66q6 5 12 0" fill="none" stroke="#713f39" stroke-width="2" stroke-linecap="round"/><ellipse cx="44" cy="64" rx="5" ry="2" fill="#dd8b7c"/><ellipse cx="77" cy="64" rx="5" ry="2" fill="#dd8b7c"/>
  </svg>`;
}
