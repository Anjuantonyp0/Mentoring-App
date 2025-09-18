import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';

const JUDGE0_API = 'http://localhost:2358/submissions?base64_encoded=false&wait=true';

const CodingPage = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const timerRef = useRef();

  const [questions, setQuestions] = useState([]);
  const [codes, setCodes] = useState({});
  const [results, setResults] = useState({});
  const [compiling, setCompiling] = useState({});
  const [submittedQuestions, setSubmittedQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [exitLoading, setExitLoading] = useState(false);

  // Exam security states
  const [started, setStarted] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [violations, setViolations] = useState([]);
  const [escModal, setEscModal] = useState(false);
  const [locked, setLocked] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [errorMsg, setErrorMsg] = useState([]);
  const [readyChecked, setReadyChecked] = useState(false); // ✅ New checkbox state
  const [showWarning, setShowWarning] = useState(false);
  const violationLimit = 3;
  const [showFinalModal, setShowFinalModal] = useState(false);
  const [totalQuestions, setTotalQuestions] = useState(0);

  // Get student id from JWT or local storage
  const studentId = (() => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return null;
      const [, payload] = token.split(".");
      const decoded = JSON.parse(window.atob(payload));
      return decoded.id || decoded.student_id;
    } catch {
      return null;
    }
  })();

  // Fullscreen helpers
  const goFullScreen = (elem) => {
    if (elem.requestFullscreen) elem.requestFullscreen();
    else if (elem.webkitRequestFullscreen) elem.webkitRequestFullscreen();
    else if (elem.mozRequestFullScreen) elem.mozRequestFullScreen();
    else if (elem.msRequestFullscreen) elem.msRequestFullscreen();
    setFullscreen(true);
  };

  const exitFullScreen = () => {
    if (document.exitFullscreen) document.exitFullscreen();
    else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
    else if (document.mozCancelFullScreen) document.mozCancelFullScreen();
    else if (document.msExitFullscreen) document.msExitFullscreen();
    setFullscreen(false);
  };

  // Violation logger
  const handleViolation = (reason) => {
    const timestamp = new Date().toLocaleTimeString();

  setViolations(prev => {
    const newViolations = [...prev, { reason, time: timestamp }];

    /* Code to send the violation to backend
    axios.post("http://localhost:4000/api/logs/violation", {
      studentID: studentId,
      questionID: questions[currentIdx]?.id,
      action: "Exam Violation",
      details: reason,
      ip: window.location.hostname,
      browser: navigator.userAgent,
    });
    */

    // Show warning popup one violation before the limit
    if (newViolations.length === violationLimit - 1) {
      setShowWarning(true);
    }

    // On last violation, submit exam and navigate away
    if (newViolations.length >= violationLimit) {
      setShowFinalModal(true);
    }

    return newViolations;
  });
  };

  const forceExitExam = () => {
    navigate("/student/dashboard");
  };

  // Security handlers
  useEffect(() => {
    if (!started) return;

    const handleContextMenu = (e) => {
      e.preventDefault();
      setErrorMsg(prev => [...prev, "Right click (context menu) is not allowed."]);
      handleViolation("Right click (context menu) is not allowed.");
    };

    const handleBlur = () => {
      handleViolation("Window/tab lost focus or minimized");
      forceExitExam();
    };

    const handleFullscreen = () => {
      if (!document.fullscreenElement && !escModal) {
        setLocked(true);
        setEscModal(true);
        setErrorMsg(prev => [...prev, "Attempted to exit fullscreen mode"]);
        handleViolation("Attempted to exit fullscreen mode");
      }
    };

    const forbiddenKeys = [
      "Alt", "Control", "Tab", "Fn",
      ...Array.from({ length: 12 }, (_, i) => "F" + (i + 1))
    ];

    const handleKeydown = (e) => {
      if (locked) {
        e.preventDefault();
        return false;
      }

      if (e.key === "Escape" || e.key === "Esc" || e.key === "Meta") {
        e.preventDefault();
        setLocked(true);
        setEscModal(true);
        return false;
      }

      if ((e.ctrlKey || e.metaKey) &&
        (e.key.toLowerCase() === "c" || e.key.toLowerCase() === "v" || e.key.toLowerCase() === "x")) {
        setErrorMsg(prev => [...prev, `Copy/Paste/Cut not allowed: ${e.ctrlKey ? "Ctrl+" : "Cmd+"}${e.key.toUpperCase()}`]);
        handleViolation(`Copy/Paste/Cut not allowed: ${e.ctrlKey ? "Ctrl+" : "Cmd+"}${e.key.toUpperCase()}`);
        e.preventDefault();
        return false;
      }

      if (forbiddenKeys.includes(e.key) || e.altKey || e.ctrlKey || e.metaKey || e.key === "Fn") {
        setErrorMsg(prev => [...prev, `Forbidden key pressed: ${e.key}${e.altKey ? " [Alt]" : ""}${e.ctrlKey ? " [Ctrl]" : ""}${e.metaKey ? " [Meta]" : ""}`]);
        handleViolation(`Forbidden key pressed: ${e.key}${e.altKey ? " [Alt]" : ""}${e.ctrlKey ? " [Ctrl]" : ""}${e.metaKey ? " [Meta]" : ""}`);
        e.preventDefault();
        return false;
      }
    };

    window.addEventListener("contextmenu", handleContextMenu);
    window.addEventListener("blur", handleBlur);
    document.addEventListener("fullscreenchange", handleFullscreen);
    window.addEventListener("keydown", handleKeydown, true);

    return () => {
      window.removeEventListener("contextmenu", handleContextMenu);
      window.removeEventListener("blur", handleBlur);
      document.removeEventListener("fullscreenchange", handleFullscreen);
      window.removeEventListener("keydown", handleKeydown, true);
    };
  }, [started, currentIdx, questions, escModal, locked]);

  useEffect(() => {
    document.body.style.pointerEvents = locked ? "none" : "";
    document.body.style.userSelect = locked ? "none" : "";
    return () => {
      document.body.style.pointerEvents = "";
      document.body.style.userSelect = "";
    };
  }, [locked]);

  useEffect(() => {
    if (!started || questions.length === 0 || currentIdx >= questions.length) return;
    clearInterval(timerRef.current);
    const q = questions[currentIdx];
    setTimeLeft((q.duration || 10) * 60);
    timerRef.current = setInterval(() => setTimeLeft(t => t - 1), 1000);
    return () => clearInterval(timerRef.current);
  }, [currentIdx, questions, started]);

  useEffect(() => {
    if (timeLeft === 0 && started && questions.length > 0 && currentIdx < questions.length) {
      handleAutoSubmit();
    }
  }, [timeLeft]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setPageError('');
      try {
        const token = localStorage.getItem('token');
        const qResp = await axios.get(
          `http://localhost:5000/api/questions/course/${courseId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setTotalQuestions(qResp.data.length);
        const submissionResp = await axios.get(
          `http://localhost:5000/api/submissions/student-questions/${courseId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setSubmittedQuestions(submissionResp.data || []);
        const unsolvedQuestions = (qResp.data || []).filter(q => !submissionResp.data?.includes(q.id));
        setQuestions(unsolvedQuestions);
        setCodes(Object.fromEntries(unsolvedQuestions.map(q => [q.id, ''])));
        setResults({});
      } catch (err) {
        setPageError(`Could not load questions. (${err.response?.data?.message || err.message})`);
      }
      setLoading(false);
    };
    fetchData();
  }, [courseId]);

  const sendToJudge0 = async ({ source, stdin = '', language_id = 71 }) => {
    const resp = await axios.post(JUDGE0_API, { source_code: source, language_id, stdin });
    return resp.data;
  };

  const handleCompile = async (qid) => {
    setCompiling(c => ({ ...c, [qid]: true }));
    setResults(r => ({ ...r, [qid]: '' }));
    try {
      const code = codes[qid];
      if (!code) throw new Error("Code is empty");
      const res = await sendToJudge0({ source: code, language_id: 71 });
      let statusMessage = res.status ? res.status.description : 'Unknown Status';

      if (res.compile_output) {
        setResults(prev => ({ ...prev, [qid]: `Compile Output:\n${res.compile_output}\n\nStatus: ${statusMessage}` }));
      } else if (res.stderr) {
        setResults(prev => ({ ...prev, [qid]: `Compilation Error:\n${res.stderr}\n\nStatus: ${statusMessage}` }));
      } else {
        setResults(prev => ({ ...prev, [qid]: res.stderr ? `Compilation Error:\n${res.stderr}` :
          (res.compile_output ? `Compiler Output:\n${res.compile_output}` : 'Compiled successfully.') }));
      }
    } catch (err) {
      setResults(prev => ({ ...prev, [qid]: `Compile error: ${err.response?.data?.message || err.message}` }));
    }
    setCompiling(c => ({ ...c, [qid]: false }));
  };

  const handleRun = async (qid, sample_input) => {
    setCompiling(c => ({ ...c, [qid]: true }));
    setResults(r => ({ ...r, [qid]: '' }));
    try {
      const code = codes[qid];
      if (!code) throw new Error("Code is empty");
      const res = await sendToJudge0({ source: code, stdin: sample_input || '', language_id: 71 });
      let statusMessage = res.status ? res.status.description : 'Unknown Status';

      if (res.compile_output) {
        setResults(prev => ({ ...prev, [qid]: `Compiler Output:\n${res.compile_output}\n\nStatus: ${statusMessage}` }));
      } else if (res.stderr) {
        setResults(prev => ({ ...prev, [qid]: `Runtime Error:\n${res.stderr}\n\nStatus: ${statusMessage}` }));
      } else {
        setResults(prev => ({ ...prev, [qid]: `${res.stdout || "No output."}\n\nStatus: ${statusMessage}` }));
      }
    } catch (err) {
      setResults(prev => ({ ...prev, [qid]: `Run error: ${err.response?.data?.message || err.message}` }));
    }
    setCompiling(c => ({ ...c, [qid]: false }));
  };

  const handleSubmit = async (qid, sample_input, sample_output) => {
    setCompiling(c => ({ ...c, [qid]: true }));
    setResults(r => ({ ...r, [qid]: '' }));
    try {
      const code = codes[qid];
      if (!code) throw new Error("Code is empty");
      const res = await sendToJudge0({ source: code, stdin: sample_input, language_id: 71 });
      let statusMessage = res.status ? res.status.description : 'Unknown Status';

      if (res.status.id !== 3) {
        setResults(prev => ({ ...prev, [qid]: `Error during submission:\nStatus: ${statusMessage}` }));
        setCompiling(c => ({ ...c, [qid]: false }));
        return;
      }

      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/submissions/submit', {
        code,
        language_id: 71,
        question_id: qid,
        course_id: courseId,
        student_id: studentId,
        jwt_token: token,
        sample_input,
        sample_output
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setQuestions(prev => prev.filter(q => q.id !== qid));
      setCodes(prev => {
        const next = { ...prev };
        delete next[qid];
        return next;
      });
      setResults(prev => ({ ...prev, [qid]: `Submission complete! Status: ${statusMessage}` }));
    } catch (err) {
      setResults(prev => ({ ...prev, [qid]: `Submission error: ${err.response?.data?.message || err.message}` }));
    }
    setCompiling(c => ({ ...c, [qid]: false }));
  };

  const handleAutoSubmit = async (qid, sample_input, sample_output) => {
    await handleSubmit(qid, sample_input, sample_output);
    if (currentIdx + 1 < questions.length) setCurrentIdx(currentIdx + 1);
    else handleFinalSubmit();
  };

  // const handleFinalSubmit = () => {
  //   if (window.confirm("Are you sure you want to submit and finish the exam ? After you submit the code will be automatically saved and submitted.")) {
  //     exitFullScreen();
  //     navigate('/student/dashboard');
  //   }
  // };

  const handleFinalSubmit = async () => {
  const currentQ = questions[currentIdx];
  if (currentQ) {
    await handleSubmit(currentQ.id, currentQ.sample_input, currentQ.sample_output);
  }
  exitFullScreen();
  navigate('/student/dashboard');
};


  const handleExit = () => {
    setExitLoading(true);
    setEscModal(true);
    exitFullScreen();
    setTimeout(() => navigate('/student/dashboard'), 300);
  };

  const handleEscContinue = () => {
    setEscModal(false);
    setLocked(false);
    setExitLoading(false);
    setTimeout(() => goFullScreen(document.documentElement), 100);
  };

  const handleEscFinalSubmit = () => {
    setEscModal(false);
    setLocked(true);
    handleFinalSubmit();
  };

  // --- RENDER ---
  if (!started) {
    return (
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        backgroundColor: '#f4fafd'
      }}>
        <div style={{
          width: '100%', maxWidth: '700px', margin: '0 auto', backgroundColor: '#fff',
          padding: '3rem', borderRadius: '20px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
          textAlign: 'center'
        }}>
          <h3 style={{ color: '#1976d2', marginBottom: '1.5rem' }}>Secure Code Test Instructions</h3>
          <ul style={{
            marginBottom: '2rem', paddingLeft: '1.5rem', textAlign: 'left',
            color: 'black', display: 'inline-block'
          }}>
            <li style={{ marginBottom: '0.5rem' }}>Exam will run in secure fullscreen mode.</li>
            <li style={{ marginBottom: '0.5rem' }}>Do not switch tabs, minimize, or exit fullscreen during exam.</li>
            <li style={{ marginBottom: '0.5rem' }}>Do not use keys like Alt, Ctrl, Fn, Tab, Esc, or Function keys (F1–F12).</li>
            <li style={{ marginBottom: '0.5rem' }}>Each question has its own countdown timer.</li>
            <li style={{ marginBottom: '0.5rem' }}>Your code is auto-saved and auto-submitted when timer expires.</li>
          </ul>
          <div style={{
            backgroundColor: '#e3f2fd', padding: '1rem', borderRadius: '6px',
            marginBottom: '1rem', color: 'black', textAlign: 'center',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
          }}>
            <input
              type="checkbox"
              id="readyCheckbox"
              checked={readyChecked}
              onChange={e => setReadyChecked(e.target.checked)}
            />
            <label htmlFor="readyCheckbox" style={{ userSelect: 'none', fontWeight: 'bold' }}>
              Ready to start Exam?
            </label>
          </div>
          <button
            style={{
              padding: '12px 24px',
              backgroundColor: readyChecked ? '#1976d2' : '#a0a0a0',
              color: '#fff', border: 'none', borderRadius: '6px',
              fontWeight: '600', fontSize: '1rem',
              cursor: readyChecked ? 'pointer' : 'not-allowed',
              width: '100%', maxWidth: '300px', margin: '0 auto'
            }}
            onClick={() => {
              if (!readyChecked) return;
              goFullScreen(document.documentElement);
              setStarted(true);
            }}
            disabled={!readyChecked}
          >
            Start Exam
          </button>
        </div>
      </div>
    );
  }




  



  

  if (loading) return <div>Loading questions...</div>;
  if (pageError) return <div style={{ color: 'red' }}>{pageError}</div>;
  if (!studentId) return <div style={{ color: 'red' }}>You must log in to attempt this exam.</div>;

  if (questions.length === 0)
    return (
      <div style={{ padding: '1rem', textAlign: 'center', fontWeight: 'bold' }}>
        ✅ You have submitted all questions for this course.
        <br />
        <button
          onClick={() => navigate('/student/dashboard')}
          style={{
            marginTop: 16,
            padding: '10px 24px',
            fontWeight: 600,
            fontSize: 16,
            borderRadius: 6,
            border: 'none',
            backgroundColor: '#1976d2',
            color: '#fff',
            cursor: 'pointer',
            boxShadow: '0 3px 8px rgba(25, 118, 210, 0.4)',
            transition: 'background-color 0.3s ease',
          }}
          onMouseEnter={e => e.currentTarget.style.backgroundColor = '#155a9c'}
          onMouseLeave={e => e.currentTarget.style.backgroundColor = '#1976d2'}
        >
          Go to Dashboard
        </button>
      </div>
    );

  const currentQuestion = questions[currentIdx];

  return (
    <div style={{
      minHeight: '100vh',
      width: '100vw',
      backgroundColor: '#f4fafd',
      color: '#111',
      paddingBottom: 32,
      paddingTop: 20,
      boxSizing: 'border-box',
    }}>
      <header style={{
        position: 'sticky',
        top: 0,
        zIndex: 10,
        backgroundColor: '#fff',
        padding: '10px 0',
        borderBottom: '1px solid #bbb',
        textAlign: 'center',
      }}>
        <h2 style={{ margin: 0, fontSize: 28, color: '#1565c0', fontWeight: 700, letterSpacing: 1 }}>
          🧠 Online Coding Exam
        </h2>
        <div style={{ marginTop: 8 }}>
          <span style={{
            padding: '6px 12px',
            backgroundColor: '#ffc107',
            color: '#000',
            borderRadius: 20,
            fontWeight: 600,
            fontSize: 14,
          }}>
            Time left: {Math.max(0, Math.floor(timeLeft / 1000))} min {Math.max(0, timeLeft % 10)} sec
          </span>
        </div>
      
        <button
          onClick={handleExit}
          disabled={exitLoading}
          style={{
            marginTop: 8,
            padding: '8px 20px',
            backgroundColor: '#bbb',
            color: '#fff',
            border: 'none',
            borderRadius: 5,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          {exitLoading ? 'Exiting...' : 'Exit Exam'}
        </button>
      </header>


      {/* 🔹 NEW Question Navigation Panel */}
      <div style={{ textAlign: 'center', marginTop: 10 }}>
        {questions.map((_, i) => (
          <button
            key={i}
            style={{
              margin: '0 5px',
              padding: '5px 12px',
              borderRadius: '50%',
              backgroundColor: i === currentIdx ? '#1976d2' : '#ccc',
              color: 'white',
              border: 'none',
              cursor: 'pointer'
            }}
            onClick={() => setCurrentIdx(i)}
          >
            {i + 1}
          </button>
        ))}
      </div>

      <main style={{ maxWidth: 960, margin: '20px auto 40px', padding: 16 }}>
        <section
          style={{
            border: '1.5px solid #1976d2',
            borderRadius: 10,
            backgroundColor: '#fff',
            marginBottom: 40,
            padding: 24,
            boxShadow: '0 3px 10px rgba(25, 118, 210, 0.2)',
          }}
        >
          <h3 style={{ color: '#1976d2', fontWeight: '600', marginBottom: 12 }}>
            {currentIdx + 1}. {currentQuestion.title}
          </h3>
          <div
            style={{ marginBottom: 24, color: '#333', fontSize: 16 }}
            dangerouslySetInnerHTML={{ __html: currentQuestion.description }}
          />
          {currentQuestion.sample_input && (
            <div style={{ marginBottom: 12 }}>
              <strong>Sample Input:</strong>
              <pre style={{
                backgroundColor: '#e3f2fd',
                padding: 10,
                borderRadius: 6,
                fontFamily: 'monospace',
                color: '#102245',
              }}>{currentQuestion.sample_input}</pre>
            </div>
          )}
          {currentQuestion.sample_output && (
            <div style={{ marginBottom: 12 }}>
              <strong>Sample Output:</strong>
              <pre style={{
                backgroundColor: '#e3f2fd',
                padding: 10,
                borderRadius: 6,
                fontFamily: 'monospace',
                color: '#102245',
              }}>{currentQuestion.sample_output}</pre>
            </div>
          )}

          <textarea
            style={{
              fontFamily: 'monospace',
              fontSize: 15,
              width: '98%',
              minHeight: 270,
              border: '1px solid #1976d277',
              borderRadius: 6,
              padding: 14,
              marginBottom: 16,
              resize: 'vertical',
            }}
            placeholder="// Write your code here"
            value={codes[currentQuestion.id] || ''}
            onChange={e => setCodes(prev => ({ ...prev, [currentQuestion.id]: e.target.value }))}
            disabled={!!compiling[currentQuestion.id] || locked}
          />

          <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
            <button
              type="button"
              onClick={() => handleCompile(currentQuestion.id)}
              disabled={compiling[currentQuestion.id] || locked}
              style={{
                cursor: compiling[currentQuestion.id] ? 'not-allowed' : 'pointer',
                border: '2px solid #1976d2',
                backgroundColor: '#fff',
                color: '#1976d2',
                borderRadius: 6,
                padding: '8px 22px',
                fontWeight: 600,
              }}
            >
              Compile
            </button>
            <button
              type="button"
              onClick={() => handleRun(currentQuestion.id, currentQuestion.sample_input)}
              disabled={compiling[currentQuestion.id] || locked}
              style={{
                cursor: compiling[currentQuestion.id] ? 'not-allowed' : 'pointer',
                border: '2px solid #1976d2',
                backgroundColor: '#def0fe',
                color: '#1976d2',
                borderRadius: 6,
                padding: '8px 22px',
                fontWeight: 600,
              }}
            >
              Run
            </button>
            <button
              type="button"
              onClick={() => handleSubmit(currentQuestion.id, currentQuestion.sample_input, currentQuestion.sample_output)}
              disabled={compiling[currentQuestion.id] || locked}
              style={{
                cursor: compiling[currentQuestion.id] ? 'not-allowed' : 'pointer',
                backgroundColor: '#1976d2',
                color: '#fff',
                border: 'none',
                borderRadius: 6,
                padding: '8px 22px',
                fontWeight: 600,
              }}
            >
              Submit
            </button>
          </div>

          {results[currentQuestion.id] && (
            <pre style={{
              padding: 14,
              background: '#f3f4f7',
              border: '1px solid #bbb',
              borderRadius: 6,
              fontFamily: 'monospace',
              whiteSpace: 'pre-wrap',
              color: /error|stderr|fail/i.test(results[currentQuestion.id]) ? '#b71c1c' : '#1976d2',
            }}>
              {results[currentQuestion.id]}
            </pre>
          )}
        </section>

        {/* Display violation list */}
        {violations.length > 0 && (
          <div style={{
            padding: 14,
            background: '#f8d7da',
            border: '1px solid #f5c6cb',
            borderRadius: 6,
            marginBottom: 20,
          }}>
            <strong style={{ color: '#721c24' }}>Security Warnings:</strong>
            <ul style={{ marginTop: 10, paddingLeft: 20 }}>
              {violations.map((v, i) => (
                <li key={i} style={{ color: '#721c24', marginBottom: 5 }}>
                  <b>{v.time}:</b> {v.reason}
                </li>
              ))}
            </ul>
            <div style={{ color: '#721c24', fontSize: 14 }}>
              (You may continue your test. Please avoid further violations.)
            </div>
          </div>
        )}
      </main>



{/* 🔹 NEW Prev/Next Buttons */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        padding: '0 20px 20px'
      }}>
        <button
          disabled={currentIdx === 0}
          onClick={() => setCurrentIdx(i => i - 1)}
        >
          Previous
        </button>
        <button
          disabled={currentIdx === questions.length - 1}
          onClick={() => setCurrentIdx(i => i + 1)}
        >
          Next
        </button>
      </div>

      


      {showWarning && (
  <div style={{
    position: "fixed",
    top: 0, left: 0,
    width: "100vw", height: "100vh",
    background: "rgba(0,0,0,0.7)",
    zIndex: 9999,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    pointerEvents: "auto",
    userSelect: "auto"
  }}>
    <div style={{
      background: "#fff",
      borderRadius: 10,
      padding: "30px 20px",
      maxWidth: 400,
      width: "90%",
      boxShadow: "0 0 20px #444",
      textAlign: "center"
    }}>
      <h3 style={{ color: "#b71c1c", marginBottom: 16 }}>Final Warning</h3>
      <p style={{ marginBottom: 24 }}>
        You have almost reached the maximum number of violations allowed. <br/>
        One more violation will result in the exam being automatically submitted and ended.
      </p>
      <button
        onClick={() => setShowWarning(false)}
        style={{
          backgroundColor: "#1976d2",
          color: "white",
          border: "none",
          borderRadius: 6,
          padding: "10px 20px",
          fontWeight: "600",
          cursor: "pointer"
        }}
      >
        Continue Exam
      </button>
    </div>
  </div>
)}







{showFinalModal && (
  <div style={{
    position: "fixed",
    top: 0, left: 0,
    width: "100vw", height: "100vh",
    background: "rgba(0,0,0,0.7)",
    zIndex: 9999,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    pointerEvents: "auto",
    userSelect: "auto"
  }}>
    <div style={{
      background: "#fff",
      borderRadius: 10,
      padding: "30px 20px",
      maxWidth: 400,
      width: "90%",
      boxShadow: "0 0 20px #444",
      textAlign: "center"
    }}>
      <h3 style={{ color: "#b71c1c", marginBottom: 16 }}>Exam Ended</h3>
      <p style={{ marginBottom: 24 }}>
        You have exceeded the maximum number of violations.<br/>
        Your exam will be submitted now.
      </p>
      <button
        onClick={handleFinalSubmit}
        style={{
          backgroundColor: "#1976d2",
          color: "white",
          border: "none",
          borderRadius: 6,
          padding: "10px 20px",
          fontWeight: "600",
          cursor: "pointer"
        }}
      >
        Submit & Exit
      </button>
    </div>
  </div>
)}






      {/* ESC Modal */}
      {escModal && (
        <div style={{
          position: "fixed",
          top: 0, left: 0,
          width: "100vw", height: "100vh",
          background: "rgba(0,0,0,0.7)",
          zIndex: 9999,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "auto",
          userSelect: "auto"
        }}>
          <div style={{
            background: "#fff",
            borderRadius: 10,
            padding: "40px 30px",
            minWidth: 320,
            boxShadow: "0 0 30px #444"
          }}>
            <h4 style={{ marginBottom: '1rem', color: '#1976d2' }}>You pressed Esc key</h4>
            <p style={{ marginBottom: '1.5rem' }}>Do you want to submit your code, or continue editing?</p>
            <div style={{ display: "flex", gap: 16, justifyContent: "center" }}>
              <button 
                onClick={handleEscFinalSubmit}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#dc3545',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 5,
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Final Submission
              </button>
              <button 
                onClick={handleEscContinue}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#28a745',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 5,
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

};

export default CodingPage;
