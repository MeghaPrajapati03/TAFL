/* ──────────────────────────────────────────────────────────────────────────
   PART 7 — SVG RENDERING
   Draws states and transitions as an SVG graph.
────────────────────────────────────────────────────────────────────────── */

/*const SVG_NS = 'http://www.w3.org/2000/svg';

function makeSVG(w, h) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'graph');
  svg.setAttribute('width',   w);
  svg.setAttribute('height',  h);
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);

  // Arrow marker (gray)
  const defs   = document.createElementNS(SVG_NS, 'defs');
  const marker = document.createElementNS(SVG_NS, 'marker');
  marker.setAttribute('id',          'arrow');
  marker.setAttribute('markerWidth', '8');
  marker.setAttribute('markerHeight','8');
  marker.setAttribute('refX',        '7');
  marker.setAttribute('refY',        '3');
  marker.setAttribute('orient',      'auto');
  const arrowPath = document.createElementNS(SVG_NS, 'path');
  arrowPath.setAttribute('d', 'M0,0 L0,6 L8,3 z');
  arrowPath.setAttribute('fill', '#aaa');
  marker.appendChild(arrowPath);

  // Blue arrow marker (for start arrow)
  const markerBlue = document.createElementNS(SVG_NS, 'marker');
  markerBlue.setAttribute('id',          'arrowBlue');
  markerBlue.setAttribute('markerWidth', '8');
  markerBlue.setAttribute('markerHeight','8');
  markerBlue.setAttribute('refX',        '7');
  markerBlue.setAttribute('refY',        '3');
  markerBlue.setAttribute('orient',      'auto');
  const arrowPathBlue = document.createElementNS(SVG_NS, 'path');
  arrowPathBlue.setAttribute('d', 'M0,0 L0,6 L8,3 z');
  arrowPathBlue.setAttribute('fill', '#4a90e2');
  markerBlue.appendChild(arrowPathBlue);

  defs.appendChild(marker);
  defs.appendChild(markerBlue);
  svg.appendChild(defs);
  return svg;
}

// Draw a curved arrow between two positions
function drawArrow(svg, x1, y1, x2, y2, label, isEps, highlighted) {
  const dx = x2 - x1, dy = y2 - y1;
  const dist = Math.sqrt(dx*dx + dy*dy) || 1;
  const nx = dx/dist, ny = dy/dist;

  // Start/end at circle edges
  const sx = x1 + nx * NODE_R;
  const sy = y1 + ny * NODE_R;
  const ex = x2 - nx * (NODE_R + 1);
  const ey = y2 - ny * (NODE_R + 1);

  // Control point: slightly bent
  const mx = (sx + ex)/2 - ny * 16;
  const my = (sy + ey)/2 + nx * 16;

  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', `M ${sx} ${sy} Q ${mx} ${my} ${ex} ${ey}`);
  path.setAttribute('class', isEps ? 'edge-eps' : 'edge-path');
  if (highlighted) path.setAttribute('stroke', '#e0a800');
  path.setAttribute('marker-end', 'url(#arrow)');
  svg.appendChild(path);

  // Label
  const text = document.createElementNS(SVG_NS, 'text');
  text.setAttribute('x', mx);
  text.setAttribute('y', my - 6);
  text.setAttribute('class', isEps ? 'edge-label edge-eps-label' : 'edge-label');
  if (highlighted) text.setAttribute('fill', '#b8860b');
  text.textContent = label;
  svg.appendChild(text);
}

// Draw a self-loop on a state
function drawSelfLoop(svg, cx, cy, label, isEps) {
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', `M ${cx-10} ${cy-NODE_R} C ${cx-42} ${cy-NODE_R-46} ${cx+42} ${cy-NODE_R-46} ${cx+10} ${cy-NODE_R}`);
  path.setAttribute('class', isEps ? 'edge-eps' : 'edge-path');
  path.setAttribute('marker-end', 'url(#arrow)');
  svg.appendChild(path);

  const text = document.createElementNS(SVG_NS, 'text');
  text.setAttribute('x', cx); text.setAttribute('y', cy - NODE_R - 40);
  text.setAttribute('class', 'edge-label');
  text.textContent = label;
  svg.appendChild(text);
}

// Draw a state circle + label
function drawState(svg, s, x, y, isStart, isAccept, highlighted) {
  let cls = 'state-circle';
  if (highlighted) cls += ' highlighted';
  else if (isAccept) cls += ' accept-state';
  else if (isStart)  cls += ' start-state';

  const circle = document.createElementNS(SVG_NS, 'circle');
  circle.setAttribute('cx', x); circle.setAttribute('cy', y);
  circle.setAttribute('r', NODE_R);
  circle.setAttribute('class', cls);
  svg.appendChild(circle);

  // Double ring for accept state
  if (isAccept) {
    const ring = document.createElementNS(SVG_NS, 'circle');
    ring.setAttribute('cx', x); ring.setAttribute('cy', y);
    ring.setAttribute('r', NODE_R - 5);
    ring.setAttribute('class', 'accept-ring');
    svg.appendChild(ring);
  }

  const label = document.createElementNS(SVG_NS, 'text');
  label.setAttribute('x', x); label.setAttribute('y', y);
  label.setAttribute('class', 'state-label');
  label.textContent = s.label;
  svg.appendChild(label);
}

// Full NFA render
function renderNFA(containerId, nfa, highlighted = new Set()) {
  const { states, startId, acceptId } = nfa;
  const layout = layoutNFA(states, startId);
  const { positions, w, h } = layout;
  const svg = makeSVG(w, h);

  // Edges first (drawn below nodes)
  // Collect all edges, group by (from, to) pair
  const edgeMap = new Map();
  states.forEach(s => {
    // Epsilon edges
    s.epsilons.forEach(t => {
      const k = s.id + '->' + t.id;
      if (!edgeMap.has(k)) edgeMap.set(k, { fromId: s.id, toId: t.id, labels: [], isEps: true });
      edgeMap.get(k).labels.push('ε');
    });
    // Symbol edges
    Object.entries(s.transitions).forEach(([sym, targets]) => {
      targets.forEach(t => {
        const k = s.id + '->' + t.id;
        if (!edgeMap.has(k)) edgeMap.set(k, { fromId: s.id, toId: t.id, labels: [], isEps: false });
        edgeMap.get(k).labels.push(sym);
      });
    });
  });

  edgeMap.forEach(edge => {
    const fp = positions[edge.fromId];
    const tp = positions[edge.toId];
    if (!fp || !tp) return;
    const label = edge.labels.join(', ');
    const isEps = edge.labels.every(l => l === 'ε');
    if (edge.fromId === edge.toId) {
      drawSelfLoop(svg, fp.x, fp.y, label, isEps);
    } else {
      drawArrow(svg, fp.x, fp.y, tp.x, tp.y, label, isEps, false);
    }
  });

  // Start arrow
  const sp = positions[startId];
  if (sp) {
    const line = document.createElementNS(SVG_NS, 'line');
    line.setAttribute('x1', sp.x - NODE_R - 24); line.setAttribute('y1', sp.y);
    line.setAttribute('x2', sp.x - NODE_R - 2);  line.setAttribute('y2', sp.y);
    line.setAttribute('class', 'start-arrow');
    line.setAttribute('marker-end', 'url(#arrowBlue)');
    svg.appendChild(line);
  }

  // States (drawn on top)
  states.forEach(s => {
    const p = positions[s.id];
    if (!p) return;
    drawState(svg, s, p.x, p.y, s.id === startId, s.id === acceptId, highlighted.has(s.id));
  });

  document.getElementById(containerId).innerHTML = '';
  document.getElementById(containerId).appendChild(svg);
}

// Full DFA render
function renderDFA(containerId, dfaStates) {
  const start = dfaStates.find(s => s.id === 0) || dfaStates[0];
  const layout = layoutDFA(dfaStates, start.id);
  const { positions, w, h } = layout;
  const svg = makeSVG(w, h);

  // Edges
  dfaStates.forEach(s => {
    Object.entries(s.transitions).forEach(([sym, toId]) => {
      const fp = positions[s.id];
      const tp = positions[toId];
      if (!fp || !tp) return;
      if (s.id === toId) {
        drawSelfLoop(svg, fp.x, fp.y, sym, false);
      } else {
        drawArrow(svg, fp.x, fp.y, tp.x, tp.y, sym, false, false);
      }
    });
  });

  // Start arrow
  const sp = positions[start.id];
  if (sp) {
    const line = document.createElementNS(SVG_NS, 'line');
    line.setAttribute('x1', sp.x - NODE_R - 24); line.setAttribute('y1', sp.y);
    line.setAttribute('x2', sp.x - NODE_R - 2);  line.setAttribute('y2', sp.y);
    line.setAttribute('class', 'start-arrow');
    line.setAttribute('marker-end', 'url(#arrowBlue)');
    svg.appendChild(line);
  }

  // States
  dfaStates.forEach(s => {
    const p = positions[s.id];
    if (!p) return;
    drawState(svg, s, p.x, p.y, s.id === start.id, s.accept, false);
  });

  document.getElementById(containerId).innerHTML = '';
  document.getElementById(containerId).appendChild(svg);
}
*/
/* ──────────────────────────────────────────────────────────────────────────
   CORRECTED SVG RENDERING FOR DFA / NFA
   Fixes overlapping arrows by:
   1. Dynamic curve offsets
   2. Opposite direction bending
   3. Multiple edge separation
────────────────────────────────────────────────────────────────────────── */

