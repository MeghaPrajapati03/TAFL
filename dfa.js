/* ──────────────────────────────────────────────────────────────────────────
   PART 5 — SUBSET CONSTRUCTION (NFA → DFA)
   Each DFA state = a set of NFA state IDs.
   Algorithm:
     1. Start DFA state = ε-closure of NFA start state
     2. For each unprocessed DFA state and each input symbol:
        - Compute move, then ε-closure
        - If result is new, add it as a new DFA state
     3. A DFA state is accepting if it contains the NFA accept state ID
────────────────────────────────────────────────────────────────────────── */

function subsetConstruction(nfaStates, nfaStart, nfaAcceptId, alphabet) {
  const startClosure = epsilonClosure([nfaStart.id], nfaStates);
  const key = ids => ids.join(',');

  // Map from key → DFA state object
  const dfaMap    = new Map();
  const dfaStates = [];
  let dfaIdCount  = 0;

  function getOrCreate(ids) {
    const k = key(ids);
    if (!dfaMap.has(k)) {
      const ds = {
        id:        dfaIdCount++,
        label:     'D' + dfaIdCount,
        nfaIds:    ids,
        accept:    ids.includes(nfaAcceptId),
        transitions: {}   // symbol → DFA id
      };
      dfaMap.set(k, ds);
      dfaStates.push(ds);
    }
    return dfaMap.get(k);
  }

  const startDFA = getOrCreate(startClosure);
  startDFA.label = 'D0';   // rename start

  const queue = [startDFA];
  while (queue.length > 0) {
    const current = queue.shift();
    for (const sym of alphabet) {
      const moved   = move(current.nfaIds, sym, nfaStates);
      if (moved.length === 0) continue;   // dead / no transition
      const closure = epsilonClosure(moved, nfaStates);
      const next    = getOrCreate(closure);
      current.transitions[sym] = next.id;
      // if just created, add to queue
      if (!queue.includes(next) && dfaStates.indexOf(next) > dfaStates.indexOf(current)) {
        queue.push(next);
      }
    }
  }

  // Re-label DFA states nicely
  dfaStates.forEach((s, i) => { s.label = 'D' + i; });

  return dfaStates;
}