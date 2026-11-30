
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';

import {
  setUser,
  setPatients,
  setBills,
  logout
} from './store';

const API = 'http://localhost:3000';

export default function App() {
  const dispatch = useDispatch();

  const { user, patients, bills } = useSelector(
    state => state.app
  );

  const [page, setPage] = useState('Dashboard');
  const [isRegister, setIsRegister] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  const [search, setSearch] = useState('');
  const [gender, setGender] = useState('All');

  const [patient, setPatient] = useState({
    fullName: '',
    age: '',
    gender: 'Male',
    phone: '',
    email: '',
    address: ''
  });

  const [bill, setBill] = useState({
    patientId: '',
    amount: '',
    description: '',
    dueDate: ''
  });

  // Load patients and bills
  async function loadData() {
    try {
      const [patientResponse, billResponse] = await Promise.all([
        axios.get(`${API}/patients`),
        axios.get(`${API}/bills`)
      ]);

      dispatch(setPatients(patientResponse.data));
      dispatch(setBills(billResponse.data));
    } catch (error) {
      setMessage(
        error.response?.data?.message || 'Unable to load data'
      );
    }
  }

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  // Login and registration
  async function authenticate(e) {
    e.preventDefault();
    setMessage('');

    try {
      const endpoint = isRegister
        ? '/auth/register'
        : '/auth/login';

      const body = isRegister
        ? { name, email, password }
        : { email, password };

      const response = await axios.post(API + endpoint, body);

      const data = response.data;

      const token =
        data.access_token ||
        data.accessToken ||
        data.token;

      if (token) {
        localStorage.setItem('token', token);
      }

      dispatch(
        setUser(data.user || {
          name: name || email,
          email
        })
      );

      setMessage('Welcome to CarePoint!');
    } catch (error) {
      setMessage(
        error.response?.data?.message || 'Authentication failed'
      );
    }
  }

  // Add patient
  async function addPatient(e) {
    e.preventDefault();

    try {
      await axios.post(`${API}/patients`, {
        ...patient,
        age: Number(patient.age)
      });

      setPatient({
        fullName: '',
        age: '',
        gender: 'Male',
        phone: '',
        email: '',
        address: ''
      });

      setMessage('Patient added successfully!');
      setPage('Patients');
      await loadData();
    } catch (error) {
      setMessage(
        error.response?.data?.message || 'Unable to add patient'
      );
    }
  }

  // Edit patient
  async function editPatient(p) {
    const fullName = window.prompt('Patient name:', p.fullName);
    if (fullName === null) return;

    const age = window.prompt('Patient age:', p.age);
    if (age === null) return;

    const gender = window.prompt('Gender:', p.gender);
    if (gender === null) return;

    const phone = window.prompt('Phone:', p.phone);
    if (phone === null) return;

    const email = window.prompt('Email:', p.email || '');
    if (email === null) return;

    const address = window.prompt('Address:', p.address || '');
    if (address === null) return;

    try {
      await axios.put(`${API}/patients/${p.id}`, {
        fullName,
        age: Number(age),
        gender,
        phone,
        email,
        address
      });

      setMessage('Patient updated successfully!');
      await loadData();
    } catch (error) {
      setMessage(
        error.response?.data?.message || 'Patient update failed'
      );
    }
  }

  // Delete patient
  async function deletePatient(id) {
    if (!window.confirm('Are you sure you want to delete this patient?')) {
      return;
    }

    try {
      await axios.delete(`${API}/patients/${id}`);

      setMessage('Patient deleted successfully!');
      await loadData();
    } catch (error) {
      setMessage(
        error.response?.data?.message || 'Patient deletion failed'
      );
    }
  }

  // Create bill
  async function addBill(e) {
    e.preventDefault();

    try {
      await axios.post(`${API}/bills`, {
        ...bill,
        patientId: Number(bill.patientId),
        amount: Number(bill.amount)
      });

      setBill({
        patientId: '',
        amount: '',
        description: '',
        dueDate: ''
      });

      setMessage('Bill created successfully!');
      setPage('Bills');
      await loadData();
    } catch (error) {
      setMessage(
        error.response?.data?.message || 'Unable to create bill'
      );
    }
  }

  // Update bill status
  async function updateBill(id, status) {
    try {
      await axios.put(`${API}/bills/${id}`, { status });

      setMessage(`Bill status updated to ${status}`);
      await loadData();
    } catch (error) {
      setMessage(
        error.response?.data?.message || 'Bill update failed'
      );
    }
  }

  // Delete bill
  async function deleteBill(id) {
    if (!window.confirm('Are you sure you want to delete this bill?')) {
      return;
    }

    try {
      await axios.delete(`${API}/bills/${id}`);

      setMessage('Bill deleted successfully!');
      await loadData();
    } catch (error) {
      setMessage(
        error.response?.data?.message || 'Bill deletion failed'
      );
    }
  }

  // Logout
  function signOut() {
    localStorage.removeItem('token');
    dispatch(logout());
    setPage('Dashboard');
    setMessage('');
  }

  // Dashboard calculations
  const paidAmount = bills
    .filter(b => b.status === 'Paid')
    .reduce((sum, b) => sum + Number(b.amount), 0);

  const pendingAmount = bills
    .filter(b => b.status === 'Pending')
    .reduce((sum, b) => sum + Number(b.amount), 0);

  // Login screen
  if (!user) {
    return (
      <div className="login-page">
        <form className="login-card" onSubmit={authenticate}>
          <div className="brand-icon">✚</div>

          <h1>CarePoint</h1>
          <p>Patient Management System</p>

          {isRegister && (
            <input
              placeholder="Full Name"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          )}

          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            minLength="6"
          />

          <button className="primary">
            {isRegister ? 'Create Account' : 'Login'}
          </button>

          {message && <p>{message}</p>}

          <button
            type="button"
            className="link"
            onClick={() => {
              setIsRegister(!isRegister);
              setMessage('');
            }}
          >
            {isRegister
              ? 'Already registered? Login'
              : 'New user? Create an account'}
          </button>
        </form>
      </div>
    );
  }

  // Main dashboard
  return (
    <div className="layout">

      <aside className="sidebar">
        <h2>✚ CarePoint</h2>

        {[
          'Dashboard',
          'Patients',
          'Bills',
          'Add Patient',
          'Create Bill'
        ].map(item => (
          <button
            key={item}
            className={page === item ? 'active' : ''}
            onClick={() => {
              setPage(item);
              setMessage('');
            }}
          >
            {item === 'Dashboard' && '▦ '}
            {item === 'Patients' && '♙ '}
            {item === 'Bills' && '▤ '}
            {item === 'Add Patient' && '+ '}
            {item === 'Create Bill' && '₹ '}
            {item}
          </button>
        ))}

        <button className="signout" onClick={signOut}>
          ↪ Logout
        </button>
      </aside>

      <main className="content">

        <header>
          <div>
            <h1>{page}</h1>
            <p>Welcome to your CarePoint management system</p>
          </div>

          <span className="user-pill">
            {user.name || user.email}
          </span>
        </header>

        {message && (
          <div className="notice">{message}</div>
        )}

        {/* DASHBOARD */}
        {page === 'Dashboard' && (
          <>
            <div className="stats">

              <div className="stat">
                <span>Total Patients</span>
                <strong>{patients.length}</strong>
              </div>

              <div className="stat">
                <span>Total Bills</span>
                <strong>{bills.length}</strong>
              </div>

              <div className="stat">
                <span>Paid Amount</span>
                <strong>₹{paidAmount.toLocaleString('en-IN')}</strong>
              </div>

              <div className="stat">
                <span>Pending Amount</span>
                <strong>₹{pendingAmount.toLocaleString('en-IN')}</strong>
              </div>

            </div>

            <h2>Recently Added Patients</h2>

            <PatientTable
              patients={patients.slice(0, 5)}
              onEdit={editPatient}
              onDelete={deletePatient}
            />

            <h2 style={{ marginTop: 30 }}>Recent Bills</h2>

            <BillTable
              bills={bills.slice(0, 5)}
              onUpdate={updateBill}
              onDelete={deleteBill}
            />
          </>
        )}

        {/* PATIENTS */}
        {page === 'Patients' && (
          <>
            <button
              className="primary small"
              onClick={() => setPage('Add Patient')}
            >
              + Add New Patient
            </button>

            <div style={{
              display: 'flex',
              gap: 12,
              marginTop: 20,
              flexWrap: 'wrap'
            }}>
              <input
                placeholder="Search patient by name..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ maxWidth: 300 }}
              />

              <select
                value={gender}
                onChange={e => setGender(e.target.value)}
                style={{ maxWidth: 180 }}
              >
                <option value="All">All Genders</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <PatientTable
              patients={patients.filter(p => {
                const matchesName = (p.fullName || '')
                  .toLowerCase()
                  .includes(search.toLowerCase());

                const matchesGender =
                  gender === 'All' || p.gender === gender;

                return matchesName && matchesGender;
              })}
              onEdit={editPatient}
              onDelete={deletePatient}
            />
          </>
        )}

        {/* ADD PATIENT */}
        {page === 'Add Patient' && (
          <form className="panel form-grid" onSubmit={addPatient}>
            <h2>Register New Patient</h2>

            <input
              placeholder="Full Name"
              value={patient.fullName}
              onChange={e => setPatient({
                ...patient,
                fullName: e.target.value
              })}
              required
            />

            <input
              type="number"
              placeholder="Age"
              min="1"
              value={patient.age}
              onChange={e => setPatient({
                ...patient,
                age: e.target.value
              })}
              required
            />

            <select
              value={patient.gender}
              onChange={e => setPatient({
                ...patient,
                gender: e.target.value
              })}
            >
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </select>

            <input
              placeholder="Phone Number"
              value={patient.phone}
              onChange={e => setPatient({
                ...patient,
                phone: e.target.value
              })}
              required
            />

            <input
              type="email"
              placeholder="Email Address"
              value={patient.email}
              onChange={e => setPatient({
                ...patient,
                email: e.target.value
              })}
              required
            />

            <input
              placeholder="Address"
              value={patient.address}
              onChange={e => setPatient({
                ...patient,
                address: e.target.value
              })}
              required
            />

            <button className="primary">
              Save Patient
            </button>
          </form>
        )}

        {/* BILLS */}
        {page === 'Bills' && (
          <BillTable
            bills={bills}
            onUpdate={updateBill}
            onDelete={deleteBill}
          />
        )}

        {/* CREATE BILL */}
        {page === 'Create Bill' && (
          <form className="panel form-grid" onSubmit={addBill}>
            <h2>Create New Bill</h2>

            <select
              value={bill.patientId}
              onChange={e => setBill({
                ...bill,
                patientId: e.target.value
              })}
              required
            >
              <option value="">Select Patient</option>

              {patients.map(p => (
                <option key={p.id} value={p.id}>
                  {p.fullName} (ID: {p.id})
                </option>
              ))}
            </select>

            <input
              type="number"
              min="1"
              placeholder="Bill Amount"
              value={bill.amount}
              onChange={e => setBill({
                ...bill,
                amount: e.target.value
              })}
              required
            />

            <input
              placeholder="Bill Description"
              value={bill.description}
              onChange={e => setBill({
                ...bill,
                description: e.target.value
              })}
              required
            />

            <input
              type="date"
              value={bill.dueDate}
              onChange={e => setBill({
                ...bill,
                dueDate: e.target.value
              })}
            />

            <button className="primary">
              Create Bill
            </button>
          </form>
        )}

      </main>
    </div>
  );
}

