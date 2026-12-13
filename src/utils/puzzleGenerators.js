/**
 * Procedural solvable puzzle generators for Zip (3x3 - 6x6 Hamiltonian path)
 * and Wend (3x3 - 6x6 D4-transformed serpentine word partition grids).
 */

function createRng(seed) {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function randomSeed() {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0] || 1;
  }
  return Math.floor(Math.random() * 0xffffffff) || 1;
}

function shuffleWithRng(arr, rng) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function resolveGridSize(sizeOption, rng) {
  const parsed = Number(sizeOption);
  if ([3, 4, 5, 6].includes(parsed)) return parsed;
  const pool = [3, 4, 5, 6];
  return pool[Math.floor(rng() * pool.length)];
}

// ============================================================================
// ZIP PROCEDURAL HAMILTONIAN GENERATOR (Ported from ZipGame LevelRepository)
// ============================================================================

const DIRS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

function generateHamiltonianPath(rows, cols, rng) {
  const total = rows * cols;
  const oddBoard = rows % 2 === 1 && cols % 2 === 1;

  // Generate candidate start coordinates respecting bipartite parity on odd grids
  const starts = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!oddBoard || (r + c) % 2 === 0) starts.push([r, c]);
    }
  }
  const orderedStarts = shuffleWithRng(starts, rng);

  for (const [startR, startC] of orderedStarts) {
    const visited = Array.from({ length: rows }, () => Array(cols).fill(false));
    const path = [[startR, startC]];
    visited[startR][startC] = true;
    let ops = 0;

    const countExits = (r, c) => {
      let count = 0;
      for (const [dr, dc] of DIRS) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !visited[nr][nc]) {
          count++;
        }
      }
      return count;
    };

    const dfs = (r, c) => {
      ops++;
      if (ops > 25000) return false;
      if (path.length === total) return true;

      const neighbors = [];
      for (const [dr, dc] of DIRS) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !visited[nr][nc]) {
          neighbors.push([nr, nc]);
        }
      }
      const randomized = shuffleWithRng(neighbors, rng).sort(
        (a, b) => countExits(a[0], a[1]) - countExits(b[0], b[1])
      );

      for (const [nr, nc] of randomized) {
        visited[nr][nc] = true;
        path.push([nr, nc]);
        if (dfs(nr, nc)) return true;
        path.pop();
        visited[nr][nc] = false;
      }
      return false;
    };

    if (dfs(startR, startC)) return path;
  }

  // Guaranteed winding serpentine fallback
  const fallback = [];
  for (let r = 0; r < rows; r++) {
    if (r % 2 === 0) {
      for (let c = 0; c < cols; c++) fallback.push([r, c]);
    } else {
      for (let c = cols - 1; c >= 0; c--) fallback.push([r, c]);
    }
  }
  return fallback;
}

const ZIP_DIFFICULTY = {
  3: 'Warm-up',
  4: 'Standard',
  5: 'Medium',
  6: 'Challenge',
};

const ZIP_CP_COUNTS = {
  3: [3, 4],
  4: [4, 5],
  5: [5, 6],
  6: [6, 7],
};

export function generateZipPuzzle({ size = 'any', seed = null, prevSignature = '' } = {}) {
  const baseSeed = seed !== null ? seed : randomSeed();

  for (let attempt = 0; attempt < 16; attempt++) {
    const rng = createRng(baseSeed + attempt * 7919);
    const n = resolveGridSize(size, rng);
    const path = generateHamiltonianPath(n, n, rng);
    const total = path.length;

    const cpChoices = ZIP_CP_COUNTS[n] || [4, 5];
    const cpCount = cpChoices[Math.floor(rng() * cpChoices.length)];
    const indices = [0];
    const interiorSlots = [];
    for (let i = 1; i < total - 1; i++) interiorSlots.push(i);
    const pickedInterior = shuffleWithRng(interiorSlots, rng)
      .slice(0, cpCount - 2)
      .sort((a, b) => a - b);
    indices.push(...pickedInterior, total - 1);

    const checkpoints = indices.map((pathIdx, i) => ({
      num: i + 1,
      r: path[pathIdx][0],
      c: path[pathIdx][1],
    }));

    const signature = `${n}:${checkpoints.map((cp) => `${cp.r},${cp.c}`).join('|')}`;
    if (signature === prevSignature && attempt < 15) continue;

    return {
      id: `zip_${n}x${n}_${(baseSeed + attempt) >>> 0}`,
      signature,
      rows: n,
      cols: n,
      walls: [],
      checkpoints,
      solutionPath: path,
      title: `Random ${n}×${n} Circuit`,
      difficulty: ZIP_DIFFICULTY[n] || 'Standard',
    };
  }

  // Fallback should never trigger because attempt < 15 skips prevSignature
  return generateZipPuzzle({ size, seed: randomSeed(), prevSignature: '' });
}

