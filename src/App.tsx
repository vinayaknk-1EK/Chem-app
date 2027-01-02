// CHANGE 1: Removed unused default React import and removed duplicate second App component copy in the file
import { useState, useEffect, useMemo } from "react";
// CHANGE 2: Note — ensure `lucide-react` is installed in package.json via `npm install lucide-react`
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
  Eye,
  EyeOff,
  AlertTriangle,
  Clock,
  Award,
  LogOut,
  BarChart3,
  CheckSquare,
  FlaskConical
} from "lucide-react";
 
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail
} from "firebase/auth";

import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";

import { auth, db } from "./firebase";
 
// CHANGE 3: Added TypeScript interfaces so useState(null), useState([]), and all function params are strictly typed
export type UserRole = "student" | "teacher" | "admin";
 
export interface AppUser {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  regNo?: string;
  semester?: string;
  academicYear?: string;
  approved?: boolean;
}
 
export interface QuestionPublic {
  id: string;
  question: string;
  options: string[];
  difficulty: "Easy" | "Moderate" | "Difficult";
  topic?: string;
}
 
export interface BankQuestionDraft extends QuestionPublic {
  verified: boolean;
  // Draft-only answer key held temporarily while a teacher authors a question before uploading to a server-only keys collection
  correctIndex: number;
}
 
export interface Quiz {
  id: string;
  title: string;
  topic: string;
  semester: string;
  questionsPerStudent: number;
  active: boolean;
  createdByUid: string;
  createdByName: string;
  createdAt: number;
  questions: QuestionPublic[];
}
 
export interface Attempt {
  id: string;
  studentId: string;
  studentName: string;
  regNo?: string;
  semester: string;
  quizId: string;
  quizTitle: string;
  assignedQuestionIds: string[];
  currentRound: number;
  completed: boolean;
  score: number;
  roundsUsed: number;
  totalTimeSec: number;
  lockedCorrectIds: string[];
  pendingQuestionIds: string[];
  round1MissedIds: string[];
  tabSwitches: number;
  serverStartedAt?: number;
  serverExpiresAt?: number;
}
 
export interface ShuffledOption {
  text: string;
  origIdx: number;
}
 
export interface SessionQuestion extends QuestionPublic {
  shuffledOptions: ShuffledOption[];
  selectedOrigIdx: number | null;
}
 
export interface ActiveSession {
  attemptId: string;
  quiz: Quiz;
  attemptData: Attempt;
  roundNum: number;
  serverExpiresAt: number;
  questions: SessionQuestion[];
}
 
// CHANGE 4: Removed hardcoded secrets (teacherCode, adminDefaultUser, adminDefaultPass) from client CONFIG
const CONFIG = {
  collegeName: "Government Arts and Science College, Karwar",
  departmentName: "Department of Chemistry"
};
 
const SEMESTERS: string[] = [
  "B.Sc. First Semester",
  "B.Sc. Second Semester",
  "B.Sc. Third Semester",
  "B.Sc. Fourth Semester",
  "B.Sc. Fifth Semester",
  "B.Sc. Sixth Semester"
];
 
const ACADEMIC_YEARS: string[] = ["2026-27", "2027-28", "2028-29", "2029-30", "2030-31"];
 
const ROUND_MARKS: Record<number, number> = { 1: 1.0, 2: 0.75, 3: 0.5, 4: 0.25 };
 
// CHANGE 5: Removed INITIAL_QUIZZES (and embedded correctIndex answer keys), INITIAL_USERS (and plaintext passwords), INITIAL_ATTEMPTS, and CHEMISTRY_BANK_TEMPLATES — load live data from Firestore instead.
 
// CHANGE 6: Added generic type parameter <T> to shuffleArray
function shuffleArray<T>(list: T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
 
// CHANGE 7: Added explicit number parameter type to formatDuration
function formatDuration(totalSeconds: number): string {
  const secs = Math.max(0, Math.floor(totalSeconds || 0));
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}m ${String(s).padStart(2, "0")}s`;
}
 
// CHANGE 8: Added CSV formula-injection neutralization (=, +, -, @) for exported cells
function sanitizeCsvCell(value: unknown): string {
  const raw = String(value ?? "");
  const escaped = raw.replace(/"/g, '""');
  const safe = /^[=+\-@\t\r]/.test(escaped) ? `'${escaped}` : escaped;
  return `"${safe}"`;
}
 
