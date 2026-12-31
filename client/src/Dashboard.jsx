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
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [jump, setJump] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let ignore = false; // skips old replies while you're still typing
    api(`/students?page=${page}&search=${encodeURIComponent(search)}`)
      .then((data) => {
        if (ignore) return;
        setStudents(data.students);
        setTotalPages(data.totalPages);
        setPage(data.page);
        setSelectedId(null);
      })
      .catch((err) => setError(err.message));
    return () => {
      ignore = true;
    };
  }, [page, search, refresh]);

  function jumpToPage(e) {
    e.preventDefault();
    const number = parseInt(jump);
    if (number) setPage(Math.min(Math.max(number, 1), totalPages));
    setJump("");
  }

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
        await api(`/students/${editingId}`, "PUT", form);
      } else {
        await api("/students", "POST", form);
        setSearch("");
        setPage(100000); // the server turns this into the last page
      }
      setRefresh((n) => n + 1);
      closePopup();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteStudent(s) {
    if (!window.confirm(`Delete ${s.first_name} ${s.last_name}?`)) return;
    try {
      await api(`/students/${s.id}`, "DELETE");
      setRefresh((n) => n + 1);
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
      <div className="top">
        <input
          placeholder="Search students"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <button onClick={openAdd}>Add student</button>
      </div>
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
          {students.map((s) => (
            <tr
              key={s.id}
              className={selectedId === s.id ? "selected" : ""}
              onClick={() => setSelectedId(s.id)}
            >
              <td>ID{s.serial_no}</td>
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
      {students.length === 0 && <p>No students found!</p>}
      <div className="pages">
        <button disabled={page <= 1} onClick={() => setPage(page - 1)}>
          ←
        </button>
        <span>
          Page {Math.min(page, totalPages)} of {totalPages}
        </span>
        <button disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
          →
        </button>
        <form onSubmit={jumpToPage}>
          <input
            placeholder="Page"
            value={jump}
            onChange={(e) => setJump(e.target.value)}
          />
          <button type="submit">Go</button>
        </form>
      </div>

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
