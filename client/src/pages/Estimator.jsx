import { useEffect, useState } from "react";
import QuestionField from "../components/dynamic/QuestionField";
import {
  getConfig,
  createEstimate,
} from "../services/api";

export default function Estimator() {
  const [config, setConfig] = useState(null);
  const [answers, setAnswers] = useState({});
  const [contact, setContact] = useState({
    name: "",
    phone: "",
    email: "",
  });

  const [estimate, setEstimate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadConfig() {
      try {
        const data = await getConfig();
        setConfig(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadConfig();
  }, []);

  function handleAnswerChange(key, value) {
    setAnswers((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function handleContactChange(e) {
    setContact({
      ...contact,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      setError("");

      const result = await createEstimate({
        name: contact.name,
        phone: contact.phone,
        email: contact.email,
        answers,
      });

      setEstimate(result.estimate);
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return <h2>Loading estimator...</h2>;
  }

  if (error && !config) {
    return <h2>{error}</h2>;
  }

  return (
    <div>
      <h1>{config.business.name}</h1>

      <p>{config.business.region}</p>

      <form onSubmit={handleSubmit}>
        <h2>Roof Information</h2>

        {config.questions.map((question) => (
          <QuestionField
            key={question.key}
            question={question}
            value={answers[question.key]}
            onChange={handleAnswerChange}
          />
        ))}

        <h2>Contact Information</h2>

        <input
          name="name"
          placeholder="Name"
          value={contact.name}
          onChange={handleContactChange}
          required
        />

        <input
          name="phone"
          placeholder="Phone"
          value={contact.phone}
          onChange={handleContactChange}
          required
        />

        <input
          name="email"
          type="email"
          placeholder="Email"
          value={contact.email}
          onChange={handleContactChange}
          required
        />

        <button type="submit">
          Get Estimate
        </button>
      </form>

      {error && <p>{error}</p>}

      {estimate && (
        <div>
          <h2>Your Estimated Cost</h2>

          <p>
            {config.business.currency}{" "}
            {estimate.low.toLocaleString()}
            {" - "}
            {estimate.high.toLocaleString()}
          </p>
        </div>
      )}
    </div>
  );
}