export default function App() {
  // CHANGE 9: Added explicit TypeScript types to all useState hooks (fixes never / null inference errors)
  const [rolePortal, setRolePortal] = useState<UserRole>("student");
  const [user, setUser] = useState<AppUser | null>(null);
  const [statusMsg, setStatusMsg] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");
 
  // Auth / Registration states
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPass, setShowPass] = useState<boolean>(false);
 
  // Student registration fields
  const [fullName, setFullName] = useState<string>("");
  const [regNo, setRegNo] = useState<string>("");
  const [semester, setSemester] = useState<string>(SEMESTERS[0]);
  const [academicYear, setAcademicYear] = useState<string>(ACADEMIC_YEARS[0]);
 
  // CHANGE 10: Removed adminPassword, otpSent, otpInput, and showOtpBox states (use Firebase Auth password reset email instead)
 
  // App state (to be hydrated from Firestore via onSnapshot / Cloud Functions)
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [allUsers, setAllUsers] = useState<AppUser[]>([]);
  const [presence, setPresence] = useState<Record<string, number>>({});
 
  // Teacher manual question bank state
  const [quizTitle, setQuizTitle] = useState<string>("");
  const [quizTopic, setQuizTopic] = useState<string>("");
  const [quizSemester, setQuizSemester] = useState<string>(SEMESTERS[0]);
  const [draftQuestion, setDraftQuestion] = useState<string>("");
  const [draftOptions, setDraftOptions] = useState<[string, string, string, string]>(["", "", "", ""]);
  const [draftCorrectIndex, setDraftCorrectIndex] = useState<number>(0);
  const [draftDifficulty, setDraftDifficulty] = useState<"Easy" | "Moderate" | "Difficult">("Moderate");
  const [questionsPerStudent, setQuestionsPerStudent] = useState<number>(3);
  const [verifiedBank, setVerifiedBank] = useState<BankQuestionDraft[]>([]);
  const [analyticsQuizId, setAnalyticsQuizId] = useState<string>("");
 
  // Active Quiz Session state
  const [activeSession, setActiveSession] = useState<ActiveSession | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [tabSwitches, setTabSwitches] = useState<number>(0);
  const [submitting, setSubmitting] = useState<boolean>(false);
 
const [authLoading, setAuthLoading] = useState<boolean>(true);
 
