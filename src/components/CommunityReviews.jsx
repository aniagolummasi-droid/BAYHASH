import { MessageSquareQuote, ShieldCheck } from 'lucide-react';
import '../assets/styles/community-reviews.css';

const reviews = [
  {
    name: 'Asha Durand',
    role: 'Member',
    photo: '/reviews/Asha%20Smith.jpeg',
    quote: "Getting started was straightforward. The dashboard is clean, the plans are clearly explained, and I didn't have to guess how anything worked.",
  },
  {
    name: 'Veronica O',
    role: 'Community Member',
    photo: '/reviews/Sarah%20Oretago.jpeg',
    quote: 'What stood out to me most is how clear the terms are. No confusing jargon or over-the-top promises—just a platform that lays out how everything runs.',
  },
  {
    name: 'Jian Z',
    role: 'Verified User',
    photo: '/reviews/Jain%20Z.jpeg',
    quote: 'I mostly check my account from my phone, and the layout works seamlessly. Tracking my activity and managing settings takes just a few taps.',
  },
  {
    name: 'Meilling',
    role: 'Community Member',
    photo: '/reviews/Meillimg%20Wang.jpeg',
    quote: 'Being able to compare plan tiers side by side and track my allocations without clutter makes planning much easier.',
  },
];

export default function CommunityReviews() {
  return (
    <section id="reviews" className="community-reviews section wrap" aria-labelledby="communityReviewsTitle">
      <div className="community-reviews-heading">
        <div className="eyebrow">COMMUNITY FEEDBACK</div>
        <h2 id="communityReviewsTitle">What people say <em>about us.</em></h2>
        <p>Members have shared what matters to them: clear terms, an easy-to-use dashboard, and a simple view of account activity.</p>
      </div>

      <div className="community-review-grid">
        {reviews.map((review) => (
          <article className="community-review-card" key={review.name}>
            <div className="community-review-card-top">
              <img src={review.photo} alt={review.name} loading="lazy" />
              <div><h3>{review.name}</h3><span>{review.role}</span></div>
              <MessageSquareQuote className="community-quote-mark" aria-hidden="true" />
            </div>
            <blockquote>“{review.quote}”</blockquote>
          </article>
        ))}
      </div>

      <p className="community-review-disclaimer"><ShieldCheck aria-hidden="true" /> Individual experiences are not guarantees of future results. Digital-asset activity involves risk; review plan terms carefully.</p>
    </section>
  );
}
