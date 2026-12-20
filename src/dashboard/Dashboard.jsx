import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Copy, Wallet as WalletIcon } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import api from '../services/api.js';
import { useAuth } from '../hooks/useAuth.js';
import Header from '../layout/Header.jsx';

const decimal = (value) => value?.$numberDecimal || value;

export default function Dashboard() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [wallets, setWallets] = useState([]);
  const [history, setHistory] = useState([]);
  const [active, setActive] = useState([]);
  const [plans, setPlans] = useState([]);
  const [depositAddresses, setDepositAddresses] = useState([]);
  const [selectedCurrency, setSelectedCurrency] = useState('USDT');
  const [copied, setCopied] = useState(false);
  const [modal, setModal] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) { navigate('/login'); return; }
    Promise.all([api.get('/wallet'), api.get('/wallet/history'), api.get('/investments/active'), api.get('/investments/plans')])
      .then(([walletResponse, historyResponse, activeResponse, plansResponse]) => {
        setWallets(walletResponse.data); setHistory(historyResponse.data); setActive(activeResponse.data); setPlans(plansResponse.data);
      })
      .catch((error) => setError(error.response?.data?.message || 'Unable to load account'));
  }, [token, navigate]);

  useEffect(() => {
    if (modal !== 'fund') return;
    api.get('/wallet/deposit-addresses')
      .then((response) => setDepositAddresses(response.data))
      .catch((error) => setError(error.response?.data?.message || 'Unable to load receiving addresses'));
  }, [modal]);

  const selectedAddress = depositAddresses.find((item) => item.currency === selectedCurrency);

  async function action(event) {
    event.preventDefault();
    setError('');
    const data = Object.fromEntries(new FormData(event.currentTarget));
    try {
      if (modal === 'fund') await api.post('/wallet/deposit-request', data);
      if (modal === 'withdraw') await api.post('/wallet/withdraw', data);
      if (modal === 'invest') await api.post('/investments/start', data);
      setModal('');
      const [walletResponse, historyResponse, activeResponse] = await Promise.all([api.get('/wallet'), api.get('/wallet/history'), api.get('/investments/active')]);
      setWallets(walletResponse.data); setHistory(historyResponse.data); setActive(activeResponse.data);
    } catch (error) {
      setError(error.response?.data?.message || 'Action failed');
    }
  }

  return (
    <><Header/><main className="wrap dashboard">
      <div className="dash-head"><div><div className="eyebrow">ACCOUNT OVERVIEW</div><h1>Welcome, {user?.name || 'Learner'}</h1><p><span className="account-status"><i/> Active account</span> Deposit requests are reviewed by an administrator before funds are credited.</p></div><div className="dash-actions"><button className="btn gold" onClick={() => { setSelectedCurrency('USDT'); setModal('fund'); }}>+ Fund Wallet</button><button className="btn outline" onClick={() => setModal('invest')}>Invest in plan</button><button className="btn outline" onClick={() => setModal('withdraw')}>Withdraw</button>{user?.role === 'ADMIN' && <Link className="btn outline" to="/admin">Admin</Link>}</div></div>
      {error && <div className="error">{error}</div>}
      <div className="wallet-grid">{wallets.map((wallet) => <article className="wallet-card" key={wallet.currency}><div className="card-top"><span>{wallet.currency} Wallet</span><WalletIcon/></div><b>{decimal(wallet.availableBalance) || '0'}</b><small>{wallet.currency} available</small><div className="locked">Locked: {decimal(wallet.lockedBalance) || '0'} {wallet.currency}</div></article>)}</div>
      <div className="dash-columns"><section className="dash-panel"><h2>Active plans</h2>{active.length ? active.map((item) => <div className="active-row" key={item._id}><div><b>{item.planId?.name || 'Plan'}</b><small>{decimal(item.principalAmount)} {item.currency} · {item.status}</small></div><span>{decimal(item.totalEarned) || '0'} earned*</span></div>) : <p className="muted">No active plans yet.</p>}<small className="muted">*Account-calculated amount; plan terms and risks apply.</small></section><section className="dash-panel"><h2>Referral code</h2><p>Share your account referral code.</p><div className="copy-row"><code>{user?.referralCode || '—'}</code><button className="btn outline small" onClick={() => navigator.clipboard.writeText(user?.referralCode || '')}><Copy size={15}/> Copy</button></div></section></div>
      <section className="dash-panel history"><h2>Transaction history</h2><div className="table-scroll"><table><thead><tr><th>Type</th><th>Amount</th><th>Currency</th><th>Date</th><th>Status</th></tr></thead><tbody>{history.map((item) => <tr key={item._id}><td>{item.type}</td><td>{decimal(item.amount)}</td><td>{item.currency}</td><td>{new Date(item.createdAt).toLocaleString()}</td><td>{item.status}</td></tr>)}</tbody></table></div></section>
    </main>{modal && <div className="modal-back" onClick={() => setModal('')}><form className="modal" onSubmit={action} onClick={(event) => event.stopPropagation()}><button type="button" className="close" onClick={() => setModal('')}>×</button><div className="eyebrow">{modal === 'fund' ? 'DEPOSIT REQUEST' : 'ACCOUNT ACTION'}</div><h2>{modal === 'fund' ? 'Fund your wallet' : modal === 'withdraw' ? 'Request a withdrawal' : 'Start a plan'}</h2>{modal === 'fund' ? <><label>Coin<select name="currency" value={selectedCurrency} onChange={(event) => setSelectedCurrency(event.target.value)}><option>USDT</option><option>BTC</option><option>ETH</option></select></label>{selectedAddress?.walletAddress ? <div className="deposit-address-card"><b>{selectedAddress.network} receiving address</b><div className="copy-row"><code>{selectedAddress.walletAddress}</code><button type="button" className="btn outline small" onClick={() => { navigator.clipboard.writeText(selectedAddress.walletAddress); setCopied(true); setTimeout(() => setCopied(false), 1800); }}><Copy size={15}/> {copied ? 'Copied' : 'Copy'}</button></div>{selectedAddress.qrNote && <small className="muted">{selectedAddress.qrNote}</small>}<div className="deposit-qr"><QRCodeSVG value={selectedAddress.walletAddress} size={160} level="M" includeMargin/></div></div> : <div className="error">Receiving address for {selectedCurrency} is not set by the administrator yet.</div>}<input type="hidden" name="currency" value={selectedCurrency}/><label>Amount sent<input name="amount" type="number" min="0.00000001" step="any" required/></label><label>Transaction hash (TxID)<input name="txHash" minLength="8" maxLength="200" placeholder="Paste the blockchain transaction hash" required/></label><label>Proof note (optional)<input name="proofNote" maxLength="1000" placeholder="Additional details for review"/></label><p className="muted">Submit only after sending funds to the address above. Your request remains pending until reviewed.</p></> : <>{modal === 'invest' && <label>Plan<select name="planId" required>{plans.map((item) => <option value={item._id} key={item._id}>{item.name} (${decimal(item.minAmount)}–${decimal(item.maxAmount)})</option>)}</select></label>}<label>Currency<select name="currency"><option>USDT</option><option>BTC</option><option>ETH</option></select></label><label>Amount<input name="amount" type="number" min="0.00000001" step="any" required/></label>{modal === 'withdraw' && <label>Destination label<input name="address" placeholder="Receiving address or label" required/></label>}<p className="muted">{modal === 'withdraw' ? 'Withdrawal requests are reviewed; approval does not automatically broadcast a blockchain transaction.' : 'Plan balances and accruals are maintained within this platform. Review plan terms and risks before enrolling.'}</p></>}{error && <div className="error">{error}</div>}<button className="btn gold full" disabled={modal === 'fund' && !selectedAddress?.walletAddress}>{modal === 'fund' ? 'Submit deposit for review' : modal === 'withdraw' ? 'Request withdrawal review' : 'Start plan'}</button></form></div>}</>
  );
}