/*const SVG_NS = 'http://www.w3.org/2000/svg';
const NODE_R = 28;

function makeSVG(w, h) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'graph');
  svg.setAttribute('width', w);
  svg.setAttribute('height', h);
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);

  const defs = document.createElementNS(SVG_NS, 'defs');

  const marker = document.createElementNS(SVG_NS, 'marker');
  marker.setAttribute('id', 'arrow');
  marker.setAttribute('markerWidth', '8');
  marker.setAttribute('markerHeight', '8');
  marker.setAttribute('refX', '7');
  marker.setAttribute('refY', '3');
  marker.setAttribute('orient', 'auto');

  const arrowPath = document.createElementNS(SVG_NS, 'path');
  arrowPath.setAttribute('d', 'M0,0 L0,6 L8,3 z');
  arrowPath.setAttribute('fill', '#aaa');

  marker.appendChild(arrowPath);
  defs.appendChild(marker);
  svg.appendChild(defs);

  return svg;
}

/* ─────────────────────────────────────────
   CURVED ARROW WITH OFFSET (FIXED)
───────────────────────────────────────── */

/*function drawArrow(
  svg,
  x1,
  y1,
  x2,
  y2,
  label,
  isEps,
  highlighted,
  offset = 20
) {
  const dx = x2 - x1;
  const dy = y2 - y1;

  const dist = Math.sqrt(dx * dx + dy * dy) || 1;

  const nx = dx / dist;
  const ny = dy / dist;

  const sx = x1 + nx * NODE_R;
  const sy = y1 + ny * NODE_R;

  const ex = x2 - nx * (NODE_R + 1);
  const ey = y2 - ny * (NODE_R + 1);

  const mx = (sx + ex) / 2 - ny * offset;
  const my = (sy + ey) / 2 + nx * offset;

  const path = document.createElementNS(SVG_NS, 'path');

  path.setAttribute(
    'd',
    `M ${sx} ${sy} Q ${mx} ${my} ${ex} ${ey}`
  );

  path.setAttribute(
    'class',
    isEps ? 'edge-eps' : 'edge-path'
  );

  if (highlighted)
    path.setAttribute('stroke', '#e0a800');

  path.setAttribute(
    'marker-end',
    'url(#arrow)'
  );

  svg.appendChild(path);

  const text = document.createElementNS(
    SVG_NS,
    'text'
  );

  text.setAttribute('x', mx);
  text.setAttribute('y', my - 6);

  text.setAttribute(
    'class',
    'edge-label'
  );

  text.textContent = label;

  svg.appendChild(text);
}

/* ─────────────────────────────────────────
   SELF LOOP (IMPROVED HEIGHT)
───────────────────────────────────────── */