// ============================================================================
// WEND PROCEDURAL WORD-PARTITION GENERATOR (Ported from PuzzleGames WendLevels)
// ============================================================================

const WEND_TOPOS = {
  3: [
    // [3, 3, 3] winding corners
    {
      rows: 3,
      cols: 3,
      obstacles: [],
      paths: [
        [[0, 0], [0, 1], [1, 1]],
        [[0, 2], [1, 2], [2, 2]],
        [[1, 0], [2, 0], [2, 1]],
      ],
    },
    // [4, 5] interlocking L & U
    {
      rows: 3,
      cols: 3,
      obstacles: [],
      paths: [
        [[0, 0], [0, 1], [0, 2], [1, 2]],
        [[2, 0], [1, 0], [1, 1], [2, 1], [2, 2]],
      ],
    },
    // [3, 6] hook + C-snake
    {
      rows: 3,
      cols: 3,
      obstacles: [],
      paths: [
        [[0, 0], [1, 0], [1, 1]],
        [[0, 1], [0, 2], [1, 2], [2, 2], [2, 1], [2, 0]],
      ],
    },
  ],
  4: [
    // [4, 4, 4, 4] Interlocking Quads
    {
      rows: 4,
      cols: 4,
      obstacles: [],
      paths: [
        [[0, 0], [0, 1], [1, 1], [1, 2]],
        [[0, 2], [0, 3], [1, 3], [2, 3]],
        [[1, 0], [2, 0], [3, 0], [3, 1]],
        [[2, 1], [2, 2], [3, 2], [3, 3]],
      ],
    },
    // [3, 5, 4, 4] S-Curve & hooks
    {
      rows: 4,
      cols: 4,
      obstacles: [],
      paths: [
        [[0, 0], [1, 0], [2, 0]],
        [[3, 0], [3, 1], [3, 2], [3, 3], [2, 3]],
        [[2, 1], [2, 2], [1, 2], [1, 3]],
        [[0, 3], [0, 2], [0, 1], [1, 1]],
      ],
    },
    // [5, 5, 6] Serpentine Triplet
    {
      rows: 4,
      cols: 4,
      obstacles: [],
      paths: [
        [[0, 0], [0, 1], [0, 2], [1, 2], [1, 1]],
        [[1, 0], [2, 0], [3, 0], [3, 1], [2, 1]],
        [[0, 3], [1, 3], [2, 3], [3, 3], [3, 2], [2, 2]],
      ],
    },
    // [4, 4, 4, 4] Pinwheel Spiral
    {
      rows: 4,
      cols: 4,
      obstacles: [],
      paths: [
        [[0, 0], [0, 1], [0, 2], [1, 2]],
        [[0, 3], [1, 3], [2, 3], [2, 2]],
        [[3, 3], [3, 2], [3, 1], [2, 1]],
        [[3, 0], [2, 0], [1, 0], [1, 1]],
      ],
    },
    // [3, 4, 4, 5] Organic
    {
      rows: 4,
      cols: 4,
      obstacles: [],
      paths: [
        [[0, 0], [0, 1], [1, 1]],
        [[1, 0], [2, 0], [3, 0], [3, 1]],
        [[2, 1], [2, 2], [3, 2], [3, 3]],
        [[2, 3], [1, 3], [1, 2], [0, 2], [0, 3]],
      ],
    },
    // [4, 6, 6] Triad
    {
      rows: 4,
      cols: 4,
      obstacles: [],
      paths: [
        [[0, 0], [0, 1], [0, 2], [1, 2]],
        [[0, 3], [1, 3], [2, 3], [2, 2], [3, 2], [3, 3]],
        [[1, 0], [1, 1], [2, 1], [3, 1], [3, 0], [2, 0]],
      ],
    },
  ],
  5: [
    // [6, 6, 6, 7] Serpentine Quartet
    {
      rows: 5,
      cols: 5,
      obstacles: [],
      paths: [
        [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 1]],
        [[0, 2], [0, 3], [0, 4], [1, 4], [1, 3], [2, 3]],
        [[1, 0], [2, 0], [3, 0], [3, 1], [4, 1], [4, 0]],
        [[2, 4], [3, 4], [3, 3], [3, 2], [4, 2], [4, 3], [4, 4]],
      ],
    },
    // [5, 5, 5, 5, 5] Pentagon
    {
      rows: 5,
      cols: 5,
      obstacles: [],
      paths: [
        [[0, 0], [1, 0], [2, 0], [2, 1], [1, 1]],
        [[0, 1], [0, 2], [0, 3], [0, 4], [1, 4]],
        [[1, 3], [1, 2], [2, 2], [2, 3], [2, 4]],
        [[3, 0], [4, 0], [4, 1], [3, 1], [3, 2]],
        [[4, 2], [4, 3], [4, 4], [3, 4], [3, 3]],
      ],
    },
    // [5, 6, 7, 7] Organic
    {
      rows: 5,
      cols: 5,
      obstacles: [],
      paths: [
        [[0, 0], [0, 1], [0, 2], [1, 2], [1, 1]],
        [[1, 0], [2, 0], [2, 1], [3, 1], [3, 0], [4, 0]],
        [[4, 1], [4, 2], [3, 2], [3, 3], [4, 3], [4, 4], [3, 4]],
        [[2, 2], [2, 3], [2, 4], [1, 4], [1, 3], [0, 3], [0, 4]],
      ],
    },
    // [5, 5, 5, 5, 5] v2
    {
      rows: 5,
      cols: 5,
      obstacles: [],
      paths: [
        [[0, 0], [0, 1], [0, 2], [1, 2], [1, 1]],
        [[1, 0], [2, 0], [2, 1], [2, 2], [3, 2]],
        [[0, 3], [0, 4], [1, 4], [1, 3], [2, 3]],
        [[2, 4], [3, 4], [4, 4], [4, 3], [3, 3]],
        [[4, 2], [4, 1], [4, 0], [3, 0], [3, 1]],
      ],
    },
    // Central pillar (2, 2) -> [6, 6, 6, 6]
    {
      rows: 5,
      cols: 5,
      obstacles: [[2, 2]],
      paths: [
        [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [1, 4]],
        [[1, 3], [1, 2], [1, 1], [1, 0], [2, 0], [3, 0]],
        [[4, 0], [4, 1], [4, 2], [4, 3], [4, 4], [3, 4]],
        [[2, 4], [2, 3], [3, 3], [3, 2], [3, 1], [2, 1]],
      ],
    },
  ],
  6: [
    // [7, 7, 7, 7, 8] Winding Maze
    {
      rows: 6,
      cols: 6,
      obstacles: [],
      paths: [
        [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 3], [3, 3]],
        [[0, 2], [0, 3], [1, 3], [1, 4], [0, 4], [0, 5], [1, 5]],
        [[1, 0], [2, 0], [3, 0], [4, 0], [4, 1], [5, 1], [5, 0]],
        [[2, 1], [3, 1], [3, 2], [4, 2], [4, 3], [5, 3], [5, 2]],
        [[2, 4], [2, 5], [3, 5], [3, 4], [4, 4], [4, 5], [5, 5], [5, 4]],
      ],
    },
    // [6, 6, 6, 6, 6, 6] Sextet
    {
      rows: 6,
      cols: 6,
      obstacles: [],
      paths: [
        [[0, 0], [0, 1], [0, 2], [1, 2], [1, 1], [1, 0]],
        [[0, 3], [0, 4], [0, 5], [1, 5], [2, 5], [2, 4]],
        [[1, 4], [1, 3], [2, 3], [2, 2], [2, 1], [3, 1]],
        [[2, 0], [3, 0], [4, 0], [4, 1], [5, 1], [5, 0]],
        [[3, 2], [3, 3], [3, 4], [4, 4], [4, 5], [3, 5]],
        [[5, 5], [5, 4], [5, 3], [4, 3], [4, 2], [5, 2]],
      ],
    },
    // 2x2 center island [6, 6, 6, 7, 7]
    {
      rows: 6,
      cols: 6,
      obstacles: [[2, 2], [2, 3], [3, 2], [3, 3]],
      paths: [
        [[0, 0], [0, 1], [0, 2], [1, 2], [1, 3], [0, 3]],
        [[0, 4], [0, 5], [1, 5], [1, 4], [2, 4], [2, 5]],
        [[1, 0], [1, 1], [2, 1], [2, 0], [3, 0], [3, 1]],
        [[3, 4], [3, 5], [4, 5], [5, 5], [5, 4], [4, 4], [4, 3]],
        [[5, 3], [5, 2], [4, 2], [4, 1], [5, 1], [5, 0], [4, 0]],
      ],
    },
    // [8, 8, 8, 8] with center island
    {
      rows: 6,
      cols: 6,
      obstacles: [[2, 2], [2, 3], [3, 2], [3, 3]],
      paths: [
        [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3], [1, 2], [1, 1], [1, 0]],
        [[0, 4], [0, 5], [1, 5], [1, 4], [2, 4], [2, 5], [3, 5], [3, 4]],
        [[2, 0], [2, 1], [3, 1], [3, 0], [4, 0], [5, 0], [5, 1], [4, 1]],
        [[4, 2], [5, 2], [5, 3], [4, 3], [4, 4], [4, 5], [5, 5], [5, 4]],
      ],
    },
    // 4-Corner [6, 6, 6, 7, 7]
    {
      rows: 6,
      cols: 6,
      obstacles: [[0, 0], [0, 5], [5, 0], [5, 5]],
      paths: [
        [[0, 1], [0, 2], [0, 3], [0, 4], [1, 4], [1, 5]],
        [[1, 0], [1, 1], [1, 2], [1, 3], [2, 3], [2, 4]],
        [[2, 5], [3, 5], [4, 5], [4, 4], [5, 4], [5, 3]],
        [[3, 4], [3, 3], [4, 3], [4, 2], [5, 2], [5, 1], [4, 1]],
        [[4, 0], [3, 0], [2, 0], [2, 1], [2, 2], [3, 2], [3, 1]],
      ],
    },
  ],
};

