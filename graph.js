
/* ──────────────────────────────────────────────────────────────────────────
   PART 6 — GRAPH LAYOUT (Simple Left-to-Right BFS Layering)
   Assigns x, y positions to each state for SVG rendering.
────────────────────────────────────────────────────────────────────────── */

const NODE_R = 22;   // circle radius
const H_GAP  = 100;  // horizontal gap between layers
const V_GAP  = 70;   // vertical gap between nodes in same layer
const MARGIN = 55;   // canvas margin

function layoutNFA(states, startId) {
  // BFS from start → assign layer (column)
  const layerOf = new Map();
  const layers  = [];           // layers[i] = array of state ids
  const visited = new Set();
  let queue = [startId];
  layerOf.set(startId, 0);
  visited.add(startId);

  while (queue.length > 0) {
    const nextQ = [];
    for (const sid of queue) {
      const s = states.find(st => st.id === sid);
      const L = layerOf.get(sid);
      if (!layers[L]) layers[L] = [];
      layers[L].push(sid);

      // Visit neighbors (ε + labeled transitions)
      const neighbors = [
        ...s.epsilons.map(e => e.id),
        ...Object.values(s.transitions).flat().map(t => t.id)
      ];
      for (const nid of neighbors) {
        if (!visited.has(nid)) {
          visited.add(nid);
          layerOf.set(nid, L + 1);
          nextQ.push(nid);
        }
      }
    }
    queue = nextQ;
  }

  // Any unvisited states get appended to last layer
  states.forEach(s => {
    if (!visited.has(s.id)) {
      const L = layers.length;
      layerOf.set(s.id, L);
      if (!layers[L]) layers[L] = [];
      layers[L].push(s.id);
    }
  });

  // Compute x, y for each state
  const positions = {};
  layers.forEach((layer, col) => {
    layer.forEach((sid, row) => {
      positions[sid] = {
        x: MARGIN + col * H_GAP,
        y: MARGIN + row * V_GAP
      };
    });
  });

  const maxX = Math.max(...Object.values(positions).map(p => p.x)) + MARGIN + NODE_R;
  const maxY = Math.max(...Object.values(positions).map(p => p.y)) + MARGIN + NODE_R;

  return { positions, w: Math.max(maxX, 300), h: Math.max(maxY, 160) };
}

function layoutDFA(states, startId) {
  // Same BFS layout but for DFA
  const layerOf = new Map();
  const layers  = [];
  const visited = new Set();
  let queue = [startId];
  layerOf.set(startId, 0);
  visited.add(startId);

  while (queue.length > 0) {
    const nextQ = [];
    for (const sid of queue) {
      const s = states.find(st => st.id === sid);
      const L = layerOf.get(sid);
      if (!layers[L]) layers[L] = [];
      layers[L].push(sid);
      for (const toId of Object.values(s.transitions)) {
        if (!visited.has(toId)) {
          visited.add(toId);
          layerOf.set(toId, L + 1);
          nextQ.push(toId);
        }
      }
    }
    queue = nextQ;
  }

  states.forEach(s => {
    if (!visited.has(s.id)) {
      const L = layers.length;
      if (!layers[L]) layers[L] = [];
      layers[L].push(s.id);
    }
  });

  const positions = {};
  layers.forEach((layer, col) => {
    layer.forEach((sid, row) => {
      positions[sid] = {
        x: MARGIN + col * (H_GAP + 20),
        y: MARGIN + row * V_GAP
      };
    });
  });

  const maxX = Math.max(...Object.values(positions).map(p => p.x)) + MARGIN + NODE_R;
  const maxY = Math.max(...Object.values(positions).map(p => p.y)) + MARGIN + NODE_R;
  return { positions, w: Math.max(maxX, 300), h: Math.max(maxY, 160) };
}
