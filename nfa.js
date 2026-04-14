/* ──────────────────────────────────────────────────────────────────────────
   PART 4 — NFA UTILITIES
   Helper functions to work with the built NFA.
────────────────────────────────────────────────────────────────────────── */

// Collect all states reachable from start (BFS)
function getAllStates(startState) {
  const visited = new Set();
  const queue   = [startState];
  const states  = [];
  while (queue.length > 0) {
    const s = queue.shift();
    if (visited.has(s.id)) continue;
    visited.add(s.id);
    states.push(s);
    s.epsilons.forEach(n => { if (!visited.has(n.id)) queue.push(n); });
    Object.values(s.transitions).forEach(targets => {
      targets.forEach(n => { if (!visited.has(n.id)) queue.push(n); });
    });
  }
  return states;
}

// Relabel all states as q0, q1, q2 ...
function relabelStates(states) {
  states.forEach((s, i) => { s.label = 'q' + i; });
}

// Get all input symbols used (not ε)
function getAlphabet(states) {
  const alpha = new Set();
  states.forEach(s => Object.keys(s.transitions).forEach(ch => alpha.add(ch)));
  return [...alpha].sort();
}

// Epsilon-closure: all states reachable via ε from a set of state IDs
function epsilonClosure(stateIds, allStates) {
  const stateMap = new Map(allStates.map(s => [s.id, s]));
  const closure  = new Set(stateIds);
  const stack    = [...stateIds];
  while (stack.length > 0) {
    const sid = stack.pop();
    const s   = stateMap.get(sid);
    if (!s) continue;
    s.epsilons.forEach(next => {
      if (!closure.has(next.id)) {
        closure.add(next.id);
        stack.push(next.id);
      }
    });
  }
  return [...closure].sort((a, b) => a - b);
}

// Move: states reachable from stateIds via symbol 'sym'
function move(stateIds, sym, allStates) {
  const stateMap = new Map(allStates.map(s => [s.id, s]));
  const reached  = new Set();
  stateIds.forEach(sid => {
    const s = stateMap.get(sid);
    if (s && s.transitions[sym]) {
      s.transitions[sym].forEach(t => reached.add(t.id));
    }
  });
  return [...reached];
}
