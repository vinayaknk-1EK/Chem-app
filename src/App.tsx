import React, { useState, useEffect, useMemo } from "react";
import {
  BookOpen,
  GraduationCap,
  ShieldCheck,
  Plus,
  Play,
  CheckCircle2,
  RotateCcw,
  Download,
  Trash2,
  KeyRound,
  Eye,
  EyeOff,
  AlertTriangle,
  Sparkles,
  Clock,
  Award,
  LogOut,
  BarChart3,
  CheckSquare,
  FlaskConical,
  UserCheck
} from "lucide-react";

const CONFIG = {
  collegeName: "Government Arts and Science College, Karwar",
  departmentName: "Department of Chemistry",
  teacherCode: "CHEM2026",
  adminDefaultUser: "VinayakK",
  adminDefaultPass: "VinayakK",
  adminRecoveryEmail: "vinukamatchemistry@gmail.com"
};

const SEMESTERS = [
  "B.Sc. First Semester",
  "B.Sc. Second Semester",
  "B.Sc. Third Semester",
  "B.Sc. Fourth Semester",
  "B.Sc. Fifth Semester",
  "B.Sc. Sixth Semester"
];

const ACADEMIC_YEARS = ["2026-27", "2027-28", "2028-29", "2029-30", "2030-31"];

const ROUND_MARKS = { 1: 1.0, 2: 0.75, 3: 0.5, 4: 0.25 };

const INITIAL_QUIZZES = [
  {
    id: "quiz_redox_bank",
    title: "Redox & Volumetric Titration",
    topic: "Permanganometry, Dichrometry & Indicators",
    semester: "B.Sc. First Semester",
    questionsPerStudent: 3,
    active: true,
    createdBy: "Dr. V. Kamat",
    createdAt: Date.now() - 86400000,
    questions: [
      {
        id: "rb_1",
        question: "In strongly acidic medium (H₂SO₄), how many moles of Fe²⁺ are oxidized by 1 mole of MnO₄⁻?",
        options: ["5 moles", "3 moles", "6 moles", "2 moles"],
        correctIndex: 0,
        difficulty: "Easy"
      },
      {
        id: "rb_2",
        question: "Why is HCl avoided when acidifying KMnO₄ titrations?",
        options: [
          "MnO₄⁻ oxidizes Cl⁻ to Cl₂ gas",
          "HCl precipitates MnCl₂ immediately",
          "Cl⁻ reduces Fe³⁺ back to Fe²⁺",
          "HCl decomposes KMnO₄ into MnO₂"
        ],
        correctIndex: 0,
        difficulty: "Moderate"
      },
      {
        id: "rb_3",
        question: "Which internal redox indicator is commonly used when titrating Fe²⁺ against Cr₂O₇²⁻?",
        options: [
          "Diphenylamine sulfonate",
          "Phenolphthalein",
          "Methyl orange",
          "Eriochrome Black-T"
        ],
        correctIndex: 0,
        difficulty: "Moderate"
      },
      {
        id: "rb_4",
        question: "What is the equivalent weight of KMnO₄ (Molar mass = M) in acidic medium (MnO₄⁻ → Mn²⁺)?",
        options: ["M / 5", "M / 3", "M / 1", "M / 6"],
        correctIndex: 0,
        difficulty: "Easy"
      },
      {
        id: "rb_5",
        question: "During oxalic acid vs. KMnO₄ titration, why is the solution warmed to 60–70 °C initially?",
        options: [
          "To overcome slow initial reaction before Mn²⁺ autocatalysis begins",
          "To volatilize dissolved O₂ completely",
          "To convert H₂C₂O₄ into CO",
          "To prevent precipitation of K₂SO₄"
        ],
        correctIndex: 0,
        difficulty: "Difficult"
      },
      {
        id: "rb_6",
        question: "What is the oxidation state change of Cr in Cr₂O₇²⁻ when reduced in acidic titration?",
        options: ["+6 to +3", "+6 to +2", "+7 to +2", "+4 to +2"],
        correctIndex: 0,
        difficulty: "Easy"
      }
    ]
  },
  {
    id: "quiz_coord_bank",
    title: "Coordination Chemistry & CFT",
    topic: "Crystal Field Splitting & Isomerism",
    semester: "B.Sc. Fifth Semester",
    questionsPerStudent: 2,
    active: true,
    createdBy: "Prof. S. Naik",
    createdAt: Date.now() - 43200000,
    questions: [
      {
        id: "cb_1",
        question: "What is the geometry and hybridization of [Ni(CN)₄]²⁻?",
        options: [
          "Square planar, dsp²",
          "Tetrahedral, sp³",
          "Octahedral, d²sp³",
          "Linear, sp"
        ],
        correctIndex: 0,
        difficulty: "Easy"
      },
      {
        id: "cb_2",
        question: "What is the CFSE for a high-spin d⁵ octahedral complex?",
        options: ["0.0 Δₒ", "-0.4 Δₒ", "-2.0 Δₒ", "-1.2 Δₒ"],
        correctIndex: 0,
        difficulty: "Moderate"
      },
      {
        id: "cb_3",
        question: "Which coordination complex exhibits optical isomerism?",
        options: [
          "cis-[Co(en)₂Cl₂]⁺",
          "trans-[Co(en)₂Cl₂]⁺",
          "[Pt(NH₃)₂Cl₂]",
          "[Co(NH₃)₆]³⁺"
        ],
        correctIndex: 0,
        difficulty: "Difficult"
      },
      {
        id: "cb_4",
        question: "Which ligand produces the strongest crystal field splitting (Δₒ) in the spectrochemical series?",
        options: ["CN⁻", "H₂O", "Cl⁻", "F⁻"],
        correctIndex: 0,
        difficulty: "Easy"
      }
    ]
  }
];

