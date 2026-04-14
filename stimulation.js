let simSteps    = [];
let simCurrent  = -1;
let simPrepared = false;

function simPrepare() {
  const input  = document.getElementById('simInput').value;
  const chars  = [...input];   // split into characters

  simSteps   = [];
  simCurrent = -1;

  // Step 0: start state epsilon closure
  const startClosure = epsilonClosure([currentNFA.startId], currentNFA.states);
  simSteps.push({
    char:   null,
    active: startClosure,
    note:   'Start: ε-closure of start state'
  });

  let current = startClosure;
  for (const ch of chars) {
    const moved   = move(current, ch, currentNFA.states);
    const closure = moved.length > 0 ? epsilonClosure(moved, currentNFA.states) : [];
    simSteps.push({
      char:   ch,
      active: closure,
      note:   closure.length > 0
                ? `Read '${ch}' → move + ε-closure`
                : `Read '${ch}' → no transitions (dead)`
    });
    current = closure;
    if (closure.length === 0) break;
  }

  const accepted = current.includes(currentNFA.acceptId);
  simSteps.push({
    char:     null,
    active:   current,
    note:     accepted ? '✅ ACCEPTED' : '❌ REJECTED',
    final:    true,
    accepted: accepted
  });

  simPrepared = true;
}

function simRun() {
  if (!currentNFA) { alert('Please build an automaton first.'); return; }
  simPrepare();
  simCurrent = simSteps.length - 1;
  updateSimDisplay();
  renderTraceAll();
}

function simStep() {
  if (!currentNFA) { alert('Please build an automaton first.'); return; }
  if (!simPrepared) simPrepare();
  if (simCurrent < simSteps.length - 1) simCurrent++;
  updateSimDisplay();
  appendTraceRow(simCurrent);
}

function simReset() {
  simSteps    = [];
  simCurrent  = -1;
  simPrepared = false;
  if (currentNFA) {
    renderNFA('simCanvas', currentNFA);
  }
  document.getElementById('simStatus').className = 'sim-status';
  document.getElementById('simStatus').textContent = 'Enter a string and click Run or Step.';
  document.getElementById('traceBody').innerHTML = '';
}

function updateSimDisplay() {
  const step   = simSteps[simCurrent];
  if (!step) return;

  const status = document.getElementById('simStatus');
  const active = new Set(step.active);

  // Re-render NFA with highlighted states
  renderNFA('simCanvas', currentNFA, active);

  if (step.final) {
    status.className = 'sim-status ' + (step.accepted ? 'accepted' : 'rejected');
    status.textContent = step.note;
  } else {
    status.className = 'sim-status stepping';
    status.textContent = `Step ${simCurrent}: ${step.note}  →  Active: {${step.active.join(', ')}}`;
  }
}

function getStateLabel(id) {
  const s = currentNFA.states.find(st => st.id === id);
  return s ? s.label : id;
}

function renderTraceAll() {
  document.getElementById('traceBody').innerHTML = '';
  simSteps.forEach((_, i) => appendTraceRow(i));
}

function appendTraceRow(index) {
  const step   = simSteps[index];
  const isLast = index === simSteps.length - 1;

  const labels = step.active.map(id => getStateLabel(id)).join(', ');
  const charDisplay = step.char !== null
    ? step.char
    : (isLast ? (step.accepted ? '✓' : '✗') : 'start');

  const div = document.createElement('div');
  div.className = 'trace-row' +
    (isLast ? ' last-row ' + (step.accepted ? 'ok' : 'bad') : '');

  div.innerHTML = `
    <span class="t-step">${index}.</span>
    <span class="t-char">${charDisplay}</span>
    <span class="t-states">{${labels || '∅'}}</span>
    <span class="t-note">${step.note}</span>
  `;

  document.getElementById('traceBody').appendChild(div);
  div.scrollIntoView({ block: 'nearest' });
}

