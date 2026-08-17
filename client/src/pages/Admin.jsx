import { useState } from "react";

const API_URL = import.meta.env.VITE_API_URL;
export default function Admin() {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");

  const [token, setToken] = useState("");
  const [leads, setLeads] = useState([]);
  const [config, setConfig] = useState(null);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function handleLogin(e) {
    e.preventDefault();

    try {
      setError("");
      setMessage("");
      setLoading(true);

      const response = await fetch(
        `${API_URL}/api/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Login failed"
        );
      }

      setToken(data.token);

      await loadDashboard(data.token);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadDashboard(authToken) {
    try {
      setError("");

      const headers = {
        Authorization: `Bearer ${authToken}`,
      };

      const [leadsResponse, configResponse] =
        await Promise.all([
          fetch(`${API_URL}/api/admin/leads`, {
            headers,
          }),

          fetch(`${API_URL}/api/admin/config`, {
            headers,
          }),
        ]);

      const leadsData = await leadsResponse.json();
      const configData = await configResponse.json();

      if (!leadsResponse.ok) {
        throw new Error(
          leadsData.message ||
            "Failed to load leads"
        );
      }

      if (!configResponse.ok) {
        throw new Error(
          configData.message ||
            "Failed to load configuration"
        );
      }

      setLeads(leadsData.leads || []);
      setConfig(configData.config);
    } catch (err) {
      setError(err.message);
    }
  }

  function updateModifier(field, value) {
    setConfig((previous) => ({
      ...previous,
      modifiers: {
        ...previous.modifiers,
        [field]: Number(value),
      },
    }));
  }

  function updateMaterialRate(index, value) {
    setConfig((previous) => {
      const questions = [...previous.questions];

      const materialQuestionIndex =
        questions.findIndex(
          (question) =>
            question.key === "material"
        );

      if (materialQuestionIndex === -1) {
        return previous;
      }

      const materialQuestion = {
        ...questions[materialQuestionIndex],
      };

      materialQuestion.options = [
        ...materialQuestion.options,
      ];

      materialQuestion.options[index] = {
        ...materialQuestion.options[index],
        rate_per_sqft: Number(value),
      };

      questions[materialQuestionIndex] =
        materialQuestion;

      return {
        ...previous,
        questions,
      };
    });
  }

  async function saveConfiguration() {
    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await fetch(
        `${API_URL}/api/admin/config`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            business: config.business,
            questions: config.questions,
            modifiers: config.modifiers,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to update configuration"
        );
      }

      setConfig(data.config);

      setMessage(
        `Configuration saved successfully. New version: ${data.config_version}`
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (!token) {
    return (
      <div>
        <h1>Admin Login</h1>

        <form onSubmit={handleLogin}>
          <div>
            <label>Username</label>

            <input
              value={username}
              onChange={(e) =>
                setUsername(e.target.value)
              }
              required
            />
          </div>

          <div>
            <label>Password</label>

            <input
              type="password"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Logging in..."
              : "Login"}
          </button>
        </form>

        {error && <p>{error}</p>}
      </div>
    );
  }

  const materialQuestion =
    config?.questions?.find(
      (question) =>
        question.key === "material"
    );

  return (
    <div>
      <h1>Admin Dashboard</h1>

      <button
        onClick={() => loadDashboard(token)}
      >
        Refresh Leads
      </button>

      {error && (
        <p style={{ color: "red" }}>
          {error}
        </p>
      )}

      {message && (
        <p style={{ color: "green" }}>
          {message}
        </p>
      )}

      <hr />

      <h2>Configuration</h2>

      {config && (
        <div>
          <p>
            <strong>Business:</strong>{" "}
            {config.business?.name}
          </p>

          <p>
            <strong>Region:</strong>{" "}
            {config.business?.region}
          </p>

          <p>
            <strong>Currency:</strong>{" "}
            {config.business?.currency}
          </p>

          <p>
            <strong>Config Version:</strong>{" "}
            {config.config_version}
          </p>

          <h3>Modifiers</h3>

          <div>
            <label>
              Waste Factor:{" "}
            </label>

            <input
              type="number"
              step="0.01"
              value={
                config.modifiers
                  ?.waste_factor ?? ""
              }
              onChange={(e) =>
                updateModifier(
                  "waste_factor",
                  e.target.value
                )
              }
            />
          </div>

          <br />

          <div>
            <label>
              Permit Flat Fee:{" "}
            </label>

            <input
              type="number"
              value={
                config.modifiers
                  ?.permit_flat_fee ?? ""
              }
              onChange={(e) =>
                updateModifier(
                  "permit_flat_fee",
                  e.target.value
                )
              }
            />
          </div>

          <br />

          <div>
            <label>
              Range Spread (%):{" "}
            </label>

            <input
              type="number"
              step="0.01"
              value={
                config.modifiers
                  ?.range_spread_pct ?? ""
              }
              onChange={(e) =>
                updateModifier(
                  "range_spread_pct",
                  e.target.value
                )
              }
            />
          </div>

          <h3>Material Prices</h3>

          {materialQuestion?.options?.map(
            (option, index) => (
              <div key={option.value}>
                <label>
                  {option.label}:{" "}
                </label>

                <input
                  type="number"
                  step="0.01"
                  value={
                    option.rate_per_sqft
                  }
                  onChange={(e) =>
                    updateMaterialRate(
                      index,
                      e.target.value
                    )
                  }
                />

                <span>
                  {" "}
                  USD / sq ft
                </span>

                <br />
                <br />
              </div>
            )
          )}

          <button
            onClick={saveConfiguration}
            disabled={saving}
          >
            {saving
              ? "Saving..."
              : "Save Configuration"}
          </button>
        </div>
      )}

      <hr />

      <h2>Customer Leads</h2>

      {leads.length === 0 ? (
        <p>No leads found.</p>
      ) : (
        <table
          border="1"
          cellPadding="10"
        >
          <thead>
            <tr>
              <th>Name</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Estimate Low</th>
              <th>Estimate High</th>
              <th>Config Version</th>
            </tr>
          </thead>

          <tbody>
            {leads.map((lead) => (
              <tr key={lead._id}>
                <td>{lead.name}</td>

                <td>{lead.phone}</td>

                <td>{lead.email}</td>

                <td>
                  $
                  {Number(
                    lead.estimate_low
                  ).toLocaleString()}
                </td>

                <td>
                  $
                  {Number(
                    lead.estimate_high
                  ).toLocaleString()}
                </td>

                <td>
                  {lead.config_version}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}