const INITIAL_USERS = [
  {
    id: "student_U18KC26S001",
    role: "student",
    name: "Ananya Hegde",
    regNo: "U18KC26S001",
    semester: "B.Sc. First Semester",
    academicYear: "2026-27",
    email: "ananya.hegde@example.com",
    username: "ananya",
    password: "123"
  },
  {
    id: "student_U18KC26S014",
    role: "student",
    name: "Rohan Desai",
    regNo: "U18KC26S014",
    semester: "B.Sc. Fifth Semester",
    academicYear: "2026-27",
    email: "rohan.desai@example.com",
    username: "rohan",
    password: "123"
  },
  {
    id: "teacher_drkamat",
    role: "teacher",
    name: "Dr. V. Kamat",
    username: "drkamat",
    password: "123",
    email: "vkamat@gasc.edu.in"
  }
];

const INITIAL_ATTEMPTS = [
  {
    id: "student_U18KC26S014_quiz_redox_bank",
    studentId: "student_U18KC26S014",
    studentName: "Rohan Desai",
    regNo: "U18KC26S014",
    semester: "B.Sc. Fifth Semester",
    quizId: "quiz_redox_bank",
    quizTitle: "Redox & Volumetric Titration",
    assignedQuestionIds: ["rb_1", "rb_2", "rb_5"],
    currentRound: 2,
    completed: true,
    score: 2.75,
    roundsUsed: 2,
    totalTimeSec: 94,
    lockedCorrectIds: ["rb_1", "rb_2", "rb_5"],
    pendingQuestionIds: [],
    round1MissedIds: ["rb_5"],
    tabSwitches: 0
  }
];

const CHEMISTRY_BANK_TEMPLATES = [
  {
    question: "What is the conjugate base of CH₃COOH in aqueous solution?",
    options: ["CH₃COO⁻", "CH₃COOH₂⁺", "H₃O⁺", "OH⁻"],
    correctIndex: 0,
    difficulty: "Easy"
  },
  {
    question: "Which buffer system regulates human blood pH near 7.4?",
    options: ["H₂CO₃ / HCO₃⁻", "NH₄OH / NH₄Cl", "CH₃COOH / CH₃COONa", "H₃PO₄ / H₂PO₄⁻"],
    correctIndex: 0,
    difficulty: "Easy"
  },
  {
    question: "At 298 K, changing [Zn²⁺] tenfold in the Daniell cell shifts E_cell by:",
    options: ["0.0296 V", "0.0591 V", "0.1182 V", "0.0148 V"],
    correctIndex: 0,
    difficulty: "Moderate"
  },
  {
    question: "Which reagent acts as the Lewis acid catalyst in Friedel–Crafts alkylation?",
    options: ["AlCl₃", "C₆H₆", "Cl⁻", "H₂O"],
    correctIndex: 0,
    difficulty: "Moderate"
  },
  {
    question: "For a first-order reaction, half-life (t₁/₂) is related to rate constant k by:",
    options: [
      "t₁/₂ = 0.693 / k (independent of [A]₀)",
      "t₁/₂ = [A]₀ / 2k",
      "t₁/₂ = 1 / (k[A]₀)",
      "t₁/₂ = 0.693 × k × [A]₀"
    ],
    correctIndex: 0,
    difficulty: "Difficult"
  },
  {
    question: "What is the bond order of the superoxide ion (O₂⁻) from MO theory?",
    options: ["1.5", "2.0", "1.0", "2.5"],
    correctIndex: 0,
    difficulty: "Difficult"
  }
];

