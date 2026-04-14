function buildNFATable(nfa) {
  const { states, startId, acceptId, alphabet } = nfa;
  const cols = [...alphabet, 'ε'];

  let html = '<table><thead><tr><th>State</th>';
  cols.forEach(c => { html += `<th>${c}</th>`; });
  html += '</tr></thead><tbody>';

  states.forEach(s => {
    const isS = s.id === startId, isA = s.id === acceptId;
    const cls = isA ? 'is-accept' : (isS ? 'is-start' : '');
    html += `<tr><td class="${cls}">${isS ? '→ ' : ''}${s.label}${isA ? ' *' : ''}</td>`;
    cols.forEach(c => {
      if (c === 'ε') {
        const t = s.epsilons.map(e => e.label).join(', ') || '—';
        html += `<td class="eps-cell">${t}</td>`;
      } else {
        const t = (s.transitions[c] || []).map(e => e.label).join(', ') || '—';
        html += `<td>${t}</td>`;
      }
    });
    html += '</tr>';
  });

  html += '</tbody></table>';
  document.getElementById('nfaTable').innerHTML = html;
}

function buildDFATable(dfaStates, alphabet) {
  const start = dfaStates.find(s => s.id === 0) || dfaStates[0];

  let html = '<table><thead><tr><th>DFA State</th><th>NFA States</th>';
  alphabet.forEach(c => { html += `<th>${c}</th>`; });
  html += '</tr></thead><tbody>';

  dfaStates.forEach(s => {
    const isS = s.id === start.id;
    const cls = s.accept ? 'is-accept' : (isS ? 'is-start' : '');
    html += `<tr>
      <td class="${cls}">${isS ? '→ ' : ''}${s.label}${s.accept ? ' *' : ''}</td>
      <td>{${s.nfaIds.join(', ')}}</td>`;
    alphabet.forEach(c => {
      const toId = s.transitions[c];
      const to   = dfaStates.find(st => st.id === toId);
      html += `<td>${to ? to.label : '—'}</td>`;
    });
    html += '</tr>';
  });

  html += '</tbody></table>';
  document.getElementById('dfaTable').innerHTML = html;
}
