import { useState, useEffect } from "react";
import { api } from "./api";

const emptyForm = { firstName: "", lastName: "", age: "" };

export default function Dashboard({ onLogout }) {
  const [students, setStudents] = useState([]);
  const [showPopup, setShowPopup] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/students")
      .then(setStudents)
      .catch((err) => setError(err.message));
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function closePopup() {
    setShowPopup(false);
    setForm(emptyForm);
    setError("");
  }

  async function addStudent(e) {
    e.preventDefault(); // no page reload
    try {
      const student = await api("/students", "POST", form);
      setStudents([...students, student]);
      closePopup();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="dashboard">
      <div className="top">
        <h2>Student dashboard</h2>
        <button onClick={onLogout}>Log out</button>
      </div>
      <button onClick={() => setShowPopup(true)}>Add student</button>
      {error && !showPopup && <p className="error">{error}</p>}

      <table>
        <thead>
          <tr>
            <th>No.</th>
            <th>Initials</th>
            <th>First name</th>
            <th>Last name</th>
            <th>Age</th>
          </tr>
        </thead>
        <tbody>
          {students.map((s, index) => (
            <tr key={s.id}>
              <td>ID{index + 1}</td>
              <td>{s.initials}</td>
              <td>{s.first_name}</td>
              <td>{s.last_name}</td>
              <td>{s.age}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {students.length === 0 && <p>No students yet.</p>}

      {showPopup && (
        <div className="overlay">
          <form className="box" onSubmit={addStudent}>
            <h3>Add student</h3>
            <input
              name="firstName"
              placeholder="First name"
              value={form.firstName}
              onChange={handleChange}
              required
            />
            <input
              name="lastName"
              placeholder="Last name"
              value={form.lastName}
              onChange={handleChange}
              required
            />
            <input
              name="age"
              type="number"
              min="1"
              max="120"
              placeholder="Age"
              value={form.age}
              onChange={handleChange}
              required
            />
            {error && <p className="error">{error}</p>}
            <button type="submit">Submit</button>
            <button type="button" className="link" onClick={closePopup}>
              Cancel
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
