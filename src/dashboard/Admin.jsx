import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api.js';
import { useAuth } from '../hooks/useAuth.js';
import Header from '../layout/Header.jsx';

const decimal = (value) => value?.$numberDecimal || value;
const withdrawalRejectionPresets = [
  'Withdrawals are only processed on Tuesdays.',
  'Amount exceeds the current withdrawal limit for this account.',
  'Network or destination address requires verification.',
];

export default function Admin() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [withdrawals, setWithdrawals] = useState([]);
  const [deposits, setDeposits] = useState([]);
  const [platformWallets, setPlatformWallets] = useState(['USDT', 'BTC', 'ETH'].map((currency) => ({ currency, network: currency === 'BTC' ? 'Bitcoin' : currency === 'USDT' ? 'TRC20' : 'ERC20', walletAddress: '', qrNote: '', isActive: true })));
  const [plans, setPlans] = useState([]);
  const [notice, setNotice] = useState('');
  const [registeredUsers, setRegisteredUsers] = useState(0);
  const [rejectingWithdrawal, setRejectingWithdrawal] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [busyWithdrawal, setBusyWithdrawal] = useState(false);
  const [usersOpen, setUsersOpen] = useState(false);
  const [users, setUsers] = useState([]);
  const [usersPage, setUsersPage] = useState(1);
  const [usersTotalPages, setUsersTotalPages] = useState(1);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState('');

  useEffect(() => {
    if (!token || user?.role !== 'ADMIN') { navigate('/login'); return; }
    Promise.all([api.get('/admin/withdrawals'), api.get('/investments/plans'), api.get('/admin/platform-wallets'), api.get('/admin/deposits'), api.get('/admin/users/count')])
      .then(([withdrawalResponse, planResponse, walletResponse, depositResponse, userCountResponse]) => {
        setWithdrawals(withdrawalResponse.data); setPlans(planResponse.data); setDeposits(depositResponse.data);
        setRegisteredUsers(userCountResponse.data.registeredUsers);
        setPlatformWallets((items) => items.map((item) => walletResponse.data.find((wallet) => wallet.currency === item.currency) || item));
      })
      .catch((error) => setNotice(error.response?.data?.message || 'Admin access required'));
  }, [token, user, navigate]);

  function updatePlatformWallet(currency, field, value) {
    setPlatformWallets((items) => items.map((item) => item.currency === currency ? { ...item, [field]: value } : item));
  }

  async function savePlatformWallet(event, currency) {
    event.preventDefault();
    const wallet = platformWallets.find((item) => item.currency === currency);
    try {
      const response = await api.put(`/admin/platform-wallets/${currency}`, wallet);
      setPlatformWallets((items) => items.map((item) => item.currency === currency ? response.data : item));
      setNotice(`${currency} receiving wallet saved`);
    } catch (error) {
      setNotice(error.response?.data?.message || `Unable to save ${currency} wallet`);
    }
  }

  async function reviewDeposit(id, decision) {
    try {
      await api.post(`/admin/deposits/${id}/${decision}`);
      setDeposits((items) => items.filter((item) => item._id !== id));
      setNotice(`Deposit ${decision === 'approve' ? 'approved' : 'rejected'}`);
    } catch (error) {
      setNotice(error.response?.data?.message || 'Could not review deposit');
    }
  }

  async function reviewWithdrawal(id, decision, reason = '') {
    setBusyWithdrawal(true);
    try {
      await api.post(`/admin/withdrawals/${id}/${decision}`, { reason });
      const response = await api.get('/admin/withdrawals');
      setWithdrawals(response.data);
      setRejectingWithdrawal(null);
      setRejectionReason('');
      setNotice(`Withdrawal ${decision === 'approve' ? 'approved' : 'rejected'}`);
    } catch (error) {
      setNotice(error.response?.data?.message || 'Could not review withdrawal');
    } finally {
      setBusyWithdrawal(false);
    }
  }

  async function loadUsers(page = 1) {
    setUsersLoading(true);
    setUsersError('');
    try {
      const response = await api.get('/admin/users', { params: { page, limit: 25 } });
      setUsers(response.data.users);
      setUsersPage(response.data.page);
      setUsersTotalPages(Math.max(response.data.totalPages, 1));
    } catch (error) {
      setUsersError(error.response?.data?.message || 'Unable to load registered users');
    } finally {
      setUsersLoading(false);
    }
  }

  async function create(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    await api.post('/admin/plans', data);
    const response = await api.get('/investments/plans');
    setPlans(response.data);
    event.currentTarget.reset();
    setNotice('Plan created');
  }

  async function toggle(plan) {
    await api.patch(`/admin/plans/${plan._id}`, { isActive: false });
    setPlans((items) => items.filter((item) => item._id !== plan._id));
  }

  return (
    <>
      <Header />
      <main className="wrap dashboard">
        <div className="eyebrow">ADMIN</div>
        <div className="dash-head">
          <h1>Account administration</h1>
          <a className="btn outline" href="https://bayhash-server.onrender.com/admin" target="_blank" rel="noreferrer">Open standalone admin view</a>
        </div>
        {notice && <p>{notice}</p>}

        <section className="dash-panel">
          <h2>Platform Receiving Wallets</h2>
          <p>Set the destination address and network users should use for each asset. Verify each address carefully before saving.</p>
          <div className="platform-wallet-grid">
            {platformWallets.map((wallet) => (
              <form className="platform-wallet-form" key={wallet.currency} onSubmit={(event) => savePlatformWallet(event, wallet.currency)}>
                <h3>{wallet.currency}</h3>
                <label>Network<input value={wallet.network} onChange={(event) => updatePlatformWallet(wallet.currency, 'network', event.target.value)} placeholder="e.g. TRC20" required /></label>
                <label>Receiving address<input value={wallet.walletAddress} onChange={(event) => updatePlatformWallet(wallet.currency, 'walletAddress', event.target.value)} placeholder="Paste your public receiving address" required /></label>
                <label>QR note (optional)<input value={wallet.qrNote || ''} onChange={(event) => updatePlatformWallet(wallet.currency, 'qrNote', event.target.value)} placeholder="Memo / network reminder" /></label>
                <button className="btn gold small">Save {wallet.currency}</button>
              </form>
            ))}
          </div>
        </section>

        <section className="dash-panel history">
          <h2>Pending Deposits</h2>
          <div className="table-scroll"><table><thead><tr><th>User</th><th>Amount</th><th>Network asset</th><th>TxID</th><th>Proof note</th><th>Submitted</th><th>Actions</th></tr></thead>
            <tbody>{deposits.map((item) => <tr key={item._id}><td>{item.userId?.name}<br /><small>{item.userId?.email}</small></td><td>{decimal(item.amount)}</td><td>{item.currency}</td><td className="tx-hash">{item.txHash}</td><td>{item.proofNote || '—'}</td><td>{new Date(item.createdAt).toLocaleString()}</td><td><button className="btn gold small" onClick={() => reviewDeposit(item._id, 'approve')}>Approve</button> <button className="btn outline small" onClick={() => reviewDeposit(item._id, 'reject')}>Reject</button></td></tr>)}</tbody>
          </table></div>
          {!deposits.length && <p className="muted">No pending deposits</p>}
        </section>

        <section className="dash-panel history">
          <h2>Pending Withdrawals</h2>
          <p className="muted">Approval records the decision; it does not broadcast a blockchain transaction.</p>
          <div className="table-scroll"><table><thead><tr><th>User</th><th>Amount</th><th>Asset</th><th>Receiving address / label</th><th>Submitted</th><th>Actions</th></tr></thead>
            <tbody>{withdrawals.map((item) => <tr key={item._id}>
              <td>{item.userId?.name || 'User'}<br /><small>{item.userId?.email || '—'}</small></td>
              <td>{decimal(item.amount)}</td><td>{item.currency}</td>
              <td className="tx-hash">{item.metadata?.address || '—'}</td>
              <td>{new Date(item.createdAt).toLocaleString()}</td>
              <td><button className="btn gold small" disabled={busyWithdrawal} onClick={() => reviewWithdrawal(item._id, 'approve')}>Approve</button>{' '}
                <button className="btn outline small" disabled={busyWithdrawal} onClick={() => { setRejectingWithdrawal(item); setRejectionReason(''); }}>Reject</button></td>
            </tr>)}</tbody>
          </table></div>
          {!withdrawals.length && <p className="muted">No pending withdrawals</p>}
        </section>

        <section className="dash-panel">
          <h2>Plans</h2>
          {plans.map((item) => <div className="active-row" key={item._id}><b>{item.name} · {decimal(item.roiPercent)}% stated rate</b><button className="btn outline small" onClick={() => toggle(item)}>Deactivate</button></div>)}
          <h3>Create plan</h3>
          <form className="admin-form" onSubmit={create}>{[['name', 'Name', 'text'], ['minAmount', 'Minimum', 'number'], ['maxAmount', 'Maximum', 'number'], ['roiPercent', 'Stated rate %', 'number'], ['durationHours', 'Duration hours', 'number'], ['payoutIntervalHours', 'Payout interval hours', 'number']].map(([name, placeholder, type]) => <input key={name} name={name} placeholder={placeholder} type={type} required />)}<button className="btn gold">Create</button></form>
        </section>

        <section className="dash-panel">
          <h2>Registered users</h2>
          <div className="active-row users-count-row"><div><span>Total user accounts</span><strong>{registeredUsers.toLocaleString()}</strong></div><button className="btn outline small" onClick={() => { setUsersOpen(true); loadUsers(1); }}>View all users</button></div>
        </section>
      </main>

      {usersOpen && <div className="modal-back" onClick={() => setUsersOpen(false)}>
        <section className="modal admin-users-modal" role="dialog" aria-modal="true" aria-labelledby="adminUsersTitle" onClick={(event) => event.stopPropagation()}>
          <button type="button" className="close" aria-label="Close users list" onClick={() => setUsersOpen(false)}>×</button>
          <div className="eyebrow">ACCOUNT DIRECTORY</div>
          <h2 id="adminUsersTitle">Registered users</h2>
          {usersError && <p className="error" role="alert">{usersError}</p>}
          <div className="table-scroll admin-users-table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Created</th></tr></thead>
            <tbody>{users.map((account) => <tr key={account._id}>
              <td>{account.name || '—'}</td><td>{account.email}</td><td>{account.role}</td>
              <td><span className={`user-status ${account.isActive ? 'active' : 'suspended'}`}>{account.isActive ? 'Active' : 'Suspended'}</span></td>
              <td>{new Date(account.createdAt).toLocaleString()}</td>
            </tr>)}</tbody>
          </table></div>
          {usersLoading && <p className="muted" role="status">Loading users…</p>}
          {!usersLoading && !usersError && users.length === 0 && <p className="muted">No registered users found.</p>}
          <div className="admin-users-pagination"><span className="muted">Page {usersPage} of {usersTotalPages}</span><div><button className="btn outline small" disabled={usersLoading || usersPage <= 1} onClick={() => loadUsers(usersPage - 1)}>Previous</button>{' '}<button className="btn outline small" disabled={usersLoading || usersPage >= usersTotalPages} onClick={() => loadUsers(usersPage + 1)}>Next</button></div></div>
        </section>
      </div>}

      {rejectingWithdrawal && <div className="modal-back" onClick={() => { if (!busyWithdrawal) setRejectingWithdrawal(null); }}>
        <form className="modal admin-reject-modal" onSubmit={(event) => { event.preventDefault(); reviewWithdrawal(rejectingWithdrawal._id, 'reject', rejectionReason); }} onClick={(event) => event.stopPropagation()}>
          <button type="button" className="close" disabled={busyWithdrawal} onClick={() => setRejectingWithdrawal(null)}>×</button>
          <div className="eyebrow">WITHDRAWAL REVIEW</div>
          <h2>Reject withdrawal</h2>
          <dl className="withdrawal-review-details">
            <div><dt>User</dt><dd>{rejectingWithdrawal.userId?.name || 'User'} · {rejectingWithdrawal.userId?.email || '—'}</dd></div>
            <div><dt>Amount</dt><dd>{decimal(rejectingWithdrawal.amount)} {rejectingWithdrawal.currency}</dd></div>
            <div><dt>Receiving address / label</dt><dd>{rejectingWithdrawal.metadata?.address || '—'}</dd></div>
          </dl>
          <label>Reason (optional)<textarea value={rejectionReason} onChange={(event) => setRejectionReason(event.target.value.slice(0, 500))} maxLength={500} rows={4} placeholder="Explain why this request is declined. The user will receive this reason by email." /></label>
          <div className="admin-reject-presets" aria-label="Suggested rejection reasons">
            {withdrawalRejectionPresets.map((preset) => <button key={preset} type="button" className="btn outline small" disabled={busyWithdrawal} onClick={() => setRejectionReason(preset)}>{preset}</button>)}
          </div>
          <small className="muted">{rejectionReason.length}/500</small>
          <div className="admin-reject-actions"><button type="button" className="btn outline" disabled={busyWithdrawal} onClick={() => setRejectingWithdrawal(null)}>Cancel</button><button className="btn gold" disabled={busyWithdrawal}>{busyWithdrawal ? 'Processing…' : 'Confirm Rejection'}</button></div>
        </form>
      </div>}
    </>
  );
}
