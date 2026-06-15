import { useState } from "react";
import axios from "axios";
import "./App.css";
import ReactMarkdown from "react-markdown";

function App() {
  const [file, setFile] = useState(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [pdfUploaded, setPdfUploaded] = useState(false);
  const [loading, setLoading] = useState(false);

  const uploadPdf = async () => {
    if (!file) {
      alert("Please select a PDF");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);

      await axios.post(
        "http://localhost:8000/upload",
        formData,
        {
          headers: {
            "Content-Type":
              "multipart/form-data",
          },
        }
      );

      setPdfUploaded(true);
    } catch (error) {
      console.error(error);
      alert("Upload failed");
    } finally {
      setLoading(false);
    }
  };

  const askQuestion = async () => {
    if (!question.trim()) return;

    try {
      setLoading(true);

      const response =
        await axios.post(
          "http://localhost:8000/chat",
          {
            question,
          }
        );

      setAnswer(
        response.data.answer
      );
    } catch (error) {
      console.error(error);
      alert("Question failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <div className="card">

        <h1 className="title">
          📚 PDF AI Assistant
        </h1>

        <p className="subtitle">
          Upload a PDF and chat
          with it
        </p>

        <label className="upload-area">
          📄 add file from your device storage

          <br />

          <small>
            {
              file
                ? file.name
                : "Click to choose a PDF"
            }
          </small>

          <input
            className="file-input"
            type="file"
            accept=".pdf"
            onChange={(e) =>
              setFile(
                e.target.files[0]
              )
            }
          />
        </label>

        <button
          className="upload-btn"
          onClick={uploadPdf}
        >
          Upload PDF
        </button>

        {pdfUploaded && (
          <div
            className="status-box"
          >
            ✅ PDF uploaded
            successfully
          </div>
        )}

        <div className="question-section">

  <textarea
    className="question-box"
    value={question}
    onChange={(e) =>
      setQuestion(
        e.target.value
      )
    }
    placeholder="🤖 Ask anything about your PDF..."
    rows="5"
  />

  <button
    className="upload-btn"
    onClick={askQuestion}
  >
    Ask AI
  </button>

</div>

        {loading && (
          <div className="loading-box">
  <div className="spinner"></div>
  <p>Thinking...</p>
</div>
        )}

        {answer && (
          <div className="status-box">
            <h3 className="answer-title">
  🤖 AI Answer
</h3>

<div className="answer-text">
  <ReactMarkdown>
    {answer}
  </ReactMarkdown>
</div>
          </div>
        )}

      </div>
    </div>
  );
}

export default App;