/*function drawSelfLoop(
  svg,
  cx,
  cy,
  label,
  isEps
) {
  const path = document.createElementNS(
    SVG_NS,
    'path'
  );

  path.setAttribute(
    'd',
    `M ${cx - 10} ${cy - NODE_R}
     C ${cx - 50} ${cy - NODE_R - 60}
       ${cx + 50} ${cy - NODE_R - 60}
       ${cx + 10} ${cy - NODE_R}`
  );

  path.setAttribute(
    'class',
    isEps ? 'edge-eps' : 'edge-path'
  );

  path.setAttribute(
    'marker-end',
    'url(#arrow)'
  );

  svg.appendChild(path);

  const text = document.createElementNS(
    SVG_NS,
    'text'
  );

  text.setAttribute('x', cx);
  text.setAttribute(
    'y',
    cy - NODE_R - 50
  );

  text.setAttribute(
    'class',
    'edge-label'
  );

  text.textContent = label;

  svg.appendChild(text);
}

/* ─────────────────────────────────────────
   DRAW STATE
───────────────────────────────────────── */

/*function drawState(
  svg,
  s,
  x,
  y,
  isStart,
  isAccept
) {
  let cls = 'state-circle';

  if (isAccept)
    cls += ' accept-state';
  else if (isStart)
    cls += ' start-state';

  const circle = document.createElementNS(
    SVG_NS,
    'circle'
  );

  circle.setAttribute('cx', x);
  circle.setAttribute('cy', y);
  circle.setAttribute('r', NODE_R);
  circle.setAttribute('class', cls);

  svg.appendChild(circle);

  if (isAccept) {
    const ring = document.createElementNS(
      SVG_NS,
      'circle'
    );

    ring.setAttribute('cx', x);
    ring.setAttribute('cy', y);
    ring.setAttribute('r', NODE_R - 5);
    ring.setAttribute('class', 'accept-ring');

    svg.appendChild(ring);
  }

  const label = document.createElementNS(
    SVG_NS,
    'text'
  );

  label.setAttribute('x', x);
  label.setAttribute('y', y);
  label.setAttribute('class', 'state-label');

  label.textContent = s.label;

  svg.appendChild(label);
}

/* ─────────────────────────────────────────
   FULL DFA RENDER (FIXED ARROWS)
───────────────────────────────────────── */

