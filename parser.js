/* ──────────────────────────────────────────────────────────────────────────
   PART 3 — REGEX PARSER
   Converts regex string → NFA fragment using recursive descent.

   Grammar:
     expression → concat ('|' concat)*
     concat     → repeat+
     repeat     → atom ['*' | '+' | '?']
     atom       → '(' expression ')' | ε-literal | symbol
────────────────────────────────────────────────────────────────────────── */

let tokens = [];
let pos = 0;

function tokenize(regex) {
  // Split into individual characters (operators and literals)
  const result = [];
  for (let i = 0; i < regex.length; i++) {
    const ch = regex[i];
    if (ch === ' ') continue;   // ignore spaces
    result.push(ch);
  }
  return result;
}

function peek()    { return tokens[pos]; }
function consume() { return tokens[pos++]; }

function parseExpression() {
  // expression → concat ('|' concat)*
  let left = parseConcat();
  while (peek() === '|') {
    consume();                   // eat '|'
    const right = parseConcat();
    left = buildUnion(left, right);
  }
  return left;
}

function parseConcat() {
  // concat → repeat+   (implicit concatenation)
  let node = null;
  // Keep parsing atoms while there are tokens that can start an atom
  while (peek() !== undefined && peek() !== ')' && peek() !== '|') {
    const frag = parseRepeat();
    node = (node === null) ? frag : buildConcat(node, frag);
  }
  // Empty group → epsilon
  if (node === null) node = buildEpsilon();
  return node;
}

function parseRepeat() {
  // repeat → atom ['*' | '+' | '?']
  let frag = parseAtom();
  while (peek() === '*' || peek() === '+' || peek() === '?') {
    const op = consume();
    if      (op === '*') frag = buildKleene(frag);
    else if (op === '+') frag = buildPlus(frag);
    else if (op === '?') frag = buildOptional(frag);
  }
  return frag;
}

function parseAtom() {
  // atom → '(' expression ')' | 'ε' | any-other-char
  const t = peek();
  if (t === '(') {
    consume();                           // eat '('
    const inner = parseExpression();
    if (peek() !== ')') throw new Error("Missing closing ')'");
    consume();                           // eat ')'
    return inner;
  } else if (t === 'ε' || t === 'e') {
    consume();
    return buildEpsilon();
  } else if (t !== undefined && t !== ')' && t !== '|' && t !== '*' && t !== '+' && t !== '?') {
    consume();
    return buildSymbol(t);
  } else {
    throw new Error("Unexpected character: '" + t + "'");
  }
}

function parseRegex(regex) {
  resetCounter();
  tokens = tokenize(regex);
  pos = 0;
  const result = parseExpression();
  if (pos < tokens.length) throw new Error("Unexpected character: '" + tokens[pos] + "'");
  return result;
}

