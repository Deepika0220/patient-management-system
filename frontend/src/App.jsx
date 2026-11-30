import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import { setUser, setPatients, setBills, logout } from './store';

const API = 'http://localhost:3000';
const blankPatient = { fullName: '', age: '', gender: 'Male', phone: '', email: '', address: '' };
const blankBill = { patientId: '', amount: '', description: '', dueDate: '' };
const money = n => `₹${Number(n || 0).toLocaleString('en-IN')}`;
const emailPattern = /^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?)+$/i;
const namePattern = /^[\p{L}]+(?:[ .'-][\p{L}]+)*$/u;
function validatePatientForm(p) {
  const name = p.fullName.trim();
  if (!name) return 'Patient name is required.';
  if (!namePattern.test(name)) return 'Name can contain letters, spaces, apostrophes, dots or hyphens only.';
  if (!Number.isInteger(Number(p.age)) || Number(p.age) < 1 || Number(p.age) > 120) return 'Age must be a whole number between 1 and 120.';
  if (!/^[6-9]\d{9}$/.test(p.phone)) return 'Enter a valid 10-digit Indian mobile number starting with 6, 7, 8 or 9.';
  if (p.email.trim() && !emailPattern.test(p.email.trim())) return 'Enter a valid email address, such as name@gmail.com.';
  return '';
}

export default function App() {
  const dispatch = useDispatch();
  const { user, patients, bills } = useSelector(s => s.app);
  const [page, setPage] = useState('Dashboard');
  const [register, setRegister] = useState(false);
  const [auth, setAuth] = useState({ name: '', email: '', password: '' });
  const [patient, setPatient] = useState(blankPatient);
  const [editing, setEditing] = useState(null);
  const [bill, setBill] = useState(blankBill);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState('');
  const [gender, setGender] = useState('All');
  const [billSearch, setBillSearch] = useState('');
  const [billStatus, setBillStatus] = useState('All');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [payment, setPayment] = useState(null);

  function notify(text, type = 'success') {
    setMessage(text); setMessageType(type);
    window.setTimeout(() => setMessage(''), 4000);
  }

  async function loadData() {
    try {
      const [p, b] = await Promise.all([axios.get(`${API}/patients`), axios.get(`${API}/bills`)]);
      dispatch(setPatients(Array.isArray(p.data) ? p.data : []));
      dispatch(setBills(Array.isArray(b.data) ? b.data : []));
    } catch (e) { notify(e.response?.data?.message || 'Cannot load records. Check the backend.', 'error'); }
  }
  useEffect(() => { if (user) loadData(); }, [user]);

  async function authenticate(e) {
    e.preventDefault();
    const cleanEmail = auth.email.trim();
    if (!emailPattern.test(cleanEmail)) { notify('Enter a valid email address, such as name@gmail.com.', 'error'); return; }
    if (register && (!auth.name.trim() || !namePattern.test(auth.name.trim()))) { notify('Enter a valid name using letters and spaces only.', 'error'); return; }
    if (!auth.password) { notify('Password is required.', 'error'); return; }
    if (register && !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(auth.password)) { notify('Password must be at least 8 characters and include uppercase, lowercase, number and special character.', 'error'); return; }
    setBusy(true);
    try {
      const endpoint = register ? '/auth/register' : '/auth/login';
      const payload = register ? { ...auth, name: auth.name.trim(), email: cleanEmail } : { email: cleanEmail, password: auth.password };
      const { data } = await axios.post(API + endpoint, payload);
      const token = data.access_token || data.accessToken || data.token;
      if (token) localStorage.setItem('token', token);
      dispatch(setUser(data.user || { name: auth.name || auth.email, email: auth.email }));
      notify('Welcome to CarePoint!');
    } catch (e) { notify(e.response?.data?.message || 'Authentication failed.', 'error'); }
    finally { setBusy(false); }
  }

  function openNewPatient() { setEditing(null); setPatient(blankPatient); setPage('Add Patient'); }
  function openEditPatient(p) {
    setEditing(p);
    setPatient({ fullName: p.fullName || '', age: String(p.age ?? ''), gender: p.gender || 'Male', phone: p.phone || '', email: p.email || '', address: p.address || '' });
    setSelectedPatient(null); setPage('Add Patient');
  }
  async function savePatient(e) {
    e.preventDefault();
    const validationError = validatePatientForm(patient);
    if (validationError) { notify(validationError, 'error'); return; }
    setBusy(true);
    try {
      const payload = { ...patient, fullName: patient.fullName.trim(), phone: patient.phone.trim(), email: patient.email.trim(), age: Number(patient.age) };
      if (editing) await axios.put(`${API}/patients/${editing.id}`, payload);
      else await axios.post(`${API}/patients`, payload);
      notify(editing ? 'Patient updated successfully.' : 'Patient registered successfully.');
      setPatient(blankPatient); setEditing(null); setPage('Patients'); await loadData();
    } catch (e) { notify(e.response?.data?.message || 'Unable to save patient.', 'error'); }
    finally { setBusy(false); }
  }
  async function deletePatient(id) {
    if (!window.confirm('Are you sure you want to delete this patient?')) return;
    try { await axios.delete(`${API}/patients/${id}`); notify('Patient deleted.'); setSelectedPatient(null); await loadData(); }
    catch (e) { notify(e.response?.data?.message || 'Delete failed.', 'error'); }
  }
  async function saveBill(e) {
    e.preventDefault(); setBusy(true);
    try {
      await axios.post(`${API}/bills`, { ...bill, patientId: Number(bill.patientId), amount: Number(bill.amount) });
      setBill(blankBill); setPage('Bills & Payments'); notify('Bill created successfully.'); await loadData();
    } catch (e) { notify(e.response?.data?.message || 'Unable to create bill.', 'error'); }
    finally { setBusy(false); }
  }
  async function updateBill(id, status) {
    try { await axios.put(`${API}/bills/${id}`, { status }); await loadData(); }
    catch (e) { notify(e.response?.data?.message || 'Bill update failed.', 'error'); }
  }
  async function deleteBill(id) {
    if (!window.confirm('Delete this bill?')) return;
    try { await axios.delete(`${API}/bills/${id}`); notify('Bill deleted.'); await loadData(); }
    catch (e) { notify(e.response?.data?.message || 'Bill deletion failed.', 'error'); }
  }
  async function finishDemoPayment(status) {
    if (!payment) return;
    await updateBill(payment.id, status);
    notify(status === 'Paid' ? 'Demo payment successful. No real money was charged.' : `Demo payment marked ${status.toLowerCase()}. No real transaction occurred.`, status === 'Paid' ? 'success' : 'warning');
    setPayment(null);
  }
  function signOut() { localStorage.removeItem('token'); dispatch(logout()); setPage('Dashboard'); setMessage(''); }

  const paid = bills.filter(b => b.status === 'Paid').reduce((s, b) => s + Number(b.amount), 0);
  const pending = bills.filter(b => b.status === 'Pending').reduce((s, b) => s + Number(b.amount), 0);
  const failed = bills.filter(b => b.status === 'Failed').reduce((s, b) => s + Number(b.amount), 0);
  const visiblePatients = useMemo(() => patients.filter(p =>
    `${p.fullName || ''} ${p.phone || ''} ${p.email || ''} ${p.id}`.toLowerCase().includes(search.toLowerCase()) &&
    (gender === 'All' || p.gender === gender)), [patients, search, gender]);
  const visibleBills = useMemo(() => bills.filter(b => {
    const name = b.patient?.fullName || patients.find(p => String(p.id) === String(b.patientId))?.fullName || '';
    return `${name} ${b.description || ''} ${b.id}`.toLowerCase().includes(billSearch.toLowerCase()) &&
      (billStatus === 'All' || b.status === billStatus);
  }), [bills, patients, billSearch, billStatus]);

  if (!user) return <div className="login-page">
    <div className="login-brand-panel"><div className="brand"><span className="brand-symbol">✚</span> CarePoint</div><div><span className="kicker">HOSPITAL MANAGEMENT PLATFORM</span><h1>Care that is<br/>connected.</h1><p>Manage patient records and billing operations in one simple workspace.</p><div className="login-points">✓ Patient records<br/>✓ Billing management<br/>✓ Clear dashboard insights</div></div><small>CAREPOINT · EDUCATIONAL PROJECT</small></div>
    <form className="login-card" onSubmit={authenticate}><div className="mobile-brand">✚ CarePoint</div><span className="kicker">WELCOME TO CAREPOINT</span><h2>{register ? 'Create your account' : 'Welcome back'}</h2><p>{register ? 'Register to access your workspace.' : 'Sign in to continue to your workspace.'}</p>
      {register && <label>Full name<input value={auth.name} onChange={e => setAuth({ ...auth, name: e.target.value })} placeholder="Your name" required maxLength={80} pattern="[A-Za-z\u00C0-\u024F][A-Za-z\u00C0-\u024F .'-]*" title="Use letters and spaces only"/></label>}
      <label>Email address<input type="email" value={auth.email} onChange={e => setAuth({ ...auth, email: e.target.value })} placeholder="name@gmail.com" required maxLength={254} autoComplete="email"/></label>
      <label>Password<input type="password" minLength={register ? 8 : 1} value={auth.password} onChange={e => setAuth({ ...auth, password: e.target.value })} placeholder={register ? '8+ characters with upper/lowercase, number & symbol' : 'Enter your password'} required autoComplete={register ? 'new-password' : 'current-password'}/></label>
      <button className="primary login-submit" disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account →' : 'Sign in →'}</button>
      <div className="switch-auth">{register ? 'Already registered?' : 'New to CarePoint?'} <button type="button" onClick={() => setRegister(!register)}>{register ? 'Sign in' : 'Create account'}</button></div><small className="demo-note">Educational demo · Use test data only</small>
    </form>{message && <div className={`toast ${messageType}`}>{message}</div>}
  </div>;

  const nav = ['Dashboard', 'Patients', 'Bills & Payments', 'Add Patient', 'Create Bill'];
  const title = page === 'Add Patient' ? (editing ? 'Edit Patient' : 'Add Patient') : page;
  return <div className="layout">
    <aside className="sidebar"><div className="sidebar-brand"><span className="brand-symbol">✚</span><span>CarePoint<small>HOSPITAL ADMIN</small></span></div><div className="nav-caption">MAIN MENU</div>
      {nav.map((n, i) => <div key={n}>{i === 3 && <div className="nav-caption quick-caption">QUICK ACTIONS</div>}<button className={`nav-item ${page === n ? 'active' : ''}`} onClick={() => { if (n === 'Add Patient') openNewPatient(); else setPage(n); }}><span>{['▦','♙','▤','＋','₹'][i]}</span>{n}{n === 'Patients' && <em>{patients.length}</em>}</button></div>)}
      <div className="sidebar-bottom"><div className="help-card"><b>CarePoint workspace</b><small>Patient care, made organised.</small></div><button className="nav-item logout" onClick={signOut}><span>↪</span> Sign out</button><small className="version">DEMO VERSION</small></div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="crumb">Workspace <span>/</span> <b>{title}</b></div><div className="top-actions"><button className="refresh" onClick={loadData} title="Refresh records">↻</button><div className="user-chip"><span>{(user.name || user.email || 'U').charAt(0).toUpperCase()}</span><div><b>{user.name || 'Administrator'}</b><small>Hospital Admin</small></div></div></div></header>
      <div className="content">
        <div className="page-title"><div><small className="kicker">CAREPOINT WORKSPACE</small><h1>{title}</h1><p>{({Dashboard:'Here is what is happening in your hospital today.',Patients:'Search and manage registered patient records.','Bills & Payments':'Manage invoices and track payment status.','Add Patient':editing?'Update the patient information below.':'Register a new patient record.','Create Bill':'Create a bill for a registered patient.'})[page]}</p></div><div className="page-actions"><span className="connected"><i/> System connected</span>{page === 'Patients' && <button className="primary" onClick={openNewPatient}>＋ Add patient</button>}{page === 'Bills & Payments' && <button className="primary" onClick={() => setPage('Create Bill')}>＋ Create bill</button>}</div></div>
        {message && <div className={`notice ${messageType}`}><span>{messageType === 'error' ? '!' : '✓'}</span>{message}<button onClick={() => setMessage('')}>×</button></div>}

        {page === 'Dashboard' && <>
          <section className="welcome"><div><small>YOUR HOSPITAL AT A GLANCE</small><h2>Welcome back, {user.name?.split(' ')[0] || 'Admin'} 👋</h2><p>Keep track of patient records and billing activity from one workspace.</p></div><b>✚</b></section>
          <div className="stats">
            <Stat icon="♙" label="Total patients" value={patients.length} note="Registered records" tone="red"/>
            <Stat icon="▤" label="Total bills" value={bills.length} note="All billing records" tone="purple"/>
            <Stat icon="₹" label="Paid amount" value={money(paid)} note={`${bills.filter(b=>b.status==='Paid').length} paid bills`} tone="green"/>
            <Stat icon="◷" label="Pending amount" value={money(pending)} note={`${bills.filter(b=>b.status==='Pending').length} pending bills`} tone="amber"/>
          </div>
          <div className="overview-grid">
            <section className="panel"><div className="panel-head"><div><h3>Patient overview</h3><p>Patient distribution by gender</p></div><span className="panel-icon">♙</span></div>
              {['Male','Female','Other'].map((g,i)=>{const count=patients.filter(p=>p.gender===g).length;const pct=patients.length?Math.round(count/patients.length*100):0;return <div className="gender-row" key={g}><span>{g}</span><div className="track"><i className={`fill fill-${i}`} style={{width:`${pct}%`}}/></div><b>{count}</b></div>})}
              <div className="chart-foot">Based on {patients.length} patient records</div>
            </section>
            <section className="panel"><div className="panel-head"><div><h3>Billing summary</h3><p>Amounts by payment status</p></div><span className="panel-icon">₹</span></div><div className="big-money">{money(paid+pending+failed)}<small>Total recorded bill value</small></div><div className="legend"><span>🟢 Paid <b>{money(paid)}</b></span><span>🟠 Pending <b>{money(pending)}</b></span><span>⚪ Failed <b>{money(failed)}</b></span></div></section>
          </div>
          <section className="panel table-panel"><div className="panel-head"><div><h3>Recently added patients</h3><p>Latest patient records</p></div><button className="secondary" onClick={()=>setPage('Patients')}>View all →</button></div><PatientTable patients={[...patients].slice(-5).reverse()} onView={setSelectedPatient} onEdit={openEditPatient} onDelete={deletePatient}/></section>
          <section className="panel table-panel"><div className="panel-head"><div><h3>Recent bills</h3><p>Latest billing activity</p></div><button className="secondary" onClick={()=>setPage('Bills & Payments')}>View all →</button></div><BillTable bills={[...bills].slice(-5).reverse()} patients={patients} onPay={setPayment} onDelete={deleteBill} onUpdate={updateBill}/></section>
        </>}

        {page === 'Patients' && <section className="panel table-panel"><div className="toolbar"><input placeholder="Search name, phone, email or ID…" value={search} onChange={e=>setSearch(e.target.value)}/><select value={gender} onChange={e=>setGender(e.target.value)}><option>All</option><option>Male</option><option>Female</option><option>Other</option></select><small>{visiblePatients.length} records</small></div><PatientTable patients={visiblePatients} onView={setSelectedPatient} onEdit={openEditPatient} onDelete={deletePatient}/></section>}

        {page === 'Add Patient' && <form className="panel form-panel" onSubmit={savePatient}><div className="panel-head"><div><h3>{editing?'Edit patient information':'Patient information'}</h3><p>Enter the patient's details. Required fields are marked *</p></div></div><div className="form-grid">
          <Field label="Full name *"><input value={patient.fullName} onChange={e=>setPatient({...patient,fullName:e.target.value})} required maxLength={100} pattern="[A-Za-z\u00C0-\u024F][A-Za-z\u00C0-\u024F .'-]*" title="Use letters and spaces only" placeholder="Patient full name"/></Field>
          <Field label="Age *"><input type="number" min={1} max={120} step={1} value={patient.age} onChange={e=>setPatient({...patient,age:e.target.value})} required placeholder="Age"/></Field>
          <Field label="Gender *"><select value={patient.gender} onChange={e=>setPatient({...patient,gender:e.target.value})}><option>Male</option><option>Female</option><option>Other</option></select></Field>
          <Field label="Phone number *"><input type="tel" inputMode="numeric" autoComplete="tel" maxLength={10} minLength={10} pattern="[6-9][0-9]{9}" value={patient.phone} onChange={e=>setPatient({...patient,phone:e.target.value.replace(/\D/g,'').slice(0,10)})} required placeholder="10-digit mobile number" title="Enter 10 digits starting with 6, 7, 8 or 9"/></Field>
          <Field label="Email address"><input type="email" maxLength={254} value={patient.email} onChange={e=>setPatient({...patient,email:e.target.value})} placeholder="name@gmail.com (optional)" title="Enter a valid email address"/></Field>
          <Field label="Address"><input value={patient.address} onChange={e=>setPatient({...patient,address:e.target.value})} placeholder="Address"/></Field>
        </div><div className="form-actions"><button type="button" className="secondary" onClick={()=>{setEditing(null);setPatient(blankPatient);setPage('Patients')}}>Cancel</button><button className="primary" disabled={busy}>{busy?'Saving…':editing?'Save changes':'Register patient'}</button></div></form>}

        {page === 'Bills & Payments' && <section className="panel table-panel"><div className="toolbar"><input placeholder="Search patient, description or bill ID…" value={billSearch} onChange={e=>setBillSearch(e.target.value)}/><select value={billStatus} onChange={e=>setBillStatus(e.target.value)}><option>All</option><option>Pending</option><option>Paid</option><option>Failed</option><option>Cancelled</option></select><small>{visibleBills.length} bills</small></div><BillTable bills={visibleBills} patients={patients} onPay={setPayment} onDelete={deleteBill} onUpdate={updateBill}/><div className="demo-disclaimer">ⓘ Demo payment only. No real payment gateway or money transfer is used.</div></section>}

        {page === 'Create Bill' && <form className="panel form-panel" onSubmit={saveBill}><div className="panel-head"><div><h3>New bill information</h3><p>Choose a patient and enter the billing details.</p></div></div>{patients.length===0?<div className="empty"><h3>No patients registered yet</h3><p>Add a patient before creating a bill.</p><button type="button" className="primary" onClick={openNewPatient}>Add patient</button></div>:<><div className="form-grid">
          <Field label="Select patient *"><select required value={bill.patientId} onChange={e=>setBill({...bill,patientId:e.target.value})}><option value="">Choose patient</option>{patients.map(p=><option key={p.id} value={p.id}>{p.fullName} (ID: {p.id})</option>)}</select></Field>
          <Field label="Bill amount (₹) *"><input type="number" min="1" step="0.01" required value={bill.amount} onChange={e=>setBill({...bill,amount:e.target.value})} placeholder="Amount"/></Field>
          <Field label="Description *"><input required value={bill.description} onChange={e=>setBill({...bill,description:e.target.value})} placeholder="Consultation fee, lab test…"/></Field>
          <Field label="Due date"><input type="date" value={bill.dueDate} onChange={e=>setBill({...bill,dueDate:e.target.value})}/></Field>
        </div><div className="form-actions"><button type="button" className="secondary" onClick={()=>setPage('Bills & Payments')}>Cancel</button><button className="primary" disabled={busy}>{busy?'Creating…':'Create bill'}</button></div></>}</form>}
        <footer className="footer"><span>© {new Date().getFullYear()} CarePoint Hospital Management</span><span>Educational project · Use test data only</span></footer>
      </div>
    </main>

    {selectedPatient && <Modal title="Patient details" close={()=>setSelectedPatient(null)}><div className="patient-summary"><span>{(selectedPatient.fullName||'P').charAt(0).toUpperCase()}</span><div><h3>{selectedPatient.fullName}</h3><small>Patient ID #{selectedPatient.id}</small></div></div><div className="detail-grid"><Detail label="Age" value={`${selectedPatient.age} years`}/><Detail label="Gender" value={selectedPatient.gender}/><Detail label="Phone" value={selectedPatient.phone}/><Detail label="Email" value={selectedPatient.email}/><Detail label="Address" value={selectedPatient.address}/></div><div className="form-actions"><button className="secondary" onClick={()=>setSelectedPatient(null)}>Close</button><button className="primary" onClick={()=>openEditPatient(selectedPatient)}>Edit patient</button></div></Modal>}
    {payment && <Modal title="Demo payment checkout" close={()=>setPayment(null)}><div className="payment-modal"><span className="payment-symbol">₹</span><small className="kicker">SIMULATED CHECKOUT</small><h2>{money(payment.amount)}</h2><p>Bill #{payment.id} · {payment.description}</p><div className="demo-warning">This is a demonstration only. No real money will be charged and no payment gateway is contacted.</div><div className="payment-actions"><button className="primary" onClick={()=>finishDemoPayment('Paid')}>✓ Simulate success</button><button className="fail-button" onClick={()=>finishDemoPayment('Failed')}>Simulate failure</button><button className="secondary" onClick={()=>finishDemoPayment('Cancelled')}>Cancel payment</button></div></div></Modal>}
  </div>;
}

function Stat({icon,label,value,note,tone}){return <div className="stat-card"><span className={`stat-icon ${tone}`}>{icon}</span><small>{label}</small><strong>{value}</strong><em>{note}</em></div>}
function Field({label,children}){return <label className="field">{label}{children}</label>}
function Detail({label,value}){return <div className="detail"><small>{label}</small><b>{value||'—'}</b></div>}
function Modal({title,children,close}){return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)close()}}><section className="modal"><div className="modal-head"><h2>{title}</h2><button onClick={close}>×</button></div>{children}</section></div>}
function PatientTable({patients,onView,onEdit,onDelete}){if(!patients.length)return <div className="empty"><h3>No patients found</h3><p>Try another search or register a patient.</p></div>;return <div className="table-wrap"><table><thead><tr><th>Patient</th><th>ID</th><th>Age / Gender</th><th>Phone</th><th>Actions</th></tr></thead><tbody>{patients.map(p=><tr key={p.id}><td><b>{p.fullName}</b><small className="sub-cell">{p.email||'No email provided'}</small></td><td>#{p.id}</td><td>{p.age} yrs · {p.gender}</td><td>{p.phone||'—'}</td><td className="actions"><button onClick={()=>onView(p)}>View</button><button onClick={()=>onEdit(p)}>Edit</button><button className="danger-text" onClick={()=>onDelete(p.id)}>Delete</button></td></tr>)}</tbody></table></div>}
function BillTable({bills,patients,onPay,onDelete,onUpdate}){if(!bills.length)return <div className="empty"><h3>No bills found</h3><p>Create a bill to start tracking billing activity.</p></div>;return <div className="table-wrap"><table><thead><tr><th>Bill</th><th>Patient</th><th>Amount</th><th>Due date</th><th>Status</th><th>Actions</th></tr></thead><tbody>{bills.map(b=>{const name=b.patient?.fullName||patients.find(p=>String(p.id)===String(b.patientId))?.fullName||`Patient #${b.patientId}`;return <tr key={b.id}><td><b>Bill #{b.id}</b><small className="sub-cell">{b.description}</small></td><td>{name}</td><td><b>{money(b.amount)}</b></td><td>{b.dueDate||'—'}</td><td><span className={`status ${String(b.status||'Pending').toLowerCase()}`}>{b.status||'Pending'}</span></td><td className="actions">{b.status==='Pending'&&<><button className="pay-link" onClick={()=>onPay(b)}>Demo pay</button><button onClick={()=>onUpdate(b.id,'Cancelled')}>Cancel</button></>}<button className="danger-text" onClick={()=>onDelete(b.id)}>Delete</button></td></tr>})}</tbody></table></div>}