/*function renderDFA(
  containerId,
  dfaStates
) {
  const start =
    dfaStates.find(
      s => s.id === 0
    ) || dfaStates[0];

  const layout = layoutDFA(
    dfaStates,
    start.id
  );

  const { positions, w, h } = layout;

  const svg = makeSVG(w, h);

  /* GROUP EDGES */

  /*const edgeCount = new Map();

  dfaStates.forEach(s => {
    Object.entries(
      s.transitions
    ).forEach(([sym, toId]) => {

      const key =
        s.id + '->' + toId;

      let index = 0;

      if (edgeCount.has(key))
        index =
          edgeCount.get(key) + 1;

      edgeCount.set(key, index);

      const fp = positions[s.id];
      const tp = positions[toId];

      if (!fp || !tp)
        return;

      if (s.id === toId) {
        drawSelfLoop(
          svg,
          fp.x,
          fp.y,
          sym,
          false
        );
      }
      else {
        const direction =
          s.id < toId ? 1 : -1;

        const offset =
          direction *
          (20 + index * 14);

        drawArrow(
          svg,
          fp.x,
          fp.y,
          tp.x,
          tp.y,
          sym,
          false,
          false,
          offset
        );
      }

    });
  });

  /* START ARROW */

 /*const sp = positions[start.id];

  if (sp) {
    const line = document.createElementNS(
      SVG_NS,
      'line'
    );

    line.setAttribute(
      'x1',
      sp.x - NODE_R - 24
    );

    line.setAttribute(
      'y1',
      sp.y
    );

    line.setAttribute(
      'x2',
      sp.x - NODE_R - 2
    );

    line.setAttribute(
      'y2',
      sp.y
    );

    line.setAttribute(
      'class',
      'start-arrow'
    );

    line.setAttribute(
      'marker-end',
      'url(#arrow)'
    );

    svg.appendChild(line);
  }

  /* DRAW STATES */

  /*dfaStates.forEach(s => {

    const p = positions[s.id];

    if (!p) return;

    drawState(
      svg,
      s,
      p.x,
      p.y,
      s.id === start.id,
      s.accept
    );

  });

  document.getElementById(
    containerId
  ).innerHTML = '';

  document
    .getElementById(containerId)
    .appendChild(svg);
}
*/
/* ──────────────────────────────────────────────────────────────────────────
   CORRECTED SVG RENDERING FOR DFA / NFA
   Fixes overlapping arrows by:
   1. Dynamic curve offsets
   2. Opposite direction bending
   3. Multiple edge separation
────────────────────────────────────────────────────────────────────────── */

