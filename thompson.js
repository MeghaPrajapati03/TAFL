function buildSymbol(ch) {
  const s = newState();
  const a = newState();
  s.transitions[ch] = [a];
  return { start: s, accept: a };
}

// Matches empty string ε
function buildEpsilon() {
  const s = newState();
  const a = newState();
  s.epsilons.push(a);
  return { start: s, accept: a };
}

// AB — concatenation
function buildConcat(A, B) {
  // Wire A's accept into B's start via epsilon
  A.accept.epsilons.push(B.start);
  return { start: A.start, accept: B.accept };
}

// A|B — union / alternation
function buildUnion(A, B) {
  const s = newState();
  const a = newState();
  s.epsilons.push(A.start, B.start);   // new start → both branches
  A.accept.epsilons.push(a);            // both branches → new accept
  B.accept.epsilons.push(a);
  return { start: s, accept: a };
}

// A* — Kleene star (zero or more)
function buildKleene(A) {
  const s = newState();
  const a = newState();
  s.epsilons.push(A.start, a);          // can skip entirely
  A.accept.epsilons.push(A.start, a);   // can loop or exit
  return { start: s, accept: a };
}

// A+ — one or more
function buildPlus(A) {
  const s = newState();
  const a = newState();
  s.epsilons.push(A.start);             // must enter once
  A.accept.epsilons.push(A.start, a);   // then can loop or exit
  return { start: s, accept: a };
}

// A? — zero or one
function buildOptional(A) {
  const s = newState();
  const a = newState();
  s.epsilons.push(A.start, a);          // bypass A entirely (ε) or go through it
  A.accept.epsilons.push(a);
  return { start: s, accept: a };
}