useEffect(() => {
  const unsub = onAuthStateChanged(auth, async fbUser => {
    try {
      if (!fbUser) {
        setUser(prev => (prev?.role === "admin" ? prev : null));
        return;
      }
      const snap = await getDoc(doc(db, "users", fbUser.uid));
      if (snap.exists() && (snap.data().role !== "teacher" || snap.data().approved === true)) {        setUser({ id: fbUser.uid, ...(snap.data() as Omit<AppUser, "id">) });
      }
    } finally {
      setAuthLoading(false);
    }
  });
  return () => unsub();
}, []);
 
 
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
 
  // CHANGE 11: Separated countdown tick from auto-submit so submitCurrentRound never runs inside a state updater (prevents double-submit)
  useEffect(() => {
    if (!activeSession) return;
    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.floor((activeSession.serverExpiresAt - Date.now()) / 1000));
      setTimeLeft(remaining);
    }, 1000);
    return () => clearInterval(interval);
  }, [activeSession]);
 
  // CHANGE 12: Separate useEffect watches timeLeft and triggers submission exactly once when timer reaches 0
  useEffect(() => {
    if (!activeSession || submitting || timeLeft > 0) return;
    void submitCurrentRound(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, activeSession, submitting]);
 
  function clearMessages(): void {
    setErrorMsg("");
    setStatusMsg("");
  }
 
  // CHANGE 13: Removed handleQuickDemoLogin (bypassed authentication for admin/teacher/student)
 
 
  async function handleLogin(e: React.FormEvent<HTMLFormElement>): Promise<void> {
  e.preventDefault();
  clearMessages();
 
  const normalizedEmail = email.trim();
 
  try {
    const cred = await signInWithEmailAndPassword(auth, normalizedEmail, password);
    const uid = cred.user.uid;
    const profileSnap = await getDoc(doc(db, "users", uid));
 
    if (!profileSnap.exists()) {
      await signOut(auth);
      setErrorMsg("Account profile not found in Firestore (users/" + uid + "). Contact your department admin.");
      return;
    }
 
    const profile = profileSnap.data() as Omit<AppUser, "id">;
      if (profile.role === "teacher" && profile.approved !== true) {
      await signOut(auth);
      setErrorMsg("Your teacher account is waiting for Admin/HOD approval.");
      return;
    }
 
    // Prevent logging into the wrong portal (e.g., teacher credentials on student tab)
    if (profile.role !== rolePortal) {
      await signOut(auth);
      setErrorMsg(`This account is registered as "${profile.role}". Switch to the ${profile.role} portal to sign in.`);
      return;
    }
 
    const appUser: AppUser = {
      id: uid,
      role: profile.role,
      name: profile.name,
      email: profile.email || cred.user.email || normalizedEmail,
      regNo: profile.regNo,
      semester: profile.semester,
      academicYear: profile.academicYear
    };
 
    setUser(appUser);
    setPassword("");
    setStatusMsg(`Signed in to ${rolePortal === "teacher" ? "Teacher" : rolePortal === "admin" ? "Admin/HOD" : "Student"} Portal.`);  } catch (err: unknown) {
    const code = (err as { code?: string })?.code ?? "";
    if (
      code === "auth/invalid-credential" ||
      code === "auth/user-not-found" ||
      code === "auth/wrong-password"
    ) {
      setErrorMsg("Invalid email or password.");
    } else if (code === "auth/too-many-requests") {
      setErrorMsg("Too many failed attempts. Wait a moment and try again.");
    } else if (code === "auth/network-request-failed") {
      setErrorMsg("Network error while contacting Firebase Authentication.");
    } else {
      setErrorMsg("Sign-in failed. Check your credentials and try again.");
    }
  }
}
 
 
  // CHANGE 15: Replaced in-memory registration with Firebase Auth + Firestore contract; removed shared teacherCode check and password storage
  async function handleRegister(e: React.FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    clearMessages();

    if (!fullName.trim() || !email.trim() || password.length < 6 || (rolePortal === "student" && !regNo.trim())) {
      setErrorMsg("Please fill all required fields and use a password of at least 6 characters.");
      return;
    }

    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);

      if (rolePortal === "teacher") {
        await setDoc(doc(db, "users", cred.user.uid), {
          role: "teacher",
          name: fullName.trim(),
          email: email.trim(),
          approved: false
        });
        await signOut(auth);
        setFullName("");
        setPassword("");
        setMode("login");
        setStatusMsg("Teacher registration received. An Admin/HOD must approve your account before you can sign in.");
        return;
      }

      const profile = {
        role: "student" as const,
        name: fullName.trim(),
        email: email.trim(),
        regNo: regNo.trim().toUpperCase(),
        semester,
        academicYear
      };
      await setDoc(doc(db, "users", cred.user.uid), profile);
      setUser({ id: cred.user.uid, ...profile });
      setPassword("");
      setStatusMsg("One-time student registration complete.");
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code ?? "";
      if (code === "auth/email-already-in-use") {
        setErrorMsg("That email is already registered. Try logging in instead.");
      } else if (code === "auth/invalid-email") {
        setErrorMsg("Enter a valid email address.");
      } else if (code === "auth/weak-password") {
        setErrorMsg("Password must be at least 6 characters.");
      } else {
        setErrorMsg("Registration failed. Please try again.");
      }
    }
  }
  
 
  // CHANGE 16: Removed handleSendAdminOtp and handleVerifyAdminOtp (client-side OTP display and reset to default password)
 
  // CHANGE 17: Replaced hardcoded CHEMISTRY_BANK_TEMPLATES "AI" generator with manual teacher question authoring (or server-side AI Cloud Function call)
  function handleAddDraftQuestion(e: React.FormEvent<HTMLFormElement>): void {
    e.preventDefault();
    clearMessages();
 
    if (!quizTopic.trim() || !draftQuestion.trim() || draftOptions.some(o => !o.trim())) {
      setErrorMsg("Enter a topic, question text, and all 4 options.");
      return;
    }
 
    const newItem: BankQuestionDraft = {
      id: `q_${Date.now()}`,
      topic: quizTopic.trim(), // CHANGE 18: Store topic as its own field instead of prefixing question text
      question: draftQuestion.trim(),
      options: draftOptions.map(o => o.trim()),
      correctIndex: draftCorrectIndex,
      difficulty: draftDifficulty,
      verified: true
    };
 
    // CHANGE 19: Compute next bank and next questionsPerStudent before calling either setter (fixes nested setState)
    const nextBank = [...verifiedBank, newItem];
    const nextVerifiedCount = nextBank.filter(q => q.verified).length;
    setVerifiedBank(nextBank);
    setQuestionsPerStudent(Math.max(1, Math.min(nextVerifiedCount, questionsPerStudent || nextVerifiedCount)));
 
    setDraftQuestion("");
    setDraftOptions(["", "", "", ""]);
    setDraftCorrectIndex(0);
    setStatusMsg("Added question to your draft bank. Review and verify before publishing.");
  }
 
  function toggleVerifyQuestion(qId: string): void {
    const nextBank = verifiedBank.map(q => (q.id === qId ? { ...q, verified: !q.verified } : q));
    const nextVerifiedCount = nextBank.filter(q => q.verified).length;
    setVerifiedBank(nextBank);
    setQuestionsPerStudent(curr => Math.max(1, Math.min(curr, Math.max(1, nextVerifiedCount))));
  }
 
  function updateBankQuestionText(qId: string, text: string): void {
    setVerifiedBank(prev => prev.map(q => (q.id === qId ? { ...q, question: text } : q)));
  }
 
  // CHANGE 20: Fixed nested setQuestionsPerStudent call inside setVerifiedBank updater
  function removeBankQuestion(qId: string): void {
    const nextBank = verifiedBank.filter(q => q.id !== qId);
    const verifiedLen = nextBank.filter(q => q.verified).length;
    setVerifiedBank(nextBank);
    setQuestionsPerStudent(curr => Math.max(1, Math.min(curr, Math.max(1, verifiedLen))));
  }
 
  // Quiz is public to signed-in users; answer keys are write-only for teachers (see firestore_rules)
  async function handlePublishQuiz(): Promise<void> {
    clearMessages();
    if (!user || user.role !== "teacher") {
      setErrorMsg("Only authenticated teachers can publish quizzes.");
      return;
    }
 
    const approvedQuestions = verifiedBank.filter(q => q.verified);
    if (!quizTitle.trim() || approvedQuestions.length === 0) {
      setErrorMsg("Enter a quiz title and verify at least 1 question before publishing.");
      return;
    }
 
    const perStudent = Math.max(
      1,
      Math.min(approvedQuestions.length, Number(questionsPerStudent) || approvedQuestions.length)
    );
 
    const quizId = `quiz_${Date.now()}`;
    const publicQuestions: QuestionPublic[] = approvedQuestions.map(q => ({
      id: q.id,
      topic: q.topic || quizTopic.trim() || "General Chemistry",
      question: q.question,
      options: q.options,
      difficulty: q.difficulty
    }));
 
    const answerKeys: Record<string, number> = {};
    approvedQuestions.forEach(q => {
      answerKeys[q.id] = q.correctIndex;
    });
 
    const newQuiz: Quiz = {
      id: quizId,
      title: quizTitle.trim(),
      topic: quizTopic.trim() || "General Chemistry",
      semester: quizSemester,
      questionsPerStudent: perStudent,
      active: true,
      createdByUid: user.id,
      createdByName: user.name,
      createdAt: Date.now(),
      questions: publicQuestions
    };
 
    try {
      // Quiz first: the answer-key rule checks that this quiz exists and belongs to the teacher
      await setDoc(doc(db, "quizzes", quizId), newQuiz);
      await setDoc(doc(db, "quizAnswerKeys", quizId), { keys: answerKeys });
    } catch {
      setErrorMsg("Could not publish the quiz. Check your connection and try again.");
      return;
    }
 
    setQuizTitle("");
    setQuizTopic("");
    setVerifiedBank([]);
    setQuestionsPerStudent(3);
    setAnalyticsQuizId(quizId);
    setStatusMsg(`Published "${newQuiz.title}" with ${publicQuestions.length} questions.`);
  }
 
  // CHANGE 22: Added client-side ownership check (must also be enforced in Firestore security rules)
  function toggleQuizActive(quiz: Quiz): void {
    if (!user || (user.role !== "admin" && quiz.createdByUid !== user.id)) {
      setErrorMsg("You can only modify quizzes you created.");
      return;
    }
    setQuizzes(prev => prev.map(q => (q.id === quiz.id ? { ...q, active: !q.active } : q)));
  }
 
  // CHANGE 23: Added client-side ownership check (must also be enforced in Firestore security rules)
  function deleteQuiz(quiz: Quiz): void {
    if (!user || (user.role !== "admin" && quiz.createdByUid !== user.id)) {
      setErrorMsg("You can only delete quizzes you created.");
      return;
    }
    setQuizzes(prev => prev.filter(q => q.id !== quiz.id));
  }
 
  // CHANGE 24: Built attemptId from verified Firebase uid, stripped correctIndex from active questions, and used serverExpiresAt contract
  async function startOrResumeQuiz(quiz: Quiz): Promise<void> {
    clearMessages();
    if (!user) {
      setErrorMsg("Sign in to start a quiz.");
      return;
    }
 
    const bank = quiz.questions || [];
    if (bank.length === 0) {
      setErrorMsg("This quiz has no questions available.");
      return;
    }
 
    // Attempt ID uses verified user.id (Firebase Auth UID)
    const attemptId = `${user.id}_${quiz.id}`;
    const existing = attempts.find(a => a.id === attemptId);
 
    if (existing?.completed) {
      setStatusMsg(`You have already completed "${quiz.title}" with score ${existing.score.toFixed(2)}.`);
      return;
    }
 
    const sampleCount = Math.max(1, Math.min(bank.length, quiz.questionsPerStudent || bank.length));
    const sampledIds = existing?.assignedQuestionIds?.length
      ? existing.assignedQuestionIds
      : shuffleArray(bank.map(q => q.id)).slice(0, sampleCount);
 
    const pendingIds = existing?.pendingQuestionIds?.length ? existing.pendingQuestionIds : sampledIds;
    const roundNum = existing?.currentRound || 1;
 
    // Only public question text and options are sent to the browser (no correctIndex)
    const roundQuestions: SessionQuestion[] = shuffleArray(
      bank.filter(q => sampledIds.includes(q.id) && pendingIds.includes(q.id))
    ).map(q => ({
      ...q,
      shuffledOptions: shuffleArray(q.options.map((text, origIdx) => ({ text, origIdx }))),
      selectedOrigIdx: null
    }));
 
    // TODO (Firebase Cloud Function): create/resume attempt on server and return serverStartedAt & serverExpiresAt
    const durationSec = roundQuestions.length * 60;
    const serverExpiresAt = Date.now() + durationSec * 1000;
 
    const attemptData: Attempt = existing ?? {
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
      tabSwitches: 0,
      serverStartedAt: Date.now(),
      serverExpiresAt
    };
 
    setTabSwitches(0);
    setTimeLeft(durationSec);
    setActiveSession({
      attemptId,
      quiz,
      attemptData,
      roundNum,
      serverExpiresAt,
      questions: roundQuestions
    });
  }
 
  function selectAnswer(qIdx: number, origIdx: number): void {
    setActiveSession(prev => {
      if (!prev) return null;
      const updated = [...prev.questions];
      updated[qIdx] = { ...updated[qIdx], selectedOrigIdx: origIdx };
      return { ...prev, questions: updated };
    });
  }
 
  // CHANGE 25: Removed client-side grading, scoring, and elapsed-time calculation — send selected answers to a Cloud Function instead
  async function submitCurrentRound(timedOut = false): Promise<void> {
    if (!activeSession || submitting) return;
    setSubmitting(true);
 
    try {
      const payload = {
        attemptId: activeSession.attemptId,
        quizId: activeSession.quiz.id,
        roundNum: activeSession.roundNum,
        timedOut,
        // Informational only unless enforced server-side
        tabSwitches,
        answers: activeSession.questions.map(q => ({
          questionId: q.id,
          selectedOrigIdx: q.selectedOrigIdx
        }))
      };
 
      // TODO (Firebase Cloud Function):
      // const res = await httpsCallable(functions, "gradeQuizRound")(payload);
      // Server validates timer against serverExpiresAt, compares answers against `quizAnswerKeys/{quizId}`,
      // computes score + totalTimeSec, updates `attempts/{attemptId}`, and returns updated Attempt.
      console.info("Prepared round payload for server grading:", payload);
      setActiveSession(null);
      setStatusMsg(
        "Round answers prepared for server grading. Connect the `gradeQuizRound` Cloud Function to score and save."
      );
    } finally {
      setSubmitting(false);
    }
  }
 
  const selectedAnalyticsQuiz = useMemo<Quiz | null>(
    () => quizzes.find(q => q.id === analyticsQuizId) || quizzes[0] || null,
    [quizzes, analyticsQuizId]
  );
 
  const round1AnalyticsRows = useMemo(() => {
    if (!selectedAnalyticsQuiz) return [];
    const quizAttempts = attempts.filter(a => a.quizId === selectedAnalyticsQuiz.id);
    return (selectedAnalyticsQuiz.questions || []).map((q, idx) => {
      const assignedStudents = quizAttempts.filter(a => a.assignedQuestionIds.includes(q.id));
      const missedCount = assignedStudents.filter(a => a.round1MissedIds.includes(q.id)).length;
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
 
  // CHANGE 26: Neutralized CSV formula injection (=, +, -, @) and minimized exported columns
  function exportLeaderboardCsv(): void {
    if (!user || (user.role !== "teacher" && user.role !== "admin")) {
      setErrorMsg("Only teachers and admins can export leaderboard data.");
      return;
    }
 
    const headers = ["Rank", "Student Name", "Register No", "Quiz", "Score", "Rounds Used", "Total Time (sec)"];
    const rows = rankedAttempts.map((a, idx) => [
      idx + 1,
      sanitizeCsvCell(a.studentName),
      sanitizeCsvCell(a.regNo || ""),
      sanitizeCsvCell(a.quizTitle),
      (a.score || 0).toFixed(2),
      a.roundsUsed || 0,
      a.totalTimeSec || 0
    ]);
 
    const csv = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "chem_masteryloop_leaderboard.csv";
    link.click();
    URL.revokeObjectURL(url);
    setStatusMsg("Exported sanitized leaderboard CSV.");
  }
 
  async function adminResetPassword(targetUser: AppUser): Promise<void> {
    if (!user || user.role !== "admin") return;
    try {
      await sendPasswordResetEmail(auth, targetUser.email);
      setStatusMsg(`Password reset email sent to ${targetUser.email}.`);
    } catch {
      setErrorMsg("Could not send the reset email. Check the address and try again.");
    }
  }
 
  async function adminDeleteUser(userId: string): Promise<void> {
    if (!user || user.role !== "admin") return;
    try {
      const userAttempts = await getDocs(query(collection(db, "attempts"), where("studentId", "==", userId)));
      await Promise.all(userAttempts.docs.map(d => deleteDoc(d.ref)));
      await deleteDoc(doc(db, "users", userId));
      setStatusMsg("User profile and attempts deleted. Remove their sign-in account in the Firebase Console (Authentication).");
    } catch {
      setErrorMsg("Could not delete the user. Try again.");
    }
  }
 // this the heart beat presence system for the admin to see who is online
    useEffect(() => {
  if (!user) {
    setQuizzes([]);
    setAttempts([]);
    setAllUsers([]);
    setPresence({});
    return;
  }

  const unsubQuizzes = onSnapshot(collection(db, "quizzes"), snap => {
    setQuizzes(snap.docs.map(d => ({ id: d.id, ...(d.data() as Omit<Quiz, "id">) })));
  });

  const attemptsQuery =
    user.role === "student"
      ? query(collection(db, "attempts"), where("studentId", "==", user.id))
      : collection(db, "attempts");

  const unsubAttempts = onSnapshot(attemptsQuery, snap => {
    setAttempts(snap.docs.map(d => ({ id: d.id, ...(d.data() as Omit<Attempt, "id">) })));
  });

  const unsubUsers =
    user.role === "admin"
      ? onSnapshot(collection(db, "users"), snap => {
          setAllUsers(snap.docs.map(d => ({ id: d.id, ...(d.data() as Omit<AppUser, "id">) })));
        })
      : () => {};

  // Presence: every signed-in user sends a heartbeat; the admin reads them for the green dots
  const presenceRef = doc(db, "presence", user.id);
  const beat = (): void => {
    setDoc(presenceRef, { lastSeen: serverTimestamp() }).catch(() => {});
  };
  beat();
  const heartbeat = setInterval(beat, 60000);

  const unsubPresence =
    user.role === "admin"
      ? onSnapshot(collection(db, "presence"), snap => {
          const next: Record<string, number> = {};
          snap.docs.forEach(d => {
            const ts = d.data().lastSeen as { toMillis: () => number } | null | undefined;
            if (ts) next[d.id] = ts.toMillis();
          });
          setPresence(next);
        })
      : () => {};

  return () => {
    unsubQuizzes();
    unsubAttempts();
    unsubUsers();
    unsubPresence();
    clearInterval(heartbeat);
    deleteDoc(presenceRef).catch(() => {});
  };
}, [user]);
 
   async function adminApproveTeacher(userId: string): Promise<void> {
    if (!user || user.role !== "admin") return;
    try {
      await updateDoc(doc(db, "users", userId), { approved: true });
      setStatusMsg("Teacher approved.");
    } catch {
      setErrorMsg("Could not approve the teacher. Try again.");
    }
  }
  async function adminResetAttempt(attemptId: string): Promise<void> {
    if (!user || user.role !== "admin") return;
    try {
      await deleteDoc(doc(db, "attempts", attemptId));
      setStatusMsg("Attempt reset.");
    } catch {
      setErrorMsg("Could not reset the attempt. Try again.");
    }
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
 
        {!user && !authLoading && (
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
                  One-Time {rolePortal === "teacher" ? "Teacher" : "Student"} Registration
                </button>
              </div>
            )}

            <form
              onSubmit={mode === "register" && rolePortal !== "admin" ? handleRegister : handleLogin}
              className="space-y-4"
            >
              {mode === "register" && rolePortal !== "admin" && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
                    {/* CHANGE 29: Added maxLength to text input */}
                    <input
                      value={fullName}
                      onChange={e => setFullName(e.target.value)}
                      required
                      maxLength={100}
                      className="w-full border rounded-lg px-3 py-2 text-sm"
                      placeholder={rolePortal === "teacher" ? "Teacher full name" : "Student full name"}
                    />
                  </div>
                  {rolePortal === "student" && (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">Register Number</label>
                          <input
                            value={regNo}
                            onChange={e => setRegNo(e.target.value)}
                            required
                            maxLength={32}
                            className="w-full border rounded-lg px-3 py-2 text-sm"
                            placeholder="e.g. U18KC26S001"
                          />
                        </div>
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
                    </>
                  )}
                </>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
                <input
                  type={rolePortal === "admin" ? "text" : "email"}
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  maxLength={120}
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                  placeholder="user@example.com"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Password</label>
                <div className="relative">
                  {/* CHANGE 30: Added minLength={6} and maxLength={128} to password input */}
                  <input
                    type={showPass ? "text" : "password"}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    minLength={6}
                    maxLength={128}
                    className="w-full border rounded-lg px-3 py-2 text-sm pr-10"
                    placeholder="Password (min 6 characters)"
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

            {/* CHANGE 31: Removed "Instant 1-Click Demo Access" buttons and Admin OTP recovery box (with visible recovery email) */}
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
                  Assigned subset: {activeSession.attemptData.assignedQuestionIds.length} questions • Active in this round: {activeSession.questions.length}
                </p>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1.5 font-mono font-bold text-rose-700 bg-rose-50 px-3 py-1.5 rounded-lg">
                  <Clock className="w-4 h-4" /> {formatDuration(timeLeft)}
                </div>
                {/* CHANGE 32: Labeled tab-switch counter as informational */}
                <div className="text-xs text-slate-500">
                  Tab switches (info): <strong>{tabSwitches}</strong>
                </div>
              </div>
            </div>
 
            <div className="space-y-6">
              {activeSession.questions.map((q, qIdx) => (
                <div key={q.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <span className="text-xs font-semibold text-slate-500">
                    Question {qIdx + 1} • {q.difficulty}
                  </span>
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
                disabled={submitting}
                onClick={() => void submitCurrentRound(false)}
                className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-semibold px-6 py-2.5 rounded-xl text-sm"
              >
                {submitting ? "Submitting..." : `Submit Round ${activeSession.roundNum}`}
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
                  Reg No: {user.regNo || "N/A"} • {user.semester || "N/A"} • {user.academicYear || "N/A"}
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
                  const bankSize = quiz.questions.length;
                  const perStudent =
                    myAttempt?.assignedQuestionIds.length || Math.min(bankSize, quiz.questionsPerStudent || bankSize);
 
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
                          Topic: {quiz.topic} • <strong>{perStudent}</strong> random questions (from {bankSize}-Q bank)
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void startOrResumeQuiz(quiz)}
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
            <form onSubmit={handleAddDraftQuestion} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h2 className="text-lg font-bold">Verified Question Bank (Teacher Authored)</h2>
 
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* CHANGE 33: Added maxLength to quiz title and topic inputs */}
                <input
                  value={quizTitle}
                  onChange={e => setQuizTitle(e.target.value)}
                  maxLength={120}
                  placeholder="Quiz Title (e.g. Chemical Kinetics)"
                  className="border rounded-lg px-3 py-2 text-sm"
                />
                <input
                  value={quizTopic}
                  onChange={e => setQuizTopic(e.target.value)}
                  maxLength={120}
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
 
              <div className="space-y-3 pt-2 border-t">
                <input
                  value={draftQuestion}
                  onChange={e => setDraftQuestion(e.target.value)}
                  maxLength={500}
                  placeholder="Question text"
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {draftOptions.map((opt, idx) => (
                    <input
                      key={idx}
                      value={opt}
                      maxLength={200}
                      onChange={e => {
                        const next: [string, string, string, string] = [...draftOptions];
                        next[idx] = e.target.value;
                        setDraftOptions(next);
                      }}
                      placeholder={`Option ${idx + 1}`}
                      className="border rounded-lg px-3 py-2 text-sm"
                    />
                  ))}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Correct Option</label>
                    <select
                      value={draftCorrectIndex}
                      onChange={e => setDraftCorrectIndex(Number(e.target.value))}
                      className="w-full border rounded-lg px-3 py-2 text-sm"
                    >
                      {[0, 1, 2, 3].map(i => (
                        <option key={i} value={i}>
                          Option {i + 1}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Difficulty</label>
                    <select
                      value={draftDifficulty}
                      onChange={e => setDraftDifficulty(e.target.value as "Easy" | "Moderate" | "Difficult")}
                      className="w-full border rounded-lg px-3 py-2 text-sm"
                    >
                      <option value="Easy">Easy</option>
                      <option value="Moderate">Moderate</option>
                      <option value="Difficult">Difficult</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Random Qs / Student</label>
                    <input
                      type="number"
                      min={1}
                      max={Math.max(1, verifiedCount || 50)}
                      value={questionsPerStudent}
                      onChange={e => setQuestionsPerStudent(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full border rounded-lg px-3 py-2 text-sm font-semibold text-indigo-900"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="bg-indigo-700 hover:bg-indigo-800 text-white font-semibold px-4 py-2 rounded-xl text-sm"
                >
                  Add Question to Bank
                </button>
              </div>
 
              {verifiedBank.length > 0 && (
                <div className="space-y-3 pt-4 border-t">
                  <p className="text-sm font-bold">
                    Teacher Verification Bank: {verifiedCount} Verified / {verifiedBank.length} Total
                  </p>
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
                              #{i + 1} • {q.difficulty} • {q.verified ? "Verified" : "Unverified"}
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
                        {/* CHANGE 34: Added maxLength to editable bank question input */}
                        <input
                          value={q.question}
                          maxLength={500}
                          onChange={e => updateBankQuestionText(q.id, e.target.value)}
                          className="w-full bg-white border rounded-lg px-2.5 py-1.5 text-sm font-medium"
                        />
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => void handlePublishQuiz()}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-5 py-2.5 rounded-xl text-sm inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" /> Publish Verified Bank Quiz
                  </button>
                </div>
              )}
            </form>
 
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
              <h3 className="font-bold text-base">Department Quizzes</h3>
              {quizzes.map(q => (
                <div
                  key={q.id}
                  className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border text-sm"
                >
                  <div>
                    <span className="font-semibold">{q.title}</span>{" "}
                    <span className="text-xs text-slate-500">
                      ({q.semester} • {Math.min(q.questions.length, q.questionsPerStudent)} random of {q.questions.length} Qs)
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
                      onClick={() => deleteQuiz(q)}
                      className="text-rose-600 hover:bg-rose-50 p-1.5 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
 
            {quizzes.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-indigo-600" />
                    <h3 className="font-bold text-base">Round-1 Miss Analytics</h3>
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
            <h3 className="font-bold text-base">Registered Users</h3>
            {(["student", "teacher"] as const).map(role => (
              <details key={role} className="border border-slate-200 rounded-xl px-4 py-2">
                <summary className="cursor-pointer font-semibold text-sm py-1">
                  {role === "student" ? "Students" : "Teachers"} ({allUsers.filter(u => u.role === role).length})
                </summary>
                <div className="divide-y text-sm">
                  {allUsers
                    .filter(u => u.role === role)
                    .sort((a, b) => Number(presence[b.id] > Date.now() - 150000) - Number(presence[a.id] > Date.now() - 150000))
                    .map(u => (
                      <div key={u.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          {presence[u.id] > Date.now() - 150000 && (
                            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 mr-2" title="Online" />
                          )}
                          <span className="font-semibold">{u.name}</span>
                          {u.regNo && <span className="text-xs text-slate-500 ml-2">{u.regNo}</span>}
                                                    {u.role === "teacher" && u.approved !== true && (
                            <span className="text-xs text-amber-600 ml-2">Pending approval</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                        {u.role === "teacher" && u.approved !== true && (
                          <button
                            type="button"
                            onClick={() => void adminApproveTeacher(u.id)}
                            className="text-xs bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-lg font-medium"
                          >
                            Approve
                          </button>
                        )}
                          <button
                            type="button"
                            onClick={() => void adminResetPassword(u)}
                            className="text-xs bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-lg font-medium"
                          >
                            Send Reset Email
                          </button>
                          <button
                            type="button"
                            onClick={() => void adminDeleteUser(u.id)}
                            className="text-xs bg-rose-50 text-rose-700 px-2.5 py-1 rounded-lg font-medium"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </details>
            ))}
          </div>
        )}
 
        {user && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-500" />
                <h3 className="font-bold text-base">Ranked Leaderboard (Score → Fewest Rounds → Shortest Time)</h3>
              </div>
              {/* NOTE: UI hiding is convenience only — enforce teacher/admin access on Firestore / Cloud Function endpoints */}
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
                      <td className="py-2 px-3">{a.studentName}</td>
                      <td className="py-2 px-3">{a.quizTitle}</td>
                      <td className="py-2 px-3">{a.assignedQuestionIds.length || "-"}</td>
                      <td className="py-2 px-3 font-semibold text-indigo-700">{(a.score || 0).toFixed(2)}</td>
                      <td className="py-2 px-3">{a.roundsUsed || 0}</td>
                      <td className="py-2 px-3">{formatDuration(a.totalTimeSec)}</td>
                      {user.role === "admin" && (
                        <td className="py-2 px-3">
                          <button
                            type="button"
                            onClick={() => void adminResetAttempt(a.id)}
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