const SVG_NS = 'http://www.w3.org/2000/svg';
const NODE_R = 28;

function makeSVG(w, h) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'graph');
  svg.setAttribute('width', w);
  svg.setAttribute('height', h);
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);

  const defs = document.createElementNS(SVG_NS, 'defs');

  const marker = document.createElementNS(SVG_NS, 'marker');
  marker.setAttribute('id', 'arrow');
  marker.setAttribute('markerWidth', '8');
  marker.setAttribute('markerHeight', '8');
  marker.setAttribute('refX', '7');
  marker.setAttribute('refY', '3');
  marker.setAttribute('orient', 'auto');

  const arrowPath = document.createElementNS(SVG_NS, 'path');
  arrowPath.setAttribute('d', 'M0,0 L0,6 L8,3 z');
  arrowPath.setAttribute('fill', '#aaa');

  marker.appendChild(arrowPath);
  defs.appendChild(marker);
  svg.appendChild(defs);

  return svg;
}

/* ─────────────────────────────────────────
   CURVED ARROW WITH OFFSET (FIXED)
───────────────────────────────────────── */

function drawArrow(
  svg,
  x1,
  y1,
  x2,
  y2,
  label,
  isEps,
  highlighted,
  offset = 20
) {
  const dx = x2 - x1;
  const dy = y2 - y1;

  const dist = Math.sqrt(dx * dx + dy * dy) || 1;

  const nx = dx / dist;
  const ny = dy / dist;

  const sx = x1 + nx * NODE_R;
  const sy = y1 + ny * NODE_R;

  const ex = x2 - nx * (NODE_R + 1);
  const ey = y2 - ny * (NODE_R + 1);

  const mx = (sx + ex) / 2 - ny * offset;
  const my = (sy + ey) / 2 + nx * offset;

  const path = document.createElementNS(SVG_NS, 'path');

  path.setAttribute(
    'd',
    `M ${sx} ${sy} Q ${mx} ${my} ${ex} ${ey}`
  );

  path.setAttribute(
    'class',
    isEps ? 'edge-eps' : 'edge-path'
  );

  if (highlighted)
    path.setAttribute('stroke', '#e0a800');

  path.setAttribute(
    'marker-end',
    'url(#arrow)'
  );

  svg.appendChild(path);

  const text = document.createElementNS(
    SVG_NS,
    'text'
  );

  text.setAttribute('x', mx);
  text.setAttribute('y', my - 6);

  text.setAttribute(
    'class',
    'edge-label'
  );

  text.textContent = label;

  svg.appendChild(text);
}