function shuffleArray(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatDuration(totalSeconds) {
  const secs = Math.max(0, Math.floor(totalSeconds || 0));
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}m ${String(s).padStart(2, "0")}s`;
}

export default function App() {
  const [rolePortal, setRolePortal] = useState("student");
  const [user, setUser] = useState(null);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Auth / Registration states
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);

  // Student registration fields
  const [fullName, setFullName] = useState("");
  const [regNo, setRegNo] = useState("");
  const [semester, setSemester] = useState(SEMESTERS[0]);
  const [academicYear, setAcademicYear] = useState(ACADEMIC_YEARS[0]);
  const [email, setEmail] = useState("");

  // Teacher code
  const [teacherCodeInput, setTeacherCodeInput] = useState("");

  // Admin password & OTP recovery
  const [adminPassword, setAdminPassword] = useState(CONFIG.adminDefaultPass);
  const [otpSent, setOtpSent] = useState("");
  const [otpInput, setOtpInput] = useState("");
  const [showOtpBox, setShowOtpBox] = useState(false);

  // App state
  const [quizzes, setQuizzes] = useState(INITIAL_QUIZZES);
  const [attempts, setAttempts] = useState(INITIAL_ATTEMPTS);
  const [allUsers, setAllUsers] = useState(INITIAL_USERS);

  // Teacher MCQ generator & verification bank state
  const [quizTitle, setQuizTitle] = useState("");
  const [quizTopic, setQuizTopic] = useState("");
  const [quizSemester, setQuizSemester] = useState(SEMESTERS[0]);
  const [easyCount, setEasyCount] = useState(2);
  const [modCount, setModCount] = useState(2);
  const [diffCount, setDiffCount] = useState(2);
  const [questionsPerStudent, setQuestionsPerStudent] = useState(3);
  const [verifiedBank, setVerifiedBank] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [analyticsQuizId, setAnalyticsQuizId] = useState(INITIAL_QUIZZES[0].id);

  // Active Quiz Session state
  const [activeSession, setActiveSession] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [tabSwitches, setTabSwitches] = useState(0);

  useEffect(() => {
    if (!activeSession) return;
    const handleVisibility = () => {
      if (document.hidden) {
        setTabSwitches(prev => prev + 1);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, [activeSession]);

  useEffect(() => {
    if (!activeSession) return;
    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          submitCurrentRound(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [activeSession]);

  function clearMessages() {
    setErrorMsg("");
    setStatusMsg("");
  }

  function handleQuickDemoLogin(demoRole) {
    clearMessages();
    if (demoRole === "student") {
      const demoStudent = allUsers.find(u => u.role === "student") || INITIAL_USERS[0];
      setUser(demoStudent);
      setStatusMsg(`Signed in as demo student ${demoStudent.name} (${demoStudent.regNo}).`);
    } else if (demoRole === "teacher") {
      const demoTeacher = allUsers.find(u => u.role === "teacher") || INITIAL_USERS[2];
      setUser(demoTeacher);
      setStatusMsg(`Signed in as ${demoTeacher.name} (Department of Chemistry Faculty).`);
    } else {
      setUser({ role: "admin", username: CONFIG.adminDefaultUser, name: "HOD / Admin" });
      setStatusMsg("Signed in to Admin / HOD Portal.");
    }
  }

  function handleLogin(e) {
    e.preventDefault();
    clearMessages();

    if (rolePortal === "admin") {
      if (username.trim() === CONFIG.adminDefaultUser && password === adminPassword) {
        setUser({ role: "admin", username: CONFIG.adminDefaultUser, name: "HOD / Admin" });
        setStatusMsg("Signed in to Admin / HOD Portal.");
        return;
      }
      setErrorMsg(`Invalid Admin/HOD credentials. Default is ${CONFIG.adminDefaultUser} / ${CONFIG.adminDefaultPass}.`);
      return;
    }

    const found = allUsers.find(
      u => u.role === rolePortal && u.username.toLowerCase() === username.trim().toLowerCase()
    );
    if (!found) {
      setErrorMsg("Account not found for this portal. Use One-Time Registration or the Quick Demo button below.");
      return;
    }
    if (found.password !== password) {
      setErrorMsg("Incorrect password.");
      return;
    }
    setUser(found);
    setStatusMsg(`Welcome back, ${found.name}!`);
  }

  function handleRegister(e) {
    e.preventDefault();
    clearMessages();

    if (rolePortal === "teacher") {
      if (teacherCodeInput.trim().toUpperCase() !== CONFIG.teacherCode) {
        setErrorMsg(`Invalid department code. Enter ${CONFIG.teacherCode}.`);
        return;
      }
      if (!fullName.trim() || !username.trim() || !password) {
        setErrorMsg("Please complete all teacher registration fields.");
        return;
      }
      const newTeacher = {
        id: `teacher_${Date.now()}`,
        role: "teacher",
        name: fullName.trim(),
        username: username.trim(),
        password,
        email: email.trim() || `${username.trim()}@gasc.edu.in`
      };
      setAllUsers(prev => [...prev, newTeacher]);
      setUser(newTeacher);
      setStatusMsg("Teacher account created and signed in.");
      return;
    }

    if (!fullName.trim() || !regNo.trim() || !email.trim() || !username.trim() || !password) {
      setErrorMsg("Please fill all required student registration fields.");
      return;
    }

    const exists = allUsers.some(u => u.username.toLowerCase() === username.trim().toLowerCase());
    if (exists) {
      setErrorMsg("That username is already registered.");
      return;
    }

    const newStudent = {
      id: `student_${regNo.trim().toUpperCase()}`,
      role: "student",
      name: fullName.trim(),
      regNo: regNo.trim().toUpperCase(),
      semester,
      academicYear,
      email: email.trim(),
      username: username.trim(),
      password
    };
    setAllUsers(prev => [...prev, newStudent]);
    setUser(newStudent);
    setStatusMsg("One-time student registration complete.");
  }

  function handleSendAdminOtp() {
    clearMessages();
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setOtpSent(code);
    setShowOtpBox(true);
    setStatusMsg(`Recovery OTP generated for ${CONFIG.adminRecoveryEmail}: ${code}`);
  }

  function handleVerifyAdminOtp() {
    clearMessages();
    if (!otpSent || otpInput.trim() !== otpSent) {
      setErrorMsg("Invalid OTP code.");
      return;
    }
    setAdminPassword(CONFIG.adminDefaultPass);
    setPassword(CONFIG.adminDefaultPass);
    setShowOtpBox(false);
    setOtpSent("");
    setOtpInput("");
    setStatusMsg(`Admin password reset to default (${CONFIG.adminDefaultPass}).`);
  }

  function handleGenerateMcqs(e) {
    e.preventDefault();
    clearMessages();
    const eCnt = Math.max(0, Number(easyCount) || 0);
    const mCnt = Math.max(0, Number(modCount) || 0);
    const dCnt = Math.max(0, Number(diffCount) || 0);
    const total = eCnt + mCnt + dCnt;

    if (!quizTopic.trim() || total < 1) {
      setErrorMsg("Enter a chemistry topic and at least 1 question.");
      return;
    }

    setGenerating(true);
    setTimeout(() => {
      const topicLabel = quizTopic.trim();
      const now = Date.now();
      const stamped = [
        ...Array.from({ length: eCnt }, (_, i) => {
          const base = CHEMISTRY_BANK_TEMPLATES[i % 2];
          return {
            id: `q_${now}_e_${i + 1}`,
            question: `[${topicLabel}] ${base.question}`,
            options: [...base.options],
            correctIndex: base.correctIndex,
            difficulty: "Easy",
            verified: true
          };
        }),
        ...Array.from({ length: mCnt }, (_, i) => {
          const base = CHEMISTRY_BANK_TEMPLATES[2 + (i % 2)];
          return {
            id: `q_${now}_m_${i + 1}`,
            question: `[${topicLabel}] ${base.question}`,
            options: [...base.options],
            correctIndex: base.correctIndex,
            difficulty: "Moderate",
            verified: true
          };
        }),
        ...Array.from({ length: dCnt }, (_, i) => {
          const base = CHEMISTRY_BANK_TEMPLATES[4 + (i % 2)];
          return {
            id: `q_${now}_d_${i + 1}`,
            question: `[${topicLabel}] ${base.question}`,
            options: [...base.options],
            correctIndex: base.correctIndex,
            difficulty: "Difficult",
            verified: true
          };
        })
      ];

      setVerifiedBank(prev => {
        const merged = [...prev, ...stamped];
        const verifiedTotal = merged.filter(q => q.verified).length;
        setQuestionsPerStudent(curr =>
          Math.min(verifiedTotal, Math.max(1, Number(curr) || Math.min(3, verifiedTotal)))
        );
        return merged;
      });
      setGenerating(false);
      setStatusMsg(
        `Added ${stamped.length} AI questions (${eCnt} Easy, ${mCnt} Moderate, ${dCnt} Difficult) to your verification bank. Review/verify below before publishing.`
      );
    }, 350);
  }

  function toggleVerifyQuestion(qId) {
    setVerifiedBank(prev =>
      prev.map(q => (q.id === qId ? { ...q, verified: !q.verified } : q))
    );
  }

  function updateBankQuestionText(qId, text) {
    setVerifiedBank(prev =>
      prev.map(q => (q.id === qId ? { ...q, question: text } : q))
    );
  }

  function removeBankQuestion(qId) {
    setVerifiedBank(prev => {
      const next = prev.filter(q => q.id !== qId);
      const verifiedLen = next.filter(q => q.verified).length;
      setQuestionsPerStudent(curr =>
        Math.max(1, Math.min(Number(curr) || 1, Math.max(1, verifiedLen)))
      );
      return next;
    });
  }

  function handlePublishQuiz() {
    clearMessages();
    const approvedQuestions = verifiedBank.filter(q => q.verified);
    if (!quizTitle.trim()) {
      setErrorMsg("Enter a quiz title before publishing.");
      return;
    }
    if (approvedQuestions.length === 0) {
      setErrorMsg("Verify at least 1 question in the bank before publishing.");
      return;
    }

    const perStudent = Math.max(
      1,
      Math.min(approvedQuestions.length, Number(questionsPerStudent) || approvedQuestions.length)
    );

    const quizId = `quiz_${Date.now()}`;
    const newQuiz = {
      id: quizId,
      title: quizTitle.trim(),
      topic: quizTopic.trim() || "General Chemistry",
      semester: quizSemester,
      questionsPerStudent: perStudent,
      active: true,
      createdBy: user.name || user.username,
      createdAt: Date.now(),
      questions: approvedQuestions.map((q, idx) => ({
        id: q.id || `q_${idx + 1}`,
        question: q.question,
        options: q.options,
        correctIndex: Number(q.correctIndex) || 0,
        difficulty: q.difficulty || "Moderate"
      }))
    };

    setQuizzes(prev => [newQuiz, ...prev]);
    setQuizTitle("");
    setQuizTopic("");
    setVerifiedBank([]);
    setQuestionsPerStudent(3);
    setAnalyticsQuizId(quizId);
    setStatusMsg(
      `Published "${newQuiz.title}" with ${newQuiz.questions.length} verified bank questions (${perStudent} random questions per student).`
    );
  }

  function toggleQuizActive(quiz) {
    setQuizzes(prev => prev.map(q => (q.id === quiz.id ? { ...q, active: !q.active } : q)));
  }

  function deleteQuiz(quizId) {
    setQuizzes(prev => prev.filter(q => q.id !== quizId));
  }

  function startOrResumeQuiz(quiz) {
    clearMessages();
    const bank = quiz.questions || [];
    if (bank.length === 0) {
      setErrorMsg("This quiz has no questions available.");
      return;
    }

    const attemptId = `${user.id}_${quiz.id}`;
    const existing = attempts.find(a => a.id === attemptId);

    let attemptData;
    if (existing) {
      attemptData = existing;
    } else {
      const sampleCount = Math.max(
        1,
        Math.min(bank.length, Number(quiz.questionsPerStudent) || bank.length)
      );
      const sampledIds = shuffleArray(bank.map(q => q.id)).slice(0, sampleCount);

      attemptData = {
        id: attemptId,
        studentId: user.id,
        studentName: user.name,
        regNo: user.regNo || "",
        semester: user.semester || quiz.semester,
        quizId: quiz.id,
        quizTitle: quiz.title,
        assignedQuestionIds: sampledIds,
        currentRound: 1,
        completed: false,
        score: 0,
        roundsUsed: 0,
        totalTimeSec: 0,
        lockedCorrectIds: [],
        pendingQuestionIds: sampledIds,
        round1MissedIds: [],
        tabSwitches: 0
      };
      setAttempts(prev => [attemptData, ...prev]);
    }

    if (attemptData.completed) {
      setStatusMsg(`You have already completed "${quiz.title}" with score ${attemptData.score.toFixed(2)}.`);
      return;
    }

    const assignedIds = attemptData.assignedQuestionIds?.length
      ? attemptData.assignedQuestionIds
      : bank.map(q => q.id);

    const pendingIds = Array.isArray(attemptData.pendingQuestionIds)
      ? attemptData.pendingQuestionIds
      : assignedIds;

    const roundNum = attemptData.currentRound || 1;
    const roundQuestions = shuffleArray(
      bank.filter(q => assignedIds.includes(q.id) && pendingIds.includes(q.id))
    ).map(q => {
      const indexedOptions = q.options.map((text, origIdx) => ({ text, origIdx }));
      return {
        ...q,
        shuffledOptions: shuffleArray(indexedOptions),
        selectedOrigIdx: null
      };
    });

    const durationSec = roundQuestions.length * 60;
    setTabSwitches(0);
    setTimeLeft(durationSec);
    setActiveSession({
      attemptId,
      quiz,
      attemptData,
      roundNum,
      durationSec,
      roundStartTime: Date.now(),
      questions: roundQuestions
    });
  }

  function selectAnswer(qIdx, origIdx) {
    setActiveSession(prev => {
      if (!prev) return null;
      const updated = [...prev.questions];
      updated[qIdx] = { ...updated[qIdx], selectedOrigIdx: origIdx };
      return { ...prev, questions: updated };
    });
  }

  function submitCurrentRound(timedOut = false) {
    if (!activeSession) return;
    const { attemptId, quiz, attemptData, roundNum, durationSec, roundStartTime, questions } = activeSession;
    const elapsedSec = Math.min(
      durationSec,
      Math.max(1, Math.round((Date.now() - roundStartTime) / 1000))
    );
    const markValue = ROUND_MARKS[roundNum] || 0.25;

    let roundEarned = 0;
    const newlyLocked = [...(attemptData.lockedCorrectIds || [])];
    const stillPending = [];
    const round1Missed = roundNum === 1 ? [] : [...(attemptData.round1MissedIds || [])];

    questions.forEach(q => {
      if (q.selectedOrigIdx === q.correctIndex) {
        roundEarned += markValue;
        newlyLocked.push(q.id);
      } else {
        stillPending.push(q.id);
        if (roundNum === 1) {
          round1Missed.push(q.id);
        }
      }
    });

    const newScore = Number(((attemptData.score || 0) + roundEarned).toFixed(2));
    const newTotalTime = (attemptData.totalTimeSec || 0) + (timedOut ? durationSec : elapsedSec);
    const isFinished = stillPending.length === 0 || roundNum >= 4;

    const updatedAttempt = {
      ...attemptData,
      score: newScore,
      roundsUsed: roundNum,
      totalTimeSec: newTotalTime,
      lockedCorrectIds: newlyLocked,
      pendingQuestionIds: isFinished ? [] : stillPending,
      round1MissedIds: round1Missed,
      currentRound: isFinished ? roundNum : roundNum + 1,
      completed: isFinished,
      tabSwitches: (attemptData.tabSwitches || 0) + tabSwitches,
      updatedAt: Date.now()
    };

    setAttempts(prev => {
      const idx = prev.findIndex(a => a.id === attemptId);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = updatedAttempt;
        return copy;
      }
      return [updatedAttempt, ...prev];
    });
    setActiveSession(null);

    if (isFinished) {
      setStatusMsg(
        `Finished "${quiz.title}" — Final Score: ${newScore.toFixed(2)} in ${roundNum} round(s) (${formatDuration(newTotalTime)}).`
      );
    } else {
      setStatusMsg(
        `Round ${roundNum} saved (+${roundEarned.toFixed(2)} pts). ${stillPending.length} missed question(s) from your assigned set carry over to Round ${roundNum + 1} (${ROUND_MARKS[roundNum + 1]} pt/question).`
      );
    }
  }

  const selectedAnalyticsQuiz = useMemo(
    () => quizzes.find(q => q.id === analyticsQuizId) || quizzes[0] || null,
    [quizzes, analyticsQuizId]
  );

  const round1AnalyticsRows = useMemo(() => {
    if (!selectedAnalyticsQuiz) return [];
    const quizAttempts = attempts.filter(a => a.quizId === selectedAnalyticsQuiz.id);
    return (selectedAnalyticsQuiz.questions || []).map((q, idx) => {
      const assignedStudents = quizAttempts.filter(a =>
        Array.isArray(a.assignedQuestionIds) ? a.assignedQuestionIds.includes(q.id) : true
      );
      const missedCount = assignedStudents.filter(
        a => Array.isArray(a.round1MissedIds) && a.round1MissedIds.includes(q.id)
      ).length;
      const assignedCount = assignedStudents.length;
      const missRate = assignedCount > 0 ? Math.round((missedCount / assignedCount) * 100) : 0;
      return {
        num: idx + 1,
        question: q.question,
        difficulty: q.difficulty,
        missedCount,
        assignedCount,
        missRate
      };
    });
  }, [selectedAnalyticsQuiz, attempts]);

  const rankedAttempts = useMemo(() => {
    return [...attempts].sort((a, b) => {
      if ((b.score || 0) !== (a.score || 0)) return (b.score || 0) - (a.score || 0);
      if ((a.roundsUsed || 4) !== (b.roundsUsed || 4)) return (a.roundsUsed || 4) - (b.roundsUsed || 4);
      return (a.totalTimeSec || 999999) - (b.totalTimeSec || 999999);
    });
  }, [attempts]);

  function exportLeaderboardCsv() {
    const headers = [
      "Rank",
      "Student Name",
      "Register No",
      "Semester",
      "Quiz",
      "Assigned Qs",
      "Score",
      "Rounds Used",
      "Total Time (sec)",
      "Tab Switches"
    ];
    const rows = rankedAttempts.map((a, idx) => [
      idx + 1,
      `"${(a.studentName || "").replace(/"/g, '""')}"`,
      `"${(a.regNo || "").replace(/"/g, '""')}"`,
      `"${(a.semester || "").replace(/"/g, '""')}"`,
      `"${(a.quizTitle || "").replace(/"/g, '""')}"`,
      a.assignedQuestionIds?.length || 0,
      (a.score || 0).toFixed(2),
      a.roundsUsed || 0,
      a.totalTimeSec || 0,
      a.tabSwitches || 0
    ]);
    const csv = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "chem_masteryloop_leaderboard.csv";
    link.click();
    URL.revokeObjectURL(url);
    setStatusMsg("Exported ranked leaderboard CSV.");
  }

  function adminResetPassword(targetUser) {
    const defaultPwd = targetUser.role === "student" ? targetUser.regNo || "Chem@2026" : "ChemTeacher@2026";
    setAllUsers(prev => prev.map(u => (u.id === targetUser.id ? { ...u, password: defaultPwd } : u)));
    setStatusMsg(`Password for ${targetUser.username} reset to "${defaultPwd}".`);
  }

  function adminDeleteUser(userId) {
    setAllUsers(prev => prev.filter(u => u.id !== userId));
    setStatusMsg("User removed from department registry.");
  }

  function adminResetAttempt(attemptId) {
    setAttempts(prev => prev.filter(a => a.id !== attemptId));
    setStatusMsg("Student quiz attempt reset.");
  }

  const verifiedCount = verifiedBank.filter(q => q.verified).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-indigo-950 text-white shadow">
        <div className="max-w-5xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-white/10 border border-white/15 shrink-0">
              <FlaskConical className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-indigo-300 font-semibold">{CONFIG.collegeName}</p>
              <h1 className="text-lg sm:text-xl font-bold">{CONFIG.departmentName} — MasteryLoop</h1>
            </div>
          </div>
          {user && (
            <button
              onClick={() => {
                setUser(null);
                setActiveSession(null);
                clearMessages();
              }}
              className="inline-flex items-center gap-1.5 bg-indigo-800 hover:bg-indigo-700 px-3 py-1.5 rounded-lg text-sm font-medium"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        {statusMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600" />
            <span>{statusMsg}</span>
          </div>
        )}
        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-sm flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 text-rose-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        {!user && (
          <div className="max-w-lg mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-5">
            <div className="grid grid-cols-3 gap-2 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setRolePortal("student");
                  setMode("login");
                  clearMessages();
                }}
                className={`py-2 px-3 rounded-lg text-sm font-semibold flex items-center justify-center gap-1.5 ${
                  rolePortal === "student" ? "bg-white text-indigo-900 shadow-sm" : "text-slate-600"
                }`}
              >
                <GraduationCap className="w-4 h-4" /> Student
              </button>
              <button
                type="button"
                onClick={() => {
                  setRolePortal("teacher");
                  setMode("login");
                  clearMessages();
                }}
                className={`py-2 px-3 rounded-lg text-sm font-semibold flex items-center justify-center gap-1.5 ${
                  rolePortal === "teacher" ? "bg-white text-indigo-900 shadow-sm" : "text-slate-600"
                }`}
              >
                <BookOpen className="w-4 h-4" /> Teacher
              </button>
              <button
                type="button"
                onClick={() => {
                  setRolePortal("admin");
                  setMode("login");
                  clearMessages();
                }}
                className={`py-2 px-3 rounded-lg text-sm font-semibold flex items-center justify-center gap-1.5 ${
                  rolePortal === "admin" ? "bg-white text-indigo-900 shadow-sm" : "text-slate-600"
                }`}
              >
                <ShieldCheck className="w-4 h-4" /> Admin/HOD
              </button>
            </div>

            {rolePortal !== "admin" && (
              <div className="flex gap-4 border-b border-slate-200 pb-2 text-sm font-medium">
                <button
                  type="button"
                  onClick={() => setMode("login")}
                  className={mode === "login" ? "text-indigo-700 underline underline-offset-4" : "text-slate-500"}
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => setMode("register")}
                  className={mode === "register" ? "text-indigo-700 underline underline-offset-4" : "text-slate-500"}
                >
                  {rolePortal === "student" ? "One-Time Student Registration" : "Teacher Registration"}
                </button>
              </div>
            )}

            <form
              onSubmit={mode === "register" && rolePortal !== "admin" ? handleRegister : handleLogin}
              className="space-y-4"
            >
              {mode === "register" && rolePortal === "student" && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
                    <input
                      value={fullName}
                      onChange={e => setFullName(e.target.value)}
                      required
                      className="w-full border rounded-lg px-3 py-2 text-sm"
                      placeholder="Student full name"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Register Number</label>
                      <input
                        value={regNo}
                        onChange={e => setRegNo(e.target.value)}
                        required
                        className="w-full border rounded-lg px-3 py-2 text-sm"
                        placeholder="e.g. U18KC26S001"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
                      <input
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        required
                        className="w-full border rounded-lg px-3 py-2 text-sm"
                        placeholder="student@example.com"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Semester</label>
                      <select
                        value={semester}
                        onChange={e => setSemester(e.target.value)}
                        className="w-full border rounded-lg px-3 py-2 text-sm"
                      >
                        {SEMESTERS.map(s => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Academic Year</label>
                      <select
                        value={academicYear}
                        onChange={e => setAcademicYear(e.target.value)}
                        className="w-full border rounded-lg px-3 py-2 text-sm"
                      >
                        {ACADEMIC_YEARS.map(y => (
                          <option key={y} value={y}>
                            {y}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </>
              )}

              {mode === "register" && rolePortal === "teacher" && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Faculty Name</label>
                    <input
                      value={fullName}
                      onChange={e => setFullName(e.target.value)}
                      required
                      className="w-full border rounded-lg px-3 py-2 text-sm"
                      placeholder="Dr. / Prof. Name"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Department Code</label>
                    <input
                      value={teacherCodeInput}
                      onChange={e => setTeacherCodeInput(e.target.value)}
                      required
                      className="w-full border rounded-lg px-3 py-2 text-sm"
                      placeholder="Enter CHEM2026"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Username</label>
                <input
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  required
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  placeholder={rolePortal === "admin" ? CONFIG.adminDefaultUser : "Username (e.g. ananya)"}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Password</label>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    className="w-full border rounded-lg px-3 py-2 text-sm pr-10"
                    placeholder={rolePortal === "admin" ? CONFIG.adminDefaultPass : "Password"}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-2.5 top-2.5 text-slate-400"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-700 hover:bg-indigo-800 text-white font-semibold py-2.5 rounded-xl text-sm"
              >
                {mode === "register" && rolePortal !== "admin" ? "Complete Registration" : "Sign In"}
              </button>
            </form>

            {/* Quick 1-Tap Preview Launchers */}
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 text-center">
                Instant 1-Click Demo Access
              </p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickDemoLogin("student")}
                  className="py-2 px-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-semibold flex items-center justify-center gap-1 transition"
                >
                  <UserCheck className="w-3.5 h-3.5" /> Student Demo
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemoLogin("teacher")}
                  className="py-2 px-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold flex items-center justify-center gap-1 transition"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Teacher Demo
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemoLogin("admin")}
                  className="py-2 px-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold flex items-center justify-center gap-1 transition"
                >
                  <ShieldCheck className="w-3.5 h-3.5" /> Admin/HOD Demo
                </button>
              </div>
            </div>

            {rolePortal === "admin" && (
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <button
                  type="button"
                  onClick={handleSendAdminOtp}
                  className="text-xs font-semibold text-indigo-700 hover:underline inline-flex items-center gap-1"
                >
                  <KeyRound className="w-3.5 h-3.5" /> Forgot password? Send OTP to {CONFIG.adminRecoveryEmail}
                </button>
                {showOtpBox && (
                  <div className="flex gap-2 pt-1">
                    <input
                      value={otpInput}
                      onChange={e => setOtpInput(e.target.value)}
                      placeholder="6-digit OTP"
                      className="border rounded-lg px-3 py-1.5 text-sm flex-1"
                    />
                    <button
                      type="button"
                      onClick={handleVerifyAdminOtp}
                      className="bg-emerald-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold"
                    >
                      Reset Password
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {user && activeSession && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
              <div>
                <span className="text-xs font-bold uppercase px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-800">
                  Round {activeSession.roundNum} of 4 — Worth {ROUND_MARKS[activeSession.roundNum]} pt/question
                </span>
                <h2 className="text-xl font-bold mt-2">{activeSession.quiz.title}</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Your assigned random subset: {activeSession.attemptData.assignedQuestionIds?.length || activeSession.questions.length} questions • Active in this round: {activeSession.questions.length}
                </p>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1.5 font-mono font-bold text-rose-700 bg-rose-50 px-3 py-1.5 rounded-lg">
                  <Clock className="w-4 h-4" /> {formatDuration(timeLeft)}
                </div>
                <div className="text-xs text-slate-500">
                  Tab switches: <strong>{tabSwitches}</strong>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              {activeSession.questions.map((q, qIdx) => (
                <div key={q.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-500">
                      Question {qIdx + 1} • {q.difficulty}
                    </span>
                  </div>
                  <p className="font-semibold text-slate-900">{q.question}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.shuffledOptions.map((opt, oIdx) => {
                      const selected = q.selectedOrigIdx === opt.origIdx;
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() => selectAnswer(qIdx, opt.origIdx)}
                          className={`text-left p-3 rounded-xl border text-sm font-medium transition ${
                            selected
                              ? "bg-indigo-600 text-white border-indigo-600"
                              : "bg-white hover:bg-indigo-50 border-slate-200"
                          }`}
                        >
                          {opt.text}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => submitCurrentRound(false)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-2.5 rounded-xl text-sm"
              >
                Submit Round {activeSession.roundNum}
              </button>
            </div>
          </div>
        )}

        {user && user.role === "student" && !activeSession && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold">{user.name}</h2>
                <p className="text-sm text-slate-600">
                  Reg No: {user.regNo} • {user.semester} • {user.academicYear}
                </p>
              </div>
              <div className="text-xs text-slate-500 bg-slate-100 px-3 py-2 rounded-xl">
                Scoring: R1 = 1.00 • R2 = 0.75 • R3 = 0.50 • R4 = 0.25
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {quizzes
                .filter(q => q.active)
                .map(quiz => {
                  const myAttempt = attempts.find(a => a.studentId === user.id && a.quizId === quiz.id);
                  const bankSize = quiz.questions?.length || 0;
                  const perStudent =
                    myAttempt?.assignedQuestionIds?.length ||
                    Math.min(bankSize, Number(quiz.questionsPerStudent) || bankSize);

                  return (
                    <div
                      key={quiz.id}
                      className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-4"
                    >
                      <div>
                        <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                          {quiz.semester}
                        </span>
                        <h3 className="text-lg font-bold mt-2">{quiz.title}</h3>
                        <p className="text-sm text-slate-600 mt-1">
                          Topic: {quiz.topic} • <strong>{perStudent}</strong> random questions (from {bankSize}-Q verified bank)
                        </p>
                        {myAttempt && (
                          <p className="text-xs font-semibold text-emerald-700 mt-2">
                            {myAttempt.completed
                              ? `Completed • Score: ${myAttempt.score.toFixed(2)} • Rounds: ${myAttempt.roundsUsed}`
                              : `In Progress • Next Round: ${myAttempt.currentRound} • Current Score: ${myAttempt.score.toFixed(2)}`}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => startOrResumeQuiz(quiz)}
                        disabled={myAttempt?.completed}
                        className="inline-flex items-center justify-center gap-2 bg-indigo-700 hover:bg-indigo-800 disabled:bg-slate-300 text-white font-semibold py-2 px-4 rounded-xl text-sm"
                      >
                        <Play className="w-4 h-4" />
                        {myAttempt?.completed ? "Completed" : myAttempt ? "Resume Round" : "Start Quiz"}
                      </button>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {user && user.role === "teacher" && (
          <div className="space-y-6">
            <form onSubmit={handleGenerateMcqs} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-600" />
                <h2 className="text-lg font-bold">Verified Question Bank & AI Generator</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  value={quizTitle}
                  onChange={e => setQuizTitle(e.target.value)}
                  placeholder="Quiz Title (e.g. Chemical Kinetics)"
                  className="border rounded-lg px-3 py-2 text-sm"
                />
                <input
                  value={quizTopic}
                  onChange={e => setQuizTopic(e.target.value)}
                  placeholder="Chemistry Topic"
                  className="border rounded-lg px-3 py-2 text-sm"
                />
                <select
                  value={quizSemester}
                  onChange={e => setQuizSemester(e.target.value)}
                  className="border rounded-lg px-3 py-2 text-sm"
                >
                  {SEMESTERS.map(s => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Easy MCQs</label>
                  <input
                    type="number"
                    min="0"
                    max="25"
                    value={easyCount}
                    onChange={e => setEasyCount(e.target.value)}
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Moderate MCQs</label>
                  <input
                    type="number"
                    min="0"
                    max="25"
                    value={modCount}
                    onChange={e => setModCount(e.target.value)}
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Difficult MCQs</label>
                  <input
                    type="number"
                    min="0"
                    max="25"
                    value={diffCount}
                    onChange={e => setDiffCount(e.target.value)}
                    className="w-full border rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Random Qs / Student
                  </label>
                  <input
                    type="number"
                    min="1"
                    max={Math.max(1, verifiedCount || 50)}
                    value={questionsPerStudent}
                    onChange={e => setQuestionsPerStudent(e.target.value)}
                    className="w-full border rounded-lg px-3 py-2 text-sm font-semibold text-indigo-900"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={generating}
                className="bg-indigo-700 hover:bg-indigo-800 text-white font-semibold px-4 py-2 rounded-xl text-sm"
              >
                {generating ? "Generating MCQs..." : "Generate & Add to Bank"}
              </button>

              {verifiedBank.length > 0 && (
                <div className="space-y-3 pt-4 border-t">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-bold">
                      Teacher Verification Bank: {verifiedCount} Verified / {verifiedBank.length} Total • Each student gets{" "}
                      {Math.min(Math.max(1, verifiedCount), Math.max(1, Number(questionsPerStudent) || 1))} random question(s)
                    </p>
                  </div>

                  <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                    {verifiedBank.map((q, i) => (
                      <div
                        key={q.id}
                        className={`p-3 rounded-xl border text-sm space-y-2 ${
                          q.verified ? "bg-emerald-50/40 border-emerald-200" : "bg-slate-50 border-slate-200 opacity-75"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                            <input
                              type="checkbox"
                              checked={q.verified}
                              onChange={() => toggleVerifyQuestion(q.id)}
                            />
                            <CheckSquare className="w-3.5 h-3.5 text-emerald-700" />
                            <span>
                              #{i + 1} • {q.difficulty} • {q.verified ? "Verified" : "Unverified (Excluded)"}
                            </span>
                          </label>
                          <button
                            type="button"
                            onClick={() => removeBankQuestion(q.id)}
                            className="text-xs text-rose-600 hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                        <input
                          value={q.question}
                          onChange={e => updateBankQuestionText(q.id, e.target.value)}
                          className="w-full bg-white border rounded-lg px-2.5 py-1.5 text-sm font-medium"
                        />
                        <p className="text-xs text-emerald-800 font-medium">
                          Answer Key: {q.options?.[q.correctIndex]}
                        </p>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handlePublishQuiz}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-5 py-2.5 rounded-xl text-sm inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" /> Publish Verified Bank Quiz
                  </button>
                </div>
              )}
            </form>

            {/* Manage Quizzes */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
              <h3 className="font-bold text-base">Department Quizzes</h3>
              {quizzes.map(q => {
                const bankLen = q.questions?.length || 0;
                const perStu = Math.min(bankLen, Number(q.questionsPerStudent) || bankLen);
                return (
                  <div
                    key={q.id}
                    className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border text-sm"
                  >
                    <div>
                      <span className="font-semibold">{q.title}</span>{" "}
                      <span className="text-xs text-slate-500">
                        ({q.semester} • {perStu} random of {bankLen} verified Qs)
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleQuizActive(q)}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                          q.active ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {q.active ? "Active" : "Inactive"}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteQuiz(q.id)}
                        className="text-rose-600 hover:bg-rose-50 p-1.5 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Per-Question Round-1 Miss Analytics */}
            {quizzes.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-indigo-600" />
                    <h3 className="font-bold text-base">Round-1 Miss Analytics (By Assigned Question)</h3>
                  </div>
                  <select
                    value={selectedAnalyticsQuiz?.id || ""}
                    onChange={e => setAnalyticsQuizId(e.target.value)}
                    className="border rounded-lg px-3 py-1.5 text-sm"
                  >
                    {quizzes.map(q => (
                      <option key={q.id} value={q.id}>
                        {q.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="divide-y text-sm">
                  {round1AnalyticsRows.map(row => (
                    <div key={row.num} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                      <div className="max-w-2xl">
                        <span className="font-semibold">
                          Bank Q{row.num} ({row.difficulty}):
                        </span>{" "}
                        {row.question}
                      </div>
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-rose-50 text-rose-700">
                        Missed {row.missedCount} / {row.assignedCount} assigned ({row.missRate}%)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {user && user.role === "admin" && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
            <h3 className="font-bold text-base">Registered Students & Teachers ({allUsers.length})</h3>
            <div className="divide-y text-sm">
              {allUsers.map(u => (
                <div key={u.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-semibold">{u.name}</span>{" "}
                    <span className="text-xs text-slate-500">
                      ({u.role} • {u.username} {u.regNo ? `• ${u.regNo}` : ""})
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => adminResetPassword(u)}
                      className="text-xs bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-lg font-medium"
                    >
                      Reset Password
                    </button>
                    <button
                      type="button"
                      onClick={() => adminDeleteUser(u.id)}
                      className="text-xs bg-rose-50 text-rose-700 px-2.5 py-1 rounded-lg font-medium"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {user && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-500" />
                <h3 className="font-bold text-base">Ranked Leaderboard (Score → Fewest Rounds → Shortest Time)</h3>
              </div>
              {(user.role === "teacher" || user.role === "admin") && (
                <button
                  type="button"
                  onClick={exportLeaderboardCsv}
                  className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold px-3 py-2 rounded-lg"
                >
                  <Download className="w-3.5 h-3.5" /> Export CSV
                </button>
              )}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-100 text-slate-600 text-xs uppercase">
                  <tr>
                    <th className="py-2 px-3">#</th>
                    <th className="py-2 px-3">Student</th>
                    <th className="py-2 px-3">Quiz</th>
                    <th className="py-2 px-3">Qs</th>
                    <th className="py-2 px-3">Score</th>
                    <th className="py-2 px-3">Rounds</th>
                    <th className="py-2 px-3">Time</th>
                    {user.role === "admin" && <th className="py-2 px-3">Action</th>}
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {rankedAttempts.map((a, idx) => (
                    <tr key={a.id}>
                      <td className="py-2 px-3 font-bold">{idx + 1}</td>
                      <td className="py-2 px-3">
                        {a.studentName} <span className="text-xs text-slate-400">{a.regNo}</span>
                      </td>
                      <td className="py-2 px-3">{a.quizTitle}</td>
                      <td className="py-2 px-3">{a.assignedQuestionIds?.length || "-"}</td>
                      <td className="py-2 px-3 font-semibold text-indigo-700">{(a.score || 0).toFixed(2)}</td>
                      <td className="py-2 px-3">{a.roundsUsed || 0}</td>
                      <td className="py-2 px-3">{formatDuration(a.totalTimeSec)}</td>
                      {user.role === "admin" && (
                        <td className="py-2 px-3">
                          <button
                            type="button"
                            onClick={() => adminResetAttempt(a.id)}
                            className="text-xs text-rose-600 hover:underline inline-flex items-center gap-1"
                          >
                            <RotateCcw className="w-3 h-3" /> Reset
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}