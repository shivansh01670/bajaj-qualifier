import React, { useState } from 'react';
import { 
  Database, 
  GitFork, 
  RefreshCw, 
  AlertTriangle, 
  AlertCircle, 
  CheckCircle, 
  Copy, 
  Check, 
  Activity, 
  ChevronRight,
  User,
  Mail,
  Hash,
  Terminal,
  Layers,
  Sparkles
} from 'lucide-react';
import './App.css';

// Recursive Tree Node Renderer for UI
function TreeNode({ nodeName, childrenObj, isLastChild }) {
  const childrenKeys = Object.keys(childrenObj || {});
  const hasChildren = childrenKeys.length > 0;
  
  return (
    <div className="node-branch">
      <div className="node-item">
        <span className="node-connector-line"></span>
        <div className="node-pill">
          <span className="node-bullet"></span>
          <span className="node-label">{nodeName}</span>
        </div>
      </div>
      
      {hasChildren && (
        <div className="node-children-container">
          {childrenKeys.map((childKey, idx) => (
            <TreeNode 
              key={childKey} 
              nodeName={childKey} 
              childrenObj={childrenObj[childKey]} 
              isLastChild={idx === childrenKeys.length - 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// Tree Root Visualizer Component
function TreeVisualizer({ rootName, treeData }) {
  const rootChildren = treeData[rootName] || {};
  const childrenKeys = Object.keys(rootChildren);
  const hasChildren = childrenKeys.length > 0;

  return (
    <div className="tree-visualizer">
      <div className="tree-root-item">
        <div className="node-pill root-pill">
          <Sparkles className="root-icon" size={14} />
          <span className="node-label">{rootName}</span>
          <span className="root-badge">Root</span>
        </div>
      </div>
      
      {hasChildren && (
        <div className="node-children-container root-children-container">
          {childrenKeys.map((childKey, idx) => (
            <TreeNode 
              key={childKey} 
              nodeName={childKey} 
              childrenObj={rootChildren[childKey]} 
              isLastChild={idx === childrenKeys.length - 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function App() {
  const defaultInput = `[\n  "A->B", "A->C", "B->D", "C->E", "E->F",\n  "X->Y", "Y->Z", "Z->X",\n  "P->Q", "Q->R",\n  "G->H", "G->H", "G->I",\n  "hello", "1->2", "A->"\n]`;
  
  const [inputVal, setInputVal] = useState(defaultInput);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [response, setResponse] = useState(null);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState('visualizer'); // 'visualizer' | 'json'

  // Parses raw text input into a clean string array
  const parseRawInput = (text) => {
    const trimmed = text.trim();
    if (!trimmed) return [];
    
    // Try to parse as JSON Array
    if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map(item => String(item).trim());
        }
      } catch (err) {
        // Fallback to custom delimiter parsing if JSON fails
      }
    }
    
    // Split by newlines, commas, or semicolons
    return trimmed
      .split(/[\n,;]+/)
      .map(item => item.trim())
      .filter(item => item.length > 0);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    try {
      const parsedData = parseRawInput(inputVal);
      if (parsedData.length === 0) {
        throw new Error("Input data cannot be empty.");
      }

      // Send to the backend endpoint (/bfhl) relative to current host
      const res = await fetch('/bfhl', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ data: parsedData })
      });

      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.error || `HTTP error! status: ${res.status}`);
      }

      setResponse(result);
    } catch (err) {
      console.error("Submission failed:", err);
      setError(err.message || "Failed to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!response) return;
    navigator.clipboard.writeText(JSON.stringify(response, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="app-container">
      {/* Dynamic Background Glows */}
      <div className="glow-sphere sphere-1"></div>
      <div className="glow-sphere sphere-2"></div>

      {/* Navigation Header */}
      <header className="app-header glass-panel">
        <div className="header-brand">
          <Activity className="brand-logo" size={24} />
          <h1>Chitkara Hierarchy Visualizer</h1>
        </div>
        <div className="header-badge">Bajaj API Challenge</div>
      </header>

      <main className="main-content">
        {/* Left Side: Input & Settings */}
        <section className="control-panel glass-panel">
          <div className="panel-header">
            <Terminal size={18} className="panel-icon" />
            <h2>Edge Relationship Input</h2>
          </div>
          
          <div className="input-container">
            <label htmlFor="edges-input">Enter Node Relationships (JSON array, comma or newline separated)</label>
            <textarea
              id="edges-input"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder='Enter edges like: "A->B", "A->C" or [ "A->B", "B->C" ]'
              rows={10}
            />
          </div>

          <button 
            className={`submit-btn ${loading ? 'loading' : ''}`}
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <>
                <RefreshCw size={16} className="spinner" />
                Processing Graph...
              </>
            ) : (
              'Analyze Hierarchies'
            )}
          </button>

          {error && (
            <div className="error-card">
              <AlertCircle className="error-icon" size={18} />
              <div className="error-details">
                <strong>Analysis Failed</strong>
                <p>{error}</p>
              </div>
            </div>
          )}

          {/* Identity Information Panel */}
          <div className="identity-panel">
            <div className="identity-title">API Server Identity</div>
            <div className="identity-fields">
              <div className="identity-field">
                <User size={14} />
                <span>ID:</span>
                <strong>{response?.user_id || "aman_deep_24062002"}</strong>
              </div>
              <div className="identity-field">
                <Mail size={14} />
                <span>Email:</span>
                <strong>{response?.email_id || "amandeep.roll@chitkara.edu.in"}</strong>
              </div>
              <div className="identity-field">
                <Hash size={14} />
                <span>Roll:</span>
                <strong>{response?.college_roll_number || "2210991234"}</strong>
              </div>
            </div>
          </div>
        </section>

        {/* Right Side: Results */}
        <section className="results-panel">
          {!response && !loading && (
            <div className="empty-state glass-panel">
              <GitFork size={48} className="empty-icon" />
              <h3>Awaiting Analysis</h3>
              <p>Enter your hierarchy relationships on the left and click "Analyze Hierarchies" to generate trees, detect cycles, and extract structural metrics.</p>
            </div>
          )}

          {loading && (
            <div className="loading-state glass-panel">
              <RefreshCw size={36} className="spinner loading-icon" />
              <h3>Analyzing Relationships</h3>
              <p>Building dependency graphs, resolving diamond multi-parent references, and detecting cycles...</p>
            </div>
          )}

          {response && !loading && (
            <div className="dashboard-results">
              {/* Summary Stats Cards */}
              <div className="summary-grid">
                <div className="stat-card glass-panel">
                  <div className="stat-icon-wrapper success">
                    <Database size={20} />
                  </div>
                  <div className="stat-data">
                    <span className="stat-label">Valid Trees</span>
                    <span className="stat-value">{response.summary.total_trees}</span>
                  </div>
                </div>

                <div className="stat-card glass-panel">
                  <div className={`stat-icon-wrapper ${response.summary.total_cycles > 0 ? 'warning' : 'info'}`}>
                    <AlertTriangle size={20} />
                  </div>
                  <div className="stat-data">
                    <span className="stat-label">Cyclic Groups</span>
                    <span className="stat-value">{response.summary.total_cycles}</span>
                  </div>
                </div>

                <div className="stat-card glass-panel">
                  <div className="stat-icon-wrapper primary">
                    <Layers size={20} />
                  </div>
                  <div className="stat-data">
                    <span className="stat-label">Largest Tree Root</span>
                    <span className="stat-value">{response.summary.largest_tree_root || 'N/A'}</span>
                  </div>
                </div>
              </div>

              {/* Response Nav Tabs */}
              <div className="tabs-container glass-panel">
                <div className="tabs-header">
                  <button 
                    className={`tab-btn ${activeTab === 'visualizer' ? 'active' : ''}`}
                    onClick={() => setActiveTab('visualizer')}
                  >
                    <GitFork size={16} />
                    Hierarchy Tree View
                  </button>
                  <button 
                    className={`tab-btn ${activeTab === 'json' ? 'active' : ''}`}
                    onClick={() => setActiveTab('json')}
                  >
                    <Terminal size={16} />
                    Raw JSON Response
                  </button>
                </div>

                <div className="tabs-content">
                  {activeTab === 'visualizer' && (
                    <div className="visualizer-tab">
                      {/* Invalid and Duplicate Entries row */}
                      {(response.invalid_entries.length > 0 || response.duplicate_edges.length > 0) && (
                        <div className="issue-row">
                          {response.invalid_entries.length > 0 && (
                            <div className="issue-box danger-box">
                              <span className="issue-title">Invalid Entries ({response.invalid_entries.length})</span>
                              <div className="issue-badges">
                                {response.invalid_entries.map((item, idx) => (
                                  <span key={idx} className="badge badge-danger">{item}</span>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          {response.duplicate_edges.length > 0 && (
                            <div className="issue-box warning-box">
                              <span className="issue-title">Duplicate Edges ({response.duplicate_edges.length})</span>
                              <div className="issue-badges">
                                {response.duplicate_edges.map((item, idx) => (
                                  <span key={idx} className="badge badge-warning">{item}</span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Hierarchies listing */}
                      <div className="hierarchies-section">
                        <h3>Processed Hierarchies</h3>
                        {response.hierarchies.length === 0 ? (
                          <p className="no-hierarchies">No hierarchies detected in input edges.</p>
                        ) : (
                          <div className="hierarchies-grid">
                            {response.hierarchies.map((h, idx) => (
                              <div key={idx} className="hierarchy-card">
                                <div className="hierarchy-card-header">
                                  <span className="hierarchy-num">Group #{idx + 1}</span>
                                  {h.has_cycle ? (
                                    <span className="status-badge cycle">
                                      <AlertTriangle size={12} />
                                      Cycle Detected
                                    </span>
                                  ) : (
                                    <span className="status-badge tree">
                                      <CheckCircle size={12} />
                                      Depth: {h.depth}
                                    </span>
                                  )}
                                </div>
                                <div className="hierarchy-card-body">
                                  {h.has_cycle ? (
                                    <div className="cycle-message">
                                      <AlertCircle size={20} />
                                      <div>
                                        <strong>Pure Cycle Group</strong>
                                        <p>All nodes in this group are part of a closed cycle. Root assigned to smallest: <strong>{h.root}</strong>.</p>
                                      </div>
                                    </div>
                                  ) : (
                                    <TreeVisualizer rootName={h.root} treeData={h.tree} />
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {activeTab === 'json' && (
                    <div className="json-tab">
                      <div className="json-actions">
                        <span>API Raw Response Payload</span>
                        <button className="copy-btn" onClick={copyToClipboard}>
                          {copied ? <Check size={14} className="success-color" /> : <Copy size={14} />}
                          {copied ? 'Copied!' : 'Copy JSON'}
                        </button>
                      </div>
                      <pre className="json-pre">
                        <code>{JSON.stringify(response, null, 2)}</code>
                      </pre>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
