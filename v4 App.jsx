import React, { useEffect, useState } from "react";

export default function App() {

  const [incidents, setIncidents] = useState([]);

  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [severity, setSeverity] = useState("high");
  const [ip, setIp] = useState("");

  const [question, setQuestion] = useState("");

  const [ragResult, setRagResult] = useState(null);

  const load = () => {

    fetch("http://127.0.0.1:8000/incidents")
      .then((r) => r.json())
      .then((data) => {

        console.log("DATA FROM API:", data);

        setIncidents(data);

      })
      .catch((e) =>
        console.log("Backend not running", e)
      );

  };

  useEffect(() => {

    load();

  }, []);

  const submit = async () => {

    await fetch(
      "http://127.0.0.1:8000/incidents",
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({

          title,
          description: desc,
          severity,
          source_ip: ip,

        }),
      }
    );

    load();

    setTitle("");
    setDesc("");
    setSeverity("high");
    setIp("");

  };

  const askAI = async () => {

    try {

      const response = await fetch(
        `http://127.0.0.1:8000/rag/${encodeURIComponent(question)}`
      );

      const data = await response.json();

      console.log("RAG Response:", data);

      setRagResult(data);

    } catch (err) {

      console.log("RAG Error:", err);

    }

  };

  return (

    <div
      style={{
        padding: "20px",
        fontFamily: "Arial",
      }}
    >

      <h1>Security Incident Portal</h1>

      <hr />

      <h2>Report Incident</h2>

      <input
        placeholder="Title"
        value={title}
        onChange={(e) =>
          setTitle(e.target.value)
        }
      />

      <br /><br />

      <input
        placeholder="Description"
        value={desc}
        onChange={(e) =>
          setDesc(e.target.value)
        }
      />

      <br /><br />

      <input
        placeholder="Severity"
        value={severity}
        onChange={(e) =>
          setSeverity(e.target.value)
        }
      />

      <br /><br />

      <input
        placeholder="Source IP"
        value={ip}
        onChange={(e) =>
          setIp(e.target.value)
        }
      />

      <br /><br />

      <button onClick={submit}>
        Submit Incident
      </button>

      <hr />

      <h2>Incidents - SQLite + AI</h2>

      <table
        border="1"
        cellPadding="8"
      >

        <thead>

          <tr>
            <th>ID</th>
            <th>Title</th>
            <th>Severity</th>
            <th>IP</th>
            <th>Predicted</th>
            <th>Cluster</th>
          </tr>

        </thead>

        <tbody>

          {incidents.map((i) => (

            <tr key={i.id}>

              <td>{i.id}</td>

              <td>{i.title}</td>

              <td>{i.severity}</td>

              <td>{i.source_ip}</td>

              <td>{i.predicted_label}</td>

              <td>{i.cluster}</td>

            </tr>

          ))}

        </tbody>

      </table>

      <hr />

      <h2>
        Ask AI - RAG + ChromaDB + MCP
      </h2>

      <input
        style={{ width: "500px" }}
        placeholder="Ask Question"
        value={question}
        onChange={(e) =>
          setQuestion(e.target.value)
        }
      />

      <button
        style={{ marginLeft: "10px" }}
        onClick={askAI}
      >
        Ask
      </button>

      {ragResult && (

        <div
          style={{
            marginTop: "20px",
            padding: "15px",
            border: "1px solid #ccc",
            borderRadius: "5px"
          }}
        >

          <h3>Question</h3>

          <p>
            {ragResult.question}
          </p>

          <h3>Source File</h3>

          <p>
            {ragResult.source_file}
          </p>

          <h3>Retrieved Document</h3>

          <p>
            {ragResult.retrieved_document}
          </p>

          <h3>Decision</h3>

          <p>
            {ragResult.decision}
          </p>

          <h3>MCP Tools</h3>

          <ul>

            {ragResult.tools?.map(
              (tool, index) => (

                <li key={index}>
                  {tool}
                </li>

              )
            )}

          </ul>

        </div>

      )}

      <hr />

      <p>

        Monitoring:
        Prometheus +
        Grafana

        <br />

        Logs:
        Jenkins

        <br />

        Deploy:
        Docker +
        Kubernetes +
        Helm +
        ArgoCD

      </p>

    </div>

  );

}
