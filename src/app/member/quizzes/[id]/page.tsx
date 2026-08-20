"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

type Quiz = {
  id: string;
  title: string;
  description: string | null;
  passingScore: number;
  duration: number | null;
  course: { id: string; title: string; slug: string } | null;
  questions: {
    id: string;
    question: string;
    type: string;
    points: number;
    order: number;
    answers: { id: string; answer: string }[];
  }[];
};

export default function QuizPage({ params }: PageProps<"/member/quizzes/[id]">) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(true);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    async function loadQuiz() {
      const { id } = await params;
      try {
        const res = await fetch(`/api/quizzes/${id}`);
        if (!res.ok) throw new Error("Quiz non trouvé");
        const data = await res.json();
        setQuiz(data.quiz);

        // Démarrer la tentative
        const startRes = await fetch(`/api/quizzes/${id}/start`, {
          method: "POST",
        });
        if (startRes.ok) {
          const startData = await startRes.json();
          setAttemptId(startData.attempt.id);
        }
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }

    if (status === "authenticated") loadQuiz();
  }, [status, params, router]);

  async function handleSubmit() {
    if (!quiz || !attemptId) return;
    setSubmitting(true);
    setError("");

    try {
      const answersArray = Object.entries(answers).map(([questionId, answerId]) => ({
        questionId,
        answerId,
      }));

      const res = await fetch(`/api/quizzes/${quiz.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attemptId, answers: answersArray }),
      });

      if (!res.ok) throw new Error("Erreur lors de la soumission");
      const data = await res.json();
      setResult(data.result);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3" />
          <div className="h-4 bg-gray-200 rounded w-2/3" />
          <div className="h-64 bg-gray-200 rounded" />
        </div>
      </div>
    );
  }

  if (error && !quiz) {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <div className="bg-red-50 text-red-600 p-4 rounded-lg">{error}</div>
      </div>
    );
  }

  if (!quiz) return null;

  // Afficher les résultats
  if (result) {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <div className="bg-white rounded-xl border p-8 text-center">
          <h1 className="text-3xl font-bold mb-4">Résultats</h1>
          <div className={`text-6xl font-bold mb-4 ${result.passed ? "text-green-600" : "text-red-600"}`}>
            {result.percentage}%
          </div>
          <p className="text-lg mb-2">
            Score : {result.score} / {result.totalPoints}
          </p>
          <p className={`text-lg font-medium mb-6 ${result.passed ? "text-green-600" : "text-red-600"}`}>
            {result.passed ? "Félicitations, vous avez réussi !" : "Désolé, vous n'avez pas atteint le score minimum."}
          </p>
          <p className="text-gray-500 mb-6">
            Score minimum requis : {result.passingScore}%
          </p>
          <button
            onClick={() => router.push("/member/results")}
            className="bg-grenat-600 text-white px-6 py-2 rounded-lg hover:bg-grenat-700"
          >
            Voir mes résultats
          </button>
        </div>
      </div>
    );
  }

  const question = quiz.questions[currentQuestion];
  const totalQuestions = quiz.questions.length;

  return (
    <div className="max-w-3xl mx-auto p-6">
      {/* En-tête */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold">{quiz.title}</h1>
        {quiz.course && (
          <p className="text-gray-500 text-sm">
            Formation : {quiz.course.title}
          </p>
        )}
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">{error}</div>
      )}

      {/* Progression */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-gray-500 mb-1">
          <span>Question {currentQuestion + 1} / {totalQuestions}</span>
          <span>{question.points} point{question.points > 1 ? "s" : ""}</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-grenat-600 h-2 rounded-full transition-all"
            style={{ width: `${((currentQuestion + 1) / totalQuestions) * 100}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="bg-white rounded-xl border p-6 mb-6">
        <h2 className="text-lg font-medium mb-4">{question.question}</h2>
        <div className="space-y-3">
          {question.answers.map((answer) => (
            <label
              key={answer.id}
              className={`flex items-center p-4 border rounded-lg cursor-pointer transition ${
                answers[question.id] === answer.id
                  ? "border-grenat-500 bg-grenat-50"
                  : "border-gray-200 hover:bg-gray-50"
              }`}
            >
              <input
                type="radio"
                name={question.id}
                value={answer.id}
                checked={answers[question.id] === answer.id}
                onChange={() => setAnswers({ ...answers, [question.id]: answer.id })}
                className="mr-3"
              />
              {answer.answer}
            </label>
          ))}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
          disabled={currentQuestion === 0}
          className="px-4 py-2 text-gray-600 disabled:opacity-50"
        >
          &larr; Précédent
        </button>

        {currentQuestion < totalQuestions - 1 ? (
          <button
            onClick={() => setCurrentQuestion(currentQuestion + 1)}
            className="bg-grenat-600 text-white px-6 py-2 rounded-lg hover:bg-grenat-700"
          >
            Suivant &rarr;
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={submitting || Object.keys(answers).length < totalQuestions}
            className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
          >
            {submitting ? "Soumission..." : "Soumettre le quiz"}
          </button>
        )}
      </div>
    </div>
  );
}
