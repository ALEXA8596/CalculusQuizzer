import React, { useState } from 'react';
import MathInput from './MathInput';

const SetCreator = ({ onExit }) => {
  const [topicMeta, setTopicMeta] = useState({
    id: '',
    title: '',
    description: ''
  });

  const [formulas, setFormulas] = useState([]);
  const [currentFormula, setCurrentFormula] = useState({
    name: '',
    latex: ''
  });

  const [exportData, setExportData] = useState(null);

  const handleMetaChange = (e) => {
    setTopicMeta({ ...topicMeta, [e.target.name]: e.target.value });
  };

  const handleFormulaChange = (field, value) => {
    setCurrentFormula({ ...currentFormula, [field]: value });
  };

  const addFormula = () => {
    if (!currentFormula.name || !currentFormula.latex) return;
    
    // Generate a simple ID if not present
    const newFormula = {
      ...currentFormula,
      id: currentFormula.name.toLowerCase().replace(/[^a-z0-9]/g, '_').substring(0, 20) + '_' + Date.now()
    };

    setFormulas([...formulas, newFormula]);
    setCurrentFormula({ name: '', latex: '' }); // Reset
  };

  const removeFormula = (index) => {
    const newFormulas = [...formulas];
    newFormulas.splice(index, 1);
    setFormulas(newFormulas);
  };

  const generateExport = () => {
    // Basic validation
    if (!topicMeta.id) {
       // auto-generate id from title if missing
       topicMeta.id = topicMeta.title.toLowerCase().replace(/[^a-z0-9]/g, '_');
    }

    const output = {
        id: topicMeta.id,
        title: topicMeta.title,
        description: topicMeta.description,
        formulas: formulas
    };

    // We want to export it as a code snippet that can be pasted into a .js file
    const jsonStr = JSON.stringify([output], null, 2);
    const fileContent = `export const TOPICS = ${jsonStr};`;
    setExportData(fileContent);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(exportData);
    alert('Copied to clipboard! Save this as a .js file in src/data/sets/');
  };

  return (
    <div className="creator-container">
      <div className="creator-header">
        <button onClick={onExit} className="secondary-btn">← Back to Menu</button>
        <h2>Create New Formula Set</h2>
      </div>

      <div className="creator-layout">
        {/* Left Column: Editor */}
        <div className="creator-form">
          <section className="meta-section">
            <h3>1. Set Details</h3>
            <div className="form-group">
                <label>Title</label>
                <input 
                    name="title" 
                    value={topicMeta.title} 
                    onChange={handleMetaChange} 
                    placeholder="e.g. Advanced Integrals"
                />
            </div>
            <div className="form-group">
                <label>Description</label>
                <input 
                    name="description" 
                    value={topicMeta.description} 
                    onChange={handleMetaChange} 
                    placeholder="Short description of the topic"
                />
            </div>
            <div className="form-group">
                <label>ID (Optional)</label>
                <input 
                    name="id" 
                    value={topicMeta.id} 
                    onChange={handleMetaChange} 
                    placeholder="unique_id"
                />
            </div>
          </section>

          <section className="formula-section">
            <h3>2. Add Formulas</h3>
            
            <div className="add-formula-card">
                <div className="form-group">
                    <label>Prompt / Name</label>
                    <input 
                        value={currentFormula.name}
                        onChange={(e) => handleFormulaChange('name', e.target.value)}
                        placeholder="e.g. Integral of tan(x)"
                    />
                </div>
                
                <div className="form-group">
                    <label>Formula (LaTeX)</label>
                    <MathInput 
                        value={currentFormula.latex}
                        onChange={(val) => handleFormulaChange('latex', val)}
                    />
                </div>

                <button onClick={addFormula} className="primary-btn" disabled={!currentFormula.name || !currentFormula.latex}>
                    Add Formula
                </button>
            </div>
          </section>
        </div>

        {/* Right Column: Preview & Export */}
        <div className="creator-preview">
            <section>
                <h3>List ({formulas.length})</h3>
                <ul className="formula-list">
                    {formulas.map((f, idx) => (
                        <li key={idx} className="formula-item">
                            <div>
                                <strong>{f.name}</strong>
                                <br/>
                                <small className="latex-preview">{f.latex}</small>
                            </div>
                            <button onClick={() => removeFormula(idx)} className="delete-btn">×</button>
                        </li>
                    ))}
                    {formulas.length === 0 && <p className="text-muted">No formulas added yet.</p>}
                </ul>
            </section>

            <section className="export-section">
                <button onClick={generateExport} className="primary-btn block-btn">Generate Export</button>

                {exportData && (
                    <div className="export-result">
                        <textarea readOnly value={exportData} rows={10} />
                        <button onClick={copyToClipboard} className="secondary-btn block-btn">Copy to Clipboard</button>
                        <p className="help-text">
                           Create a new file in <code>src/data/sets/my_new_set.js</code> and paste this content.
                        </p>
                    </div>
                )}
            </section>
        </div>
      </div>
    </div>
  );
};

export default SetCreator;
