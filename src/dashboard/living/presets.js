import { SCENARIOS } from '../scenarios.js';

// Add ordinary days to the gallery without multiplying the contact sheets
// in the other tabs. Times and the price peaks are in local hours.
function day({ name, at, mean, amp, humidity, wind, sky, prices, showers = [], wet = 31 }) {
  const clock = new Date(at);
  const hour = clock.getHours() + clock.getMinutes() / 60;
  const [base, morning, evening] = prices;
  return {
    name, at, season: { mean, amp },
    temp: x => mean + amp * Math.cos((hour + x - 15) * Math.PI / 12),
    rh: () => humidity,
    wind: x => wind * (1 + .18 * Math.sin(x / 4)),
    // Each shower is [start, end, mm/h] relative to the preview clock.
    mm: x => showers.find(([start, end]) => x >= start && x < end)?.[2] ?? 0,
    sym: (x, mm) => mm ? wet : sky,
    price: h => base + morning * Math.exp(-(((h - 8) / 2) ** 2))
                     + evening * Math.exp(-(((h - 18) / 3) ** 2)),
  };
}

// The room pairs are [°C, relative humidity] in the order used by In Bloom.
// Light names and contacts match the device registry. All values are local
// to this preview, including on days shared with the older galleries.
function home(living, bedroom, bathroom, lights = [], open = []) {
  return { climate: { living, bedroom, bathroom }, lights, open };
}

export const PRINT_PRESETS = {
  summer: {
    ...SCENARIOS.summer, kp: 3.7, direction: 285, trains: [6, 14, 21],
    home: home([23.4, 45], [22.2, 48], [23.9, 52], ['living'], ['balcony_door']),
  },
  morning: {
    ...day({ name: 'Bright morning', at: '2027-05-11T07:35', mean: 12, amp: 6,
      humidity: 58, wind: 3, sky: 1, prices: [4, 9, 5], showers: [[7, 9, .7], [58, 60, .4]], wet: 21 }),
    kp: 1.3, direction: 86, trains: [4, 10, 17],
    home: home([21.2, 39], [19, 42], [24, 72], ['kitchen', 'bathroom'], ['bedroom_window']),
  },
  cloudy: {
    ...day({ name: 'Cloudy workday', at: '2026-09-16T12:15', mean: 11, amp: 2,
      humidity: 76, wind: 4, sky: 3, prices: [6, 6, 7], showers: [[28, 33, .3], [77, 79, .5]] }),
    kp: 2.3, direction: 315, trains: [9, 18, 24],
    home: home([21.6, 46], [20.3, 43], [22.7, 48]),
  },
  rain: {
    ...day({ name: 'Steady rain', at: '2026-10-07T15:20', mean: 8, amp: 1.5,
      humidity: 93, wind: 5, sky: 3, prices: [5, 5, 10], showers: [[-3, 5, .8], [19, 23, .4], [85, 92, .6]], wet: 32 }),
    kp: 3, direction: 185, trains: [12, 20, 32],
    home: home([21.5, 57], [20.2, 55], [23, 63], ['living', 'kitchen']),
  },
  storm: {
    ...SCENARIOS.storm, kp: 4.3, direction: 230, trains: [3, 11, 24],
    home: home([22.3, 50], [20.6, 53], [23.5, 60], ['living', 'kitchen', 'hall']),
  },
  fog: {
    ...SCENARIOS.fog, kp: .7, direction: 180, trains: [14, 26, 34],
    home: home([20.9, 47], [19.5, 51], [22.4, 54], ['kitchen', 'bedroom']),
  },
  snow: {
    ...day({ name: 'Snowy commute', at: '2026-12-10T08:10', mean: -4, amp: 1.5,
      humidity: 87, wind: 5, sky: 3, prices: [8, 15, 11], showers: [[-2, 4, .6], [46, 51, .5], [110, 125, .3]], wet: 51 }),
    kp: 5.3, direction: 50, trains: [7, 15, 28],
    home: home([20.8, 31], [18.8, 36], [23.5, 58], ['hall', 'wardrobe'], ['front_door']),
  },
  frost: {
    ...SCENARIOS.frost, kp: 7.7, direction: 25, trains: [8, 19, 38],
    home: home([20.4, 22], [18.7, 27], [23, 35], ['living', 'kitchen', 'bedroom', 'hall']),
  },
  sleet: {
    ...SCENARIOS.sleet, kp: 2, direction: 125, trains: [2, 8, 16],
    home: home([21, 33], [19.7, 36], [23, 51], ['hall', 'bathroom']),
  },
  heat: {
    ...day({ name: 'Summer heat', at: '2027-07-14T15:05', mean: 24.5, amp: 6,
      humidity: 41, wind: 1.5, sky: 1, prices: [3, 4, 9], showers: [[30, 32, 3], [70, 72, .6]], wet: 21 }),
    kp: 1.7, direction: 151, trains: [11, 18, 30],
    home: home([27.5, 48], [26, 53], [25.9, 61], [], ['living_window', 'bedroom_window', 'balcony_door']),
  },
  sauna: {
    ...day({ name: 'Sauna evening', at: '2026-09-19T19:15', mean: 12, amp: 4,
      humidity: 70, wind: 3.5, sky: 2, prices: [2, 6, 1], showers: [[36, 40, .9]] }),
    kp: 4.7, direction: 264, trains: [5, 20, 35],
    home: home([23.1, 49], [21, 45], [26.2, 82], ['living', 'sauna', 'bathroom', 'balcony'], ['sauna_door']),
  },
  night: {
    ...day({ name: 'Quiet night', at: '2027-02-04T02:25', mean: -3, amp: 4,
      humidity: 82, wind: .5, sky: 1, prices: [1, 10, 14], showers: [[39, 43, .2]], wet: 51 }),
    kp: 6, direction: 343, trains: [],
    home: home([20.2, 30], [18.5, 38], [22.3, 44]),
  },
};

export function presetHome(ctx, { climate, lights, open }) {
  const device = id => {
    const [kind, room] = id.split('.');
    const state = ctx.device(id);
    if (kind === 'light') return { ...state, on: lights.includes(room) };
    if (kind === 'contact') return { ...state, open: open.includes(room) };
    if (kind === 'climate' && climate[room]) {
      const [temperature, humidity] = climate[room];
      return { ...state, temperature, humidity };
    }
    return state;
  };
  return { ...ctx, device, temp: id => device(id)?.temperature, hum: id => device(id)?.humidity };
}
