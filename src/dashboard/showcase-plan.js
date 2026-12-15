// Fictional rectangular flat for the public gallery. Keep the same room and
// device IDs so that the plan studies and the simulated switches still work.
function room(id, x, z, w, h) {
  return { id, areaM2: w*h, polygon: [[x,z], [x+w,z], [x+w,z+h], [x,z+h]] };
}

function wall(axis, at, start, end, openings = []) {
  const edges = axis === 'x'
    ? { x0: start, x1: end, z0: at-.08, z1: at+.08 }
    : { x0: at-.08, x1: at+.08, z0: start, z1: end };
  return { axis, ...edges, openings: openings.map(([id, from, to]) => ({
    id, from, to, head: 2.1, type: id.endsWith('window') ? 'window' : 'door',
  })) };
}

export default {
  dims: { ceilingHeight: 2.6 },
  balcony: { x0: 0, x1: 4, z0: -2, z1: 0 },
  rooms: [
    room('balcony', 0,-2,4,2), room('living', 0,0,4,4),
    room('bedroom', 4,0,3,3), room('kitchen', 0,4,3,3),
    room('hall', 3,4,2,3), room('bathroom', 5,4,2,2),
    room('sauna', 5,6,2,1), room('wardrobe', 4,3,3,1),
  ],
  walls: [
    wall('x', 0,0,7, [['living_window',.4,2.4], ['balcony_door',2.8,3.7], ['bedroom_window',4.5,6.5]]),
    wall('x', 7,0,7, [['front_door',3.4,4.4]]),
    wall('z', 0,0,7), wall('z', 7,0,7), wall('z', 4,0,4),
    wall('x', 3,5,7), wall('x', 4,4,7, [['bedroom_door',4.1,4.9]]),
    wall('z', 5,4,7, [['bathroom_door',4.6,5.5]]),
    wall('x', 6,5,7, [['sauna_door',5.3,6.1]]),
  ],
  fixtures: ['k_fridge','k_dishwasher','k_hob','k_hood','k_sink','b_washer','b_shower','s_heater']
    .map(id => ({ id, x0: 0, x1: 0, z0: 0, z1: 0, y1: 0 })),
};