/* ─────────────────────────────────────────
   SELF LOOP (IMPROVED HEIGHT)
───────────────────────────────────────── */

function drawSelfLoop(
  svg,
  cx,
  cy,
  label,
  isEps
) {
  const path = document.createElementNS(
    SVG_NS,
    'path'
  );

  path.setAttribute(
    'd',
    `M ${cx - 10} ${cy - NODE_R}
     C ${cx - 50} ${cy - NODE_R - 60}
       ${cx + 50} ${cy - NODE_R - 60}
       ${cx + 10} ${cy - NODE_R}`
  );

  path.setAttribute(
    'class',
    isEps ? 'edge-eps' : 'edge-path'
  );

  path.setAttribute(
    'marker-end',
    'url(#arrow)'
  );

  svg.appendChild(path);

  const text = document.createElementNS(
    SVG_NS,
    'text'
  );

  text.setAttribute('x', cx);
  text.setAttribute(
    'y',
    cy - NODE_R - 50
  );

  text.setAttribute(
    'class',
    'edge-label'
  );

  text.textContent = label;

  svg.appendChild(text);
}

/* ─────────────────────────────────────────
   DRAW STATE
───────────────────────────────────────── */

function drawState(
  svg,
  s,
  x,
  y,
  isStart,
  isAccept
) {
  let cls = 'state-circle';

  if (isAccept)
    cls += ' accept-state';
  else if (isStart)
    cls += ' start-state';

  const circle = document.createElementNS(
    SVG_NS,
    'circle'
  );

  circle.setAttribute('cx', x);
  circle.setAttribute('cy', y);
  circle.setAttribute('r', NODE_R);
  circle.setAttribute('class', cls);

  svg.appendChild(circle);

  if (isAccept) {
    const ring = document.createElementNS(
      SVG_NS,
      'circle'
    );

    ring.setAttribute('cx', x);
    ring.setAttribute('cy', y);
    ring.setAttribute('r', NODE_R - 5);
    ring.setAttribute('class', 'accept-ring');

    svg.appendChild(ring);
  }

  const label = document.createElementNS(
    SVG_NS,
    'text'
  );

  label.setAttribute('x', x);
  label.setAttribute('y', y);
  label.setAttribute('class', 'state-label');

  label.textContent = s.label;

  svg.appendChild(label);
}

/* ─────────────────────────────────────────
   FULL NFA RENDER (ADDED BACK — FIXES ERROR: renderNFA is not defined)
───────────────────────────────────────── */

function renderNFA(
  containerId,
  nfa
) {
  const { states, startId, acceptId } = nfa;

  const layout = layoutNFA(
    states,
    startId
  );

  const { positions, w, h } = layout;

  const svg = makeSVG(w, h);

  const edgeCount = new Map();

  states.forEach(s => {

    /* EPSILON EDGES */

    s.epsilons.forEach(t => {

      const key = s.id + '->' + t.id;

      let index = 0;

      if (edgeCount.has(key))
        index = edgeCount.get(key) + 1;

      edgeCount.set(key, index);

      const fp = positions[s.id];
      const tp = positions[t.id];

      if (!fp || !tp) return;

      if (s.id === t.id) {
        drawSelfLoop(
          svg,
          fp.x,
          fp.y,
          'ε',
          true
        );
      }
      else {
        const direction =
          s.id < t.id ? 1 : -1;

        const offset =
          direction * (20 + index * 14);

        drawArrow(
          svg,
          fp.x,
          fp.y,
          tp.x,
          tp.y,
          'ε',
          true,
          false,
          offset
        );
      }

    });

    /* SYMBOL EDGES */

    Object.entries(
      s.transitions
    ).forEach(([sym, targets]) => {

      targets.forEach(t => {

        const key = s.id + '->' + t.id;

        let index = 0;

        if (edgeCount.has(key))
          index = edgeCount.get(key) + 1;

        edgeCount.set(key, index);

        const fp = positions[s.id];
        const tp = positions[t.id];

        if (!fp || !tp) return;

        if (s.id === t.id) {
          drawSelfLoop(
            svg,
            fp.x,
            fp.y,
            sym,
            false
          );
        }
        else {
          const direction =
            s.id < t.id ? 1 : -1;

          const offset =
            direction * (20 + index * 14);

          drawArrow(
            svg,
            fp.x,
            fp.y,
            tp.x,
            tp.y,
            sym,
            false,
            false,
            offset
          );
        }

      });

    });

  });

  const sp = positions[startId];

  if (sp) {
    const line = document.createElementNS(
      SVG_NS,
      'line'
    );

    line.setAttribute(
      'x1',
      sp.x - NODE_R - 24
    );

    line.setAttribute(
      'y1',
      sp.y
    );

    line.setAttribute(
      'x2',
      sp.x - NODE_R - 2
    );

    line.setAttribute(
      'y2',
      sp.y
    );

    line.setAttribute(
      'class',
      'start-arrow'
    );

    line.setAttribute(
      'marker-end',
      'url(#arrow)'
    );

    svg.appendChild(line);
  }

  states.forEach(s => {

    const p = positions[s.id];

    if (!p) return;

    drawState(
      svg,
      s,
      p.x,
      p.y,
      s.id === startId,
      s.id === acceptId
    );

  });

  document.getElementById(
    containerId
  ).innerHTML = '';

  document
    .getElementById(containerId)
    .appendChild(svg);
}