// PATIENT TABLE
function PatientTable({ patients, onEdit, onDelete }) {
  return (
    <div className="panel table-wrap">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Patient Name</th>
            <th>Age</th>
            <th>Gender</th>
            <th>Phone</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {patients.map(p => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td>{p.fullName}</td>
              <td>{p.age}</td>
              <td>{p.gender}</td>
              <td>{p.phone}</td>
              <td>
                <button
                  className="primary small"
                  onClick={() => onEdit(p)}
                >
                  Edit
                </button>

                {' '}

                <button
                  className="danger small"
                  onClick={() => onDelete(p.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {patients.length === 0 && (
        <p>No patients found.</p>
      )}
    </div>
  );
}

// BILL TABLE
function BillTable({ bills, onUpdate, onDelete }) {
  return (
    <div className="panel table-wrap">
      <table>
        <thead>
          <tr>
            <th>Bill ID</th>
            <th>Patient</th>
            <th>Amount</th>
            <th>Description</th>
            <th>Due Date</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {bills.map(b => (
            <tr key={b.id}>
              <td>{b.id}</td>

              <td>
                {b.patient?.fullName || b.patientId}
              </td>

              <td>₹{Number(b.amount).toLocaleString('en-IN')}</td>

              <td>{b.description}</td>

              <td>{b.dueDate || '-'}</td>

              <td>
                <span className="status">
                  {b.status}
                </span>
              </td>

              <td>
                {b.status === 'Pending' && (
                  <button
                    className="primary small"
                    onClick={() => onUpdate(b.id, 'Paid')}
                  >
                    Mark Paid
                  </button>
                )}

                {' '}

                <button
                  className="danger small"
                  onClick={() => onDelete(b.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {bills.length === 0 && (
        <p>No bills found.</p>
      )}
    </div>
  );
}
