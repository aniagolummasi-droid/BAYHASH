import { MessageSquareQuote, ShieldCheck } from 'lucide-react';
import '../assets/styles/community-reviews.css';

export default function CommunityReviews() {
  return (
    <section id="reviews" className="community-reviews section wrap" aria-labelledby="communityReviewsTitle">
      <div className="community-reviews-heading">
        <div className="eyebrow">COMMUNITY FEEDBACK</div>
        <h2 id="communityReviewsTitle">What people say <em>about us.</em></h2>
        <p>We want to share genuine experiences—not made-up promises or unverified testimonials.</p>
      </div>

      <div className="community-reviews-panel">
        <figure className="community-photo">
          <img
            src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1400&q=85"
            alt="Illustrative photo of friends talking together; they are not represented as BAYHASH customers."
            loading="lazy"
            referrerPolicy="no-referrer"
          />
          <figcaption>Illustrative community photo—not a BAYHASH customer testimonial.</figcaption>
        </figure>

        <div className="community-review-empty">
          <div className="community-review-icon"><MessageSquareQuote aria-hidden="true" /></div>
          <div className="eyebrow">VERIFIED MEMBER STORIES</div>
          <h3>Real reviews are coming soon</h3>
          <p>We haven’t published member reviews yet. We’ll only feature genuine feedback with permission, and we don’t promise investment results.</p>
          <div className="community-review-promise"><ShieldCheck aria-hidden="true" /> Honest feedback. Clear terms. No guaranteed returns.</div>
          <a className="btn outline" href="#faq">Learn how BAYHASH works</a>
        </div>
      </div>
    </section>
  );
}