/* EXPORT FUNCTIONS GLOBALLY — FIXES "renderNFA not defined" */

window.renderNFA = renderNFA;
window.renderDFA = renderDFA;
}

/* ─────────────────────────────────────────
   FULL DFA RENDER (FIXED ARROWS) (FIXED ARROWS)
───────────────────────────────────────── */

function renderDFA(
  containerId,
  dfaStates
) {
  const start =
    dfaStates.find(
      s => s.id === 0
    ) || dfaStates[0];

  const layout = layoutDFA(
    dfaStates,
    start.id
  );

  const { positions, w, h } = layout;

  const svg = makeSVG(w, h);

  /* GROUP EDGES */

  const edgeCount = new Map();

  dfaStates.forEach(s => {
    Object.entries(
      s.transitions
    ).forEach(([sym, toId]) => {

      const key =
        s.id + '->' + toId;

      let index = 0;

      if (edgeCount.has(key))
        index =
          edgeCount.get(key) + 1;

      edgeCount.set(key, index);

      const fp = positions[s.id];
      const tp = positions[toId];

      if (!fp || !tp)
        return;

      if (s.id === toId) {
        drawSelfLoop(
          svg,
          fp.x,
          fp.y,
          sym,
          false
        );
      }
      else {
        const direction =
          s.id < toId ? 1 : -1;

        const offset =
          direction *
          (20 + index * 14);

        drawArrow(
          svg,
          fp.x,
          fp.y,
          tp.x,
          tp.y,
          sym,
          false,
          false,
          offset
        );
      }

    });
  });

  /* START ARROW */

  const sp = positions[start.id];

  if (sp) {
    const line = document.createElementNS(
      SVG_NS,
      'line'
    );

    line.setAttribute(
      'x1',
      sp.x - NODE_R - 24
    );

    line.setAttribute(
      'y1',
      sp.y
    );

    line.setAttribute(
      'x2',
      sp.x - NODE_R - 2
    );

    line.setAttribute(
      'y2',
      sp.y
    );

    line.setAttribute(
      'class',
      'start-arrow'
    );

    line.setAttribute(
      'marker-end',
      'url(#arrow)'
    );

    svg.appendChild(line);
  }

  /* DRAW STATES */

  dfaStates.forEach(s => {

    const p = positions[s.id];

    if (!p) return;

    drawState(
      svg,
      s,
      p.x,
      p.y,
      s.id === start.id,
      s.accept
    );

  });

  document.getElementById(
    containerId
  ).innerHTML = '';

  document
    .getElementById(containerId)
    .appendChild(svg);
}
