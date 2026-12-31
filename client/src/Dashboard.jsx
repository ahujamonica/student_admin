import { useState, useEffect } from "react";
import { api } from "./api";

const emptyForm = { firstName: "", lastName: "", age: "" };

export default function Dashboard({ onLogout }) {
  const [students, setStudents] = useState([]);
  const [showPopup, setShowPopup] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [selectedId, setSelectedId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/students")
      .then(setStudents)
      .catch((err) => setError(err.message));
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function openAdd() {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setShowPopup(true);
  }

  function openEdit(s) {
    setEditingId(s.id);
    setForm({ firstName: s.first_name, lastName: s.last_name, age: s.age });
    setError("");
    setShowPopup(true);
  }

  function closePopup() {
    setShowPopup(false);
    setError("");
  }

  async function saveStudent(e) {
    e.preventDefault(); // no page reload
    try {
      if (editingId) {
        const updated = await api(`/students/${editingId}`, "PUT", form);
        setStudents(students.map((s) => (s.id === editingId ? updated : s)));
      } else {
        const added = await api("/students", "POST", form);
        setStudents([...students, added]);
      }
      closePopup();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteStudent(s) {
    if (!window.confirm(`Delete ${s.first_name} ${s.last_name}?`)) return;
    try {
      await api(`/students/${s.id}`, "DELETE");
      setStudents(students.filter((item) => item.id !== s.id));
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
      <button onClick={openAdd}>Add student</button>
      {error && !showPopup && <p className="error">{error}</p>}

      <table>
        <thead>
          <tr>
            <th>No.</th>
            <th>First name</th>
            <th>Last name</th>
            <th>Age</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {students.map((s, index) => (
            <tr
              key={s.id}
              className={selectedId === s.id ? "selected" : ""}
              onClick={() => setSelectedId(s.id)}
            >
              <td>ID{index + 1}</td>
              <td>
                <span className="avatar">{s.initials}</span>
                {s.first_name}
              </td>
              <td>{s.last_name}</td>
              <td>{s.age}</td>
              <td className="actions">
                {selectedId === s.id && (
                  <>
                    <button onClick={() => openEdit(s)}>Edit</button>
                    <button className="delete" onClick={() => deleteStudent(s)}>
                      Delete
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {students.length === 0 && <p>No students yet.</p>}

      {showPopup && (
        <div className="overlay">
          <form className="box" onSubmit={saveStudent}>
            <h3>{editingId ? "Edit student" : "Add student"}</h3>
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
            <button type="submit">{editingId ? "Save" : "Submit"}</button>
            <button type="button" className="link" onClick={closePopup}>
              Cancel
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
