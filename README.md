# Regex to Finite Automaton — Thompson's Construction

A simple, single-file web application that converts a regular expression into an
ε-NFA using Thompson's Construction, then converts it to a DFA using Subset Construction.

---

## How to Run

1. Download or clone this project
2. Open **`index.html`** in any browser (Chrome, Firefox, Edge)
3. No installation, no server, no npm — it just works

---

## What It Does

| Feature | Description |
|---|---|
| Regex Parser | Parses your regex using a recursive-descent parser |
| ε-NFA Builder | Builds the NFA using Thompson's Construction |
| DFA Converter | Converts NFA → DFA using Subset Construction |
| Graph View | Visualizes both automata as SVG graphs |
| Transition Table | Shows the formal δ table for NFA and DFA |
| Simulator | Step through NFA execution on any input string |

---

## Supported Syntax

```
a           → single character
ab          → concatenation (implicit)
a|b         → union (alternation)
a*          → Kleene star (zero or more)
a+          → one or more
a?          → optional (zero or one)
(a|b)*      → grouping + operators combined
ε or e      → epsilon (empty string)
```

---

## Algorithms Used

### Thompson's Construction (Regex → ε-NFA)
Each regex operator becomes a small NFA fragment:
- **Symbol `a`** → two states, one labeled edge
- **Concat `AB`** → connect A's accept to B's start via ε
- **Union `A|B`** → new start and accept, ε-edges to/from both
- **Kleene `A*`** → new start/accept with ε-loops
- **Plus `A+`** → must enter A once; can loop after
- **Optional `A?`** → bypass A entirely via ε

### Subset Construction (ε-NFA → DFA)
- Each DFA state = a set of NFA states
- Start DFA state = ε-closure of NFA start
- For each symbol, compute `move()` then `ε-closure()`
- DFA state is accepting if it contains the NFA accept state

---

## File Structure

```
regex-simple/
└── index.html    ← Everything in one file (HTML + CSS + JS)
```

The JavaScript is split into 10 clearly commented sections inside `index.html`:

1. State structure
2. Thompson's NFA fragment builders
3. Regex parser (recursive descent)
4. NFA utilities (ε-closure, move, relabel)
5. Subset Construction (NFA → DFA)
6. Graph layout (BFS layering)
7. SVG rendering
8. Transition tables
9. Simulation engine
10. Main app controller

---

## Sample Inputs to Try

| Regex | Accepts |
|---|---|
| `(a\|b)*abb` | All strings over {a,b} ending in "abb" |
| `a*b+` | Zero or more a's followed by one or more b's |
| `(ab\|cd)*` | Zero or more repetitions of "ab" or "cd" |
| `(0\|1)*00` | Binary strings ending in "00" |
| `a?b*c` | Optional a, then b's, then c |

---

## Submitted By

- **Project**: Regular Expression to Finite Automaton Visualizer  
- **Algorithm**: Thompson's Construction + Subset Construction  
- **Technology**: HTML, CSS, JavaScript (no external libraries)
