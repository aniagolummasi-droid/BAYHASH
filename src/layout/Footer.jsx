export default function Footer() {
  return (
    <footer id="contact" className="footer">
      <div className="wrap footer-grid">
        <div><a className="brand" href="/"><span className="brand-icon">◈</span>BAYHASH</a><p>Account tools for managing digital asset activity.</p><div className="socials">◎　𝕏　▶</div></div>
        <div><b>Quick links</b><a href="#about">About us</a><a href="#plans">Plans</a><a href="#features">Features</a></div>
        <div><b>Information</b><a href="#faq">FAQ</a><a href="#contact">Contact us</a><span>Plan and transaction terms</span></div>
        <div><b>Newsletter</b><p>Product learning updates, occasionally.</p><form className="newsletter" onSubmit={(event) => { event.preventDefault(); alert('Thanks for subscribing!'); }}><input required type="email" placeholder="Your email"/><button className="btn gold small">Subscribe</button></form></div>
      </div>
      <div className="wrap copyright">© 2026 BAYHASH. Plan rates are not guaranteed. Verify deposits before approval.</div>
    </footer>
  );
}
