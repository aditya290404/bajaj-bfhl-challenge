const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const USER_ID = "adityaprasad_29042004";
const EMAIL_ID = "ap3783@srmist.edu.in";
const COLLEGE_ROLL = "RA2311003011138";

const VALID_EDGE = /^[A-Z]->[A-Z]$/;

function parseInput(data) {
  const validEdges = [];
  const invalidEntries = [];
  const duplicateEdges = [];
  const seenEdges = new Set();

  for (let raw of data) {
    if (typeof raw !== 'string') {
      invalidEntries.push(String(raw));
      continue;
    }
    const entry = raw.trim();
    if (!VALID_EDGE.test(entry)) {
      invalidEntries.push(raw);
      continue;
    }
    const [parent, child] = entry.split('->');
    if (parent === child) {
      invalidEntries.push(raw);
      continue;
    }
    if (seenEdges.has(entry)) {
      if (!duplicateEdges.includes(entry)) duplicateEdges.push(entry);
    } else {
      seenEdges.add(entry);
      validEdges.push([parent, child]);
    }
  }

  return { validEdges, invalidEntries, duplicateEdges };
}

function buildHierarchies(validEdges) {
  const childrenOf = {};
  const parentOf = {};
  const allNodes = new Set();

  for (const [p, c] of validEdges) {
    if (!childrenOf[p]) childrenOf[p] = [];
    if (parentOf[c] === undefined) {
      parentOf[c] = p;
      childrenOf[p].push(c);

      allNodes.add(p);
      allNodes.add(c);
    }
  }

  const nodes = [...allNodes];
  const visited = new Set();
  const components = [];

  function getNeighbors(n) {
    const neighbors = [];
    if (childrenOf[n]) neighbors.push(...childrenOf[n]);
    if (parentOf[n] !== undefined) neighbors.push(parentOf[n]);
    return neighbors;
  }

  for (const node of nodes) {
    if (visited.has(node)) continue;
    const component = [];
    const queue = [node];
    while (queue.length) {
      const cur = queue.shift();
      if (visited.has(cur)) continue;
      visited.add(cur);
      component.push(cur);
      for (const nb of getNeighbors(cur)) queue.push(nb);
    }
    components.push(component);
  }

  const hierarchies = [];

  for (const comp of components) {
    const roots = comp.filter(n => parentOf[n] === undefined);
    const root = roots.length > 0
      ? roots.sort()[0]
      : comp.sort()[0];

    function hasCycle() {
      const color = {};
      function dfs(n) {
        color[n] = 1;
        for (const c of (childrenOf[n] || [])) {
          if (color[c] === 1) return true;
          if (!color[c] && dfs(c)) return true;
        }
        color[n] = 2;
        return false;
      }
      for (const n of comp) {
        if (!color[n] && dfs(n)) return true;
      }
      return false;
    }

    if (hasCycle()) {
      hierarchies.push({ root, tree: {}, has_cycle: true });
      continue;
    }

    function buildTree(n) {
      const obj = {};
      if (childrenOf[n]) {
        for (const c of childrenOf[n]) {
          obj[c] = buildTree(c);
        }
      }
      return obj;
    }

    function calcDepth(n) {
      if (!childrenOf[n] || childrenOf[n].length === 0) return 1;
      return 1 + Math.max(...childrenOf[n].map(calcDepth));
    }

    const tree = { [root]: buildTree(root) };
    const depth = calcDepth(root);
    hierarchies.push({ root, tree, depth });
  }

  return hierarchies;
}

app.post('/bfhl', (req, res) => {
  try {
    const { data } = req.body;
    if (!Array.isArray(data)) {
      return res.status(400).json({ error: 'data must be an array' });
    }

    const { validEdges, invalidEntries, duplicateEdges } = parseInput(data);
    const hierarchies = buildHierarchies(validEdges);

    const nonCyclic = hierarchies.filter(h => !h.has_cycle);
    const cyclic = hierarchies.filter(h => h.has_cycle);

    let largest_tree_root = '';
    if (nonCyclic.length > 0) {
      const maxDepth = Math.max(...nonCyclic.map(h => h.depth));
      const candidates = nonCyclic
        .filter(h => h.depth === maxDepth)
        .map(h => h.root)
        .sort();
      largest_tree_root = candidates[0];
    }

    return res.json({
      user_id: USER_ID,
      email_id: EMAIL_ID,
      college_roll_number: COLLEGE_ROLL,
      hierarchies,
      invalid_entries: invalidEntries,
      duplicate_edges: duplicateEdges,
      summary: {
        total_trees: nonCyclic.length,
        total_cycles: cyclic.length,
        largest_tree_root
      }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

const path = require('path');

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

const PORT = Math.max(process.env.PORT || 3000, 3000);
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
