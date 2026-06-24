/**
 * Process raw string input array of edges to find tree structures, cycles, and duplicates.
 * @param {string[]} data - Array of node strings (e.g. "A->B", "A->C")
 * @returns {object} Processed result containing hierarchies, invalid_entries, duplicate_edges, and summary.
 */
function processHierarchies(data) {
  const invalidEntries = [];
  const duplicateEdgesSet = new Set();
  const seenEdges = new Set();
  
  // Maps child node to its parent node (each child has at most one parent)
  const parentMap = new Map();
  // Set of all unique nodes involved in kept edges
  const allNodes = new Set();
  // List of kept edges in order of appearance
  const keptEdges = [];

  // 1. Parse and validate input
  if (Array.isArray(data)) {
    for (const entry of data) {
      if (typeof entry !== 'string') {
        invalidEntries.push(String(entry));
        continue;
      }
      
      const trimmed = entry.trim();
      
      // Pattern: X->Y where X and Y are single uppercase letters
      const match = trimmed.match(/^([A-Z])->([A-Z])$/);
      if (!match) {
        invalidEntries.push(trimmed);
        continue;
      }
      
      const parent = match[1];
      const child = match[2];
      
      if (parent === child) {
        // Self-loop is invalid
        invalidEntries.push(trimmed);
        continue;
      }
      
      const edgeStr = `${parent}->${child}`;
      
      if (seenEdges.has(edgeStr)) {
        duplicateEdgesSet.add(edgeStr);
        continue;
      }
      
      seenEdges.add(edgeStr);
      
      // Multi-parent case: subsequent parents are silently discarded
      if (parentMap.has(child)) {
        continue;
      }
      
      parentMap.set(child, parent);
      keptEdges.push({ parent, child, edgeStr });
      allNodes.add(parent);
      allNodes.add(child);
    }
  }

  // 2. Identify connected components (using undirected representation of kept edges)
  const adj = {};
  for (const node of allNodes) {
    adj[node] = [];
  }
  for (const edge of keptEdges) {
    adj[edge.parent].push(edge.child);
    adj[edge.child].push(edge.parent);
  }

  // To preserve input order, find the order in which nodes first appeared in kept edges
  const nodesInOrder = [];
  for (const edge of keptEdges) {
    if (!nodesInOrder.includes(edge.parent)) nodesInOrder.push(edge.parent);
    if (!nodesInOrder.includes(edge.child)) nodesInOrder.push(edge.child);
  }

  const visited = new Set();
  const components = [];

  for (const node of nodesInOrder) {
    if (!visited.has(node)) {
      const compNodes = [];
      const queue = [node];
      visited.add(node);
      
      while (queue.length > 0) {
        const curr = queue.shift();
        compNodes.push(curr);
        for (const neighbor of adj[curr]) {
          if (!visited.has(neighbor)) {
            visited.add(neighbor);
            queue.push(neighbor);
          }
        }
      }
      components.push(compNodes);
    }
  }

  // 3. Process each component
  const hierarchies = [];
  let totalTrees = 0;
  let totalCycles = 0;
  let maxTreeDepth = -1;
  let largestTreeRoot = "";

  for (const compNodes of components) {
    // Find if there is a root in this component (node with no parent in parentMap)
    const roots = compNodes.filter(node => !parentMap.has(node));
    
    if (roots.length === 1) {
      // It's a valid tree!
      const root = roots[0];
      
      // Recursive tree builder
      const buildTree = (currNode) => {
        const children = keptEdges
          .filter(edge => edge.parent === currNode)
          .map(edge => edge.child);
          
        const treeObj = {};
        for (const child of children) {
          treeObj[child] = buildTree(child);
        }
        return treeObj;
      };

      // Recursive depth calculator
      const getDepth = (currNode) => {
        const children = keptEdges
          .filter(edge => edge.parent === currNode)
          .map(edge => edge.child);
          
        if (children.length === 0) {
          return 1;
        }
        let maxChildDepth = 0;
        for (const child of children) {
          maxChildDepth = Math.max(maxChildDepth, getDepth(child));
        }
        return 1 + maxChildDepth;
      };

      const tree = {};
      tree[root] = buildTree(root);
      const depth = getDepth(root);

      hierarchies.push({
        root,
        tree,
        depth
      });

      totalTrees++;

      // Update largest tree root info
      if (depth > maxTreeDepth) {
        maxTreeDepth = depth;
        largestTreeRoot = root;
      } else if (depth === maxTreeDepth) {
        // tiebreaker: lexicographically smaller root
        if (!largestTreeRoot || root < largestTreeRoot) {
          largestTreeRoot = root;
        }
      }
    } else {
      // Pure cycle component (roots.length === 0)
      // Pick lexicographically smallest node in component as root
      const root = [...compNodes].sort()[0];
      
      hierarchies.push({
        root,
        tree: {},
        has_cycle: true
      });
      
      totalCycles++;
    }
  }

  return {
    hierarchies,
    invalid_entries: invalidEntries,
    duplicate_edges: Array.from(duplicateEdgesSet),
    summary: {
      total_trees: totalTrees,
      total_cycles: totalCycles,
      largest_tree_root: largestTreeRoot
    }
  };
}

module.exports = {
  processHierarchies
};
