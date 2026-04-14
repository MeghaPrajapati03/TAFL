let currentNFA = null;
let currentDFA = null;

function buildAutomaton() {
  const regex = document.getElementById('regexInput').value.trim();
  const errBox = document.getElementById('errorBox');
  errBox.style.display = 'none';

  if (!regex) { showError('Please enter a regular expression.'); return; }

  try {
    // 1. Parse regex and build NFA via Thompson's Construction
    const fragment = parseRegex(regex);
    fragment.accept.accept = true;

    // 2. Collect all states
    const states = getAllStates(fragment.start);
    relabelStates(states);

    // 3. Build NFA object
    currentNFA = {
      states:   states,
      startId:  fragment.start.id,
      acceptId: fragment.accept.id,
      alphabet: getAlphabet(states)
    };

    // 4. Build DFA via Subset Construction
    currentDFA = subsetConstruction(states, fragment.start, fragment.accept.id, currentNFA.alphabet);

    // 5. Update stats
    const totalTrans = states.reduce((n, s) =>
      n + Object.values(s.transitions).reduce((m, ts) => m + ts.length, 0) + s.epsilons.length, 0
    );
    document.getElementById('statStates').textContent = states.length;
    document.getElementById('statTrans').textContent  = totalTrans;
    document.getElementById('statAlpha').textContent  = currentNFA.alphabet.length || 0;
    document.getElementById('statDFA').textContent    = currentDFA.length;

    // 6. Render everything
    renderNFA('nfaCanvas', currentNFA);
    renderDFA('dfaCanvas', currentDFA);
    buildNFATable(currentNFA);
    buildDFATable(currentDFA, currentNFA.alphabet);
    renderNFA('simCanvas', currentNFA);

    // 7. Reset simulation
    simReset();

    // 8. Show the UI
    document.getElementById('emptyState').style.display  = 'none';
    document.getElementById('statsCard').style.display   = 'block';
    document.getElementById('mainCard').style.display    = 'block';

  } catch (err) {
    showError('Parse error: ' + err.message);
  }
}

function showError(msg) {
  const el = document.getElementById('errorBox');
  el.textContent  = msg;
  el.style.display = 'block';
}

function loadExample(regex) {
  document.getElementById('regexInput').value = regex;
  buildAutomaton();
}

function switchTab(name, btn) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  document.getElementById('panel-' + name).classList.add('active');
}

// Allow pressing Enter to build
document.getElementById('regexInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') buildAutomaton();
});