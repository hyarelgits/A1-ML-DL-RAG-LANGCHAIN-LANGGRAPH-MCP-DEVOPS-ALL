// App.js - React Frontend - Way 2 Microservices - Calls ONLY Java (8080), NOT Python (8000) - Microservices Rule: React -> Java -> Python
// React = Brain + Behaviour - What to show, what happens on click - CSS = Makeup - How it looks - See App.css for CSS part
import React, { useState, useEffect } from 'react'; // useState = Store input + result, useEffect = Load customers when page opens
import axios from 'axios'; // axios = To call Java Backend - Like RestTemplate in Java - React calls Java via axios
import './App.css'; // import App.css - CSS for this App - React + CSS together - React for logic, CSS for look
function App() { // App = Main component
  const [age, setAge] = useState(35); // age, default 35 - useState = React remembers value
  const [spend, setSpend] = useState(2500); // spend, default 2500
  const [visits, setVisits] = useState(8); // visits, default 8
  const [tenure, setTenure] = useState(18); // tenure, default 18
  const [result, setResult] = useState(null); // result = Java answer - Java got it from Python XGBoost - React does not know Python, only Java
  const [customers, setCustomers] = useState([]); // customers = 20 customers from Java -> PostgreSQL
  const [history, setHistory] = useState([]); // history = Prediction history from Java -> PostgreSQL
  const [ragQ, setRagQ] = useState("What to offer to young Pune customer with low spend?"); // ragQ = RAG question - Default example - Try 10 different point of view: VIP Delhi, Bangalore premium, Budget Shirdi, New Kolhapur
  const [ragAns, setRagAns] = useState(null); // ragAns = RAG answer from Java -> Python RAG -> ChromaDB
  const [mcpTools, setMcpTools] = useState([]); // mcpTools = MCP tools list from Java -> Python
  useEffect(() => { // useEffect = Run once when page opens - Load customers + history + MCP tools from Java
    axios.get('http://localhost:8080/api/customers').then(res => setCustomers(res.data)).catch(err => console.log(err)); // Call Java GET /api/customers - Java reads PostgreSQL directly - NOT Python
    axios.get('http://localhost:8080/api/history').then(res => setHistory(res.data)).catch(err => console.log(err)); // Call Java GET /api/history
    axios.get('http://localhost:8080/api/mcp-tools').then(res => setMcpTools(res.data.mcp_tools)).catch(err => console.log(err)); // Call Java GET /api/mcp-tools - Java calls Python for MCP tools
  }, []); // [] = Run only once
  const handlePredict = async () => { // handlePredict = When Predict button clicked - React -> Java -> Python
    try { // try
      const res = await axios.post(`http://localhost:8080/api/predict?age=${age}&monthly_spend=${spend}&visits=${visits}&tenure_months=${tenure}`); // axios.post = POST to Java /api/predict - POST because Java saves to DB - Java will call Python /ml-predict internally, save to PostgreSQL, return to React
      setResult(res.data); // Save Java answer - Contains XGBoost prediction + SHAP + via
      const h = await axios.get('http://localhost:8080/api/history'); // Reload history after new prediction
      setHistory(h.data); // Update history table
    } catch (err) { alert('Java Backend not running! Start Java first: mvn spring-boot:run - And Python ML must be running on 8000'); } // catch - If Java not running
  };
  const handleRag = async () => { // handleRag = When Ask RAG button clicked - React -> Java -> Python RAG
    try { // try
      const res = await axios.post(`http://localhost:8080/api/rag-ask?question=${encodeURIComponent(ragQ)}`); // axios.post to Java /api/rag-ask - encodeURIComponent = Encode spaces, ? etc. - Very Important for RAG question
      setRagAns(res.data); // Save RAG answer
    } catch (err) { alert('Java Backend not running! Start Java + Python ML first'); } // catch
  };
  return ( // return = What to show - JSX - HTML + JS mixed - className = CSS class from App.css - React uses className, not class - Because class is reserved in JS
    <div className="main-container"> {/* main-container = CSS class in App.css - Padding, font, background - React logic + CSS look together */}
      <h1 className="main-title">Customer Value Predictor - Way 2 - Java + Python Microservices</h1> {/* main-title = CSS - Big, blue, centre */}
      <p className="subtitle">Frontend: React + CSS | Backend: Java Spring Boot (8080) | ML: Python XGBoost + RAG (8000) | DB: PostgreSQL</p> {/* subtitle = CSS - Grey, small */}
      <p className="flow-box">Flow: React (3000) -&gt; Java (8080) -&gt; Python ML (8000) -&gt; PostgreSQL (5432) - React calls ONLY Java, Java calls Python</p> {/* flow-box = CSS - Light blue box - Shows Microservices flow */}
      <div className="form-card"> {/* form-card = CSS - Light grey box, padding, round corner - CSS makes it beautiful, React makes it work */}
        <label>Age: </label>
        <input type="number" value={age} onChange={e => setAge(e.target.value)} className="input-box" /> {/* input-box = CSS - Padding, border - onChange = React - When user types, setAge - React remembers */}
        <br /><br />
        <label>Monthly Spend: </label>
        <input type="number" value={spend} onChange={e => setSpend(e.target.value)} className="input-box" />
        <br /><br />
        <label>Visits: </label>
        <input type="number" value={visits} onChange={e => setVisits(e.target.value)} className="input-box" />
        <br /><br />
        <label>Tenure Months: </label>
        <input type="number" value={tenure} onChange={e => setTenure(e.target.value)} className="input-box" />
        <br /><br />
        <button onClick={handlePredict} className="predict-btn">Predict With XGBoost - Via Java + Python</button> {/* predict-btn = CSS - Dark blue, white text - onClick = React - Calls handlePredict - React + CSS together in one line */}
      </div>
      {result && ( // if result exists, show result box - React logic - && = If true, show
        <div className={result.high_value === 1 ? "result-box-green" : "result-box-orange"}> {/* result-box-green / orange = CSS - Green if High Value, Orange if Normal - React decides which CSS class to use - This is React + CSS together */}
          <h2>Result: {result.label} - Model: {result.model_used}</h2>
          <p><b>High Value:</b> {result.high_value}</p>
          <p><b>Predicted Spend:</b> {result.predicted_spend}</p>
          <p><b>Top Factor (SHAP):</b> {result.top_factor}</p>
          <p><b>Reason:</b> {result.reason}</p>
          <p><b>Saved To PostgreSQL:</b> {result.saved_to_postgres ? 'Yes - Saved via Java' : 'No'}</p>
          <p><b>Via:</b> {result.via}</p>
          <p><b>Graph - Spend Level:</b></p>
          <div className="graph-outer"> {/* graph-outer = CSS - Grey bar, 300px, height 20px */}
            <div className="graph-inner" style={{ width: `${Math.min(result.predicted_spend / 50, 300)}px` }}></div> {/* graph-inner = CSS - Blue bar - style width = React calculates width from predicted_spend - React + CSS together for graph */}
          </div>
          <p>Spend Bar - Longer bar = Higher spend = Higher value</p>
        </div>
      )}
      <h2>RAG Ask - Ask From 10 Customer Files - Via Java -&gt; Python RAG</h2>
      <p>Try 10 point of view: 1) What to offer to young Pune customer with low spend? 2) What to offer to VIP Delhi customer? 3) What to offer to Bangalore premium customer? 4) What to offer to budget Shirdi customer? 5) What to offer to new Kolhapur customer?</p>
      <input type="text" value={ragQ} onChange={e => setRagQ(e.target.value)} className="rag-input" /> {/* rag-input = CSS - Wide input 500px */}
      <button onClick={handleRag} className="rag-btn">Ask RAG</button> {/* rag-btn = CSS - Green button */}
      {ragAns && (
        <div className="rag-answer-box"> {/* rag-answer-box = CSS - Light yellow box */}
          <h3>RAG Answer - Via: {ragAns.via}</h3>
          <p><b>Question:</b> {ragAns.question}</p>
          <p><b>Confidence:</b> {ragAns.confidence}</p>
          <p style={{ whiteSpace: 'pre-wrap' }}><b>Answer:</b> {ragAns.answer}</p>
        </div>
      )}
      <h2>MCP Tools - Model Context Protocol - Standard Tools AI Can Call</h2>
      <ul>{mcpTools.map((t, i) => (<li key={i}><b>{t.name}</b> - {t.purpose}</li>))}</ul>
      <p>LangChain = Chain: Question - Retrieve - Answer - Straight line. LangGraph = Graph: Retrieve - Check - Answer OR Re-Retrieve - Loop + Decision. MCP = Standard: All tools follow same standard, AI can call any tool.</p>
      <p><b>React vs CSS:</b> React = Brain - What to show, what happens on click, call Java. CSS = Makeup - How it looks - Colour, size, shape. See App.css for CSS part.</p>
      <h2>All 20 Customers - From PostgreSQL - Via Java</h2>
      <table className="data-table"><thead><tr><th>Age</th><th>Spend</th><th>Visits</th><th>Tenure</th><th>High Value</th></tr></thead><tbody>{customers.map((c, i) => (<tr key={i}><td>{c.age}</td><td>{c.monthly_spend}</td><td>{c.visits}</td><td>{c.tenure_months}</td><td>{c.high_value}</td></tr>))}</tbody></table>
      <h2>Prediction History - From PostgreSQL - Via Java - With XGBoost + SHAP</h2>
      <table className="data-table"><thead><tr><th>Age</th><th>Spend</th><th>Visits</th><th>Tenure</th><th>Label</th><th>Predicted Spend</th><th>Model</th><th>SHAP Reason</th><th>Time</th></tr></thead><tbody>{history.map((h, i) => (<tr key={i}><td>{h.age}</td><td>{h.monthly_spend}</td><td>{h.visits}</td><td>{h.tenure_months}</td><td>{h.predicted_label}</td><td>{h.predicted_spend}</td><td>{h.model_used}</td><td>{h.shap_reason}</td><td>{h.created_at}</td></tr>))}</tbody></table>
    </div>
  );
}
export default App; // export App - So index.js can import App
