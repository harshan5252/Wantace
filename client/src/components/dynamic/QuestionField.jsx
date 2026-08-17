export default function QuestionField({
  question,
  value,
  onChange,
}) {
  if (!question.active) {
    return null;
  }

  if (question.type === "number") {
    return (
      <div>
        <label>
          {question.label}
          {question.unit && ` (${question.unit})`}
        </label>

        <input
          type="number"
          min={question.min}
          max={question.max}
          value={value ?? ""}
          onChange={(e) =>
            onChange(question.key, Number(e.target.value))
          }
          required={question.required}
        />
      </div>
    );
  }

  if (question.type === "select") {
    return (
      <div>
        <label>{question.label}</label>

        {question.options.map((option) => (
          <label key={option.value}>
            <input
              type="radio"
              name={question.key}
              value={option.value}
              checked={value === option.value}
              onChange={() =>
                onChange(question.key, option.value)
              }
            />

            {option.label}
          </label>
        ))}
      </div>
    );
  }

  return null;
}