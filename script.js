let stateCounter = 0;

function newState() {
  return {
    id: stateCounter++,
    label: 'q' + stateCounter,   // will be renamed after build
    epsilons: [],
    transitions: {},
    accept: false
  };
}

function resetCounter() {
  stateCounter = 0;
}


