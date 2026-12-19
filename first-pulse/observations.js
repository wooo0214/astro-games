/* CP 1919 · Numerical readings from historical charts. See sources.html.
   Paper coordinates estimate times and relative pen excursions, not calibrated flux. */
'use strict';
const observations = (() => {
  // 6 Aug. Trimmed ink counts in 60 coarse 20 s bins, 19h10m–19h30m.
  const ink = [
    80,103,70,46,69,59,65,83,48,62,98,67,83,93,72,68,115,68,91,99,
    98,81,91,60,84,75,43,58,183,118,105,82,55,62,75,55,54,74,55,64,
    80,67,76,94,67,86,119,48,66,71,96,112,133,70,74,109,64,58,99,53
  ];
  // 28 Nov. The two time marks span 20 s. Leave the ambiguous gap near 15 s empty.
  const fast = [
    [307,5],[356,4],[404,6.5],[450,6],[498,18.5],[545,6.5],[594,8],
    [643,7.5],[689,11],[738,11],[833,8],[879,14.5],[929,12.5],[977,7]
  ].map(([x,h]) => ({t:(x-252)*20/(974-252), a:h/18.5}));

  // 15 Dec. Five corresponding peaks read independently on Fig. 1d.
  // Local time origin at crop column 795. Scale ~51 pixels per second.
  const pair = rows => rows.map(([x,h]) => ({t:(x-795)/51,a:h/120}));
  const high = pair([[828,49],[894,51],[966,120],[1029,53],[1094,62]]);
  const low = pair([[839,72],[904,49],[975,110],[1041,62],[1100,42]]);
  return {ink,fast,high,low};
})();