function transformTopology(topo, symmetry, reverseMask) {
  const n = topo.rows;
  const mapPt = ([r, c]) => {
    switch (symmetry % 8) {
      case 1:
        return [c, n - 1 - r];
      case 2:
        return [n - 1 - r, n - 1 - c];
      case 3:
        return [n - 1 - c, r];
      case 4:
        return [r, n - 1 - c];
      case 5:
        return [n - 1 - r, c];
      case 6:
        return [c, r];
      case 7:
        return [n - 1 - c, n - 1 - r];
      default:
        return [r, c];
    }
  };

  return {
    rows: n,
    cols: n,
    obstacles: topo.obstacles.map(mapPt),
    paths: topo.paths.map((p, idx) => {
      const mapped = p.map(mapPt);
      return (reverseMask & (1 << (idx % 8))) !== 0 ? mapped.reverse() : mapped;
    }),
  };
}

const WEND_POOLS = {
  3: [
    'SUN', 'SKY', 'SEA', 'GEM', 'ICE', 'OAK', 'DEW', 'AIR', 'RAY', 'ARC',
    'ORB', 'MAP', 'KEY', 'ZIP', 'ZEN', 'OWL', 'FOX', 'JOY', 'FOG', 'RUN',
    'FLY', 'RED', 'JAM', 'TEA', 'CUP', 'BOX', 'WEB', 'NET', 'INK', 'ROW',
  ],
  4: [
    'WEND', 'PATH', 'STAR', 'MOON', 'BLUE', 'GOLD', 'WAVE', 'LEAF', 'ROSE', 'SEED',
    'RAIN', 'WIND', 'SNOW', 'CALM', 'BOOK', 'PAGE', 'READ', 'WORD', 'LAKE', 'SHIP',
    'LOVE', 'HOPE', 'GLOW', 'MINT', 'WARM', 'COOL', 'RUBY', 'JADE', 'PEAK', 'CAVE',
    'REEF', 'TIDE', 'DAWN', 'DUSK', 'CODE', 'BYTE', 'DATA', 'GRID', 'NODE', 'FIRE',
    'TREE', 'BARK', 'BIRD', 'LION', 'DEER', 'FROG', 'SONG', 'TUNE', 'NOTE', 'TIME',
  ],
  5: [
    'OCEAN', 'CORAL', 'EARTH', 'CLOUD', 'SPARK', 'MAGIC', 'FLAME', 'RIVER', 'STONE', 'MAPLE',
    'ORBIT', 'COMET', 'SOLAR', 'LUNAR', 'STORM', 'FROST', 'DREAM', 'LIGHT', 'PEARL', 'AMBER',
    'TOPAZ', 'CROWN', 'MUSIC', 'CHORD', 'TEMPO', 'QUEST', 'TRAIL', 'FIELD', 'GROVE', 'CEDAR',
    'BIRCH', 'SHORE', 'DRIFT', 'STEAM', 'PIXEL', 'CYCLE', 'PRISM', 'CYBER', 'WORLD', 'OASIS',
  ],
  6: [
    'PLANET', 'GALAXY', 'ISLAND', 'FOREST', 'GARDEN', 'SILVER', 'GOLDEN', 'SUNSET',
    'SHADOW', 'BRIDGE', 'CASTLE', 'HARBOR', 'MEADOW', 'RHYTHM', 'MELODY', 'CIPHER', 'BEACON',
    'AURORA', 'FROZEN', 'BREEZE', 'CANYON', 'VALLEY', 'SUMMIT', 'FALCON', 'PYTHON', 'KERNEL',
    'SPIRIT', 'WINTER', 'SPRING', 'SUMMER', 'AUTUMN', 'METEOR', 'COSMOS', 'NEBULA', 'GARNET',
    'QUARTZ', 'CANDLE', 'FLOWER', 'STREAM', 'TRAVEL',
  ],
  7: [
    'DIAMOND', 'DOLPHIN', 'HORIZON', 'PHOENIX', 'RAINBOW', 'GLACIER', 'LANTERN', 'COMPASS',
    'CRYSTAL', 'EMERALD', 'THUNDER', 'VOLCANO', 'KINGDOM', 'FANTASY', 'HARMONY', 'LIBRARY',
    'MYSTERY', 'JOURNEY', 'FEATHER', 'MEADOWS', 'CYPRESS', 'MORNING', 'ECLIPSE', 'CIRCUIT',
    'NETWORK', 'GRAVITY', 'CAPTIVE', 'PROMISE', 'COURAGE', 'FOSSILS',
  ],
  8: [
    'SAPPHIRE', 'TREASURE', 'MOUNTAIN', 'UNIVERSE', 'STARFISH', 'MOONBEAM', 'FIREWALL', 'WATERWAY',
    'EXPLORER', 'FOUNTAIN', 'BLUEBIRD', 'SANDDUNE', 'SKYLIGHT',
    'DREAMING', 'SUNSHINE', 'BOOKMARK', 'SAILBOAT',
    'TWILIGHT', 'CHAMPION', 'PARADISE', 'SYMPHONY',
    'DISCOVER', 'SNOWFALL', 'SEASHORE', 'DAYBREAK',
  ],
};

// Ensure exact word lengths without accidental typos
const CLEAN_WEND_POOLS = Object.fromEntries(
  Object.entries(WEND_POOLS).map(([len, words]) => {
    const n = Number(len);
    const valid = [...new Set(words.filter((w) => typeof w === 'string' && w.length === n && /^[A-Z]+$/.test(w)))];
    return [n, valid];
  })
);

const WEND_DIFFICULTY = {
  3: 'Warm-up',
  4: 'Standard',
  5: 'Medium',
  6: 'Challenge',
};

export function generateWendPuzzle({ size = 'any', seed = null, prevSignature = '' } = {}) {
  const baseSeed = seed !== null ? seed : randomSeed();

  for (let attempt = 0; attempt < 20; attempt++) {
    const rng = createRng(baseSeed + attempt * 104729);
    const n = resolveGridSize(size, rng);
    const pool = WEND_TOPOS[n] || WEND_TOPOS[4];
    const baseTopo = pool[Math.floor(rng() * pool.length)];
    const symmetry = Math.floor(rng() * 8);
    const reverseMask = Math.floor(rng() * 256);
    const topo = transformTopology(baseTopo, symmetry, reverseMask);

    const grid = Array.from({ length: topo.rows }, () => Array(topo.cols).fill('#'));
    const usedWords = new Set();
    const words = [];

    const shuffledByLen = {};
    for (const [k, list] of Object.entries(CLEAN_WEND_POOLS)) {
      shuffledByLen[k] = shuffleWithRng(list, rng);
    }

    let failed = false;
    for (const path of topo.paths) {
      const len = path.length;
      const candidates = shuffledByLen[len] || [];
      const chosen = candidates.find((w) => !usedWords.has(w));
      if (!chosen) {
        failed = true;
        break;
      }
      usedWords.add(chosen);
      for (let i = 0; i < len; i++) {
        const [r, c] = path[i];
        grid[r][c] = chosen[i];
      }
      words.push({ word: chosen, path });
    }

    if (failed) continue;

    const signature = `${n}:${words.map((w) => w.word).join('-')}`;
    if (signature === prevSignature && attempt < 19) continue;

    return {
      id: `wend_${n}x${n}_${(baseSeed + attempt) >>> 0}`,
      signature,
      rows: topo.rows,
      cols: topo.cols,
      grid,
      words,
      title: `Random ${n}×${n} Word Matrix`,
      difficulty: WEND_DIFFICULTY[n] || 'Standard',
    };
  }

  return generateWendPuzzle({ size, seed: randomSeed(), prevSignature: '' });
}
