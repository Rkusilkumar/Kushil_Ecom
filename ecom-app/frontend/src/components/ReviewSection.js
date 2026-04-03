import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';

const API_BASE = process.env.REACT_APP_API_URL || '/api';

function StarRating({ rating, onRate, size = 'md', interactive = false }) {
    const [hover, setHover] = useState(0);
    const stars = [1, 2, 3, 4, 5];
    const sizeClass = size === 'sm' ? 'star-sm' : size === 'lg' ? 'star-lg' : '';

    return (
        <div className={`star-rating ${sizeClass} ${interactive ? 'interactive' : ''}`}>
            {stars.map(star => (
                <span
                    key={star}
                    className={`star ${star <= (hover || rating) ? 'filled' : ''}`}
                    onClick={() => interactive && onRate && onRate(star)}
                    onMouseEnter={() => interactive && setHover(star)}
                    onMouseLeave={() => interactive && setHover(0)}
                >
                    ★
                </span>
            ))}
        </div>
    );
}

function ReviewSection({ itemCode, productName }) {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [sortBy, setSortBy] = useState('newest');
    const [form, setForm] = useState({
        reviewer_name: '',
        rating: 0,
        title: '',
        comment: ''
    });

    const fetchReviews = useCallback(async () => {
        try {
            const res = await fetch(`${API_BASE}/reviews/${itemCode}?sort=${sortBy}`);
            const data = await res.json();
            if (data.success) setReviews(data.data);
        } catch (err) {
            // Reviews API not available, show empty state
        }
        setLoading(false);
    }, [itemCode, sortBy]);

    useEffect(() => { fetchReviews(); }, [fetchReviews]);

    const handleSubmit = async () => {
        if (!form.reviewer_name.trim()) { toast.error('Please enter your name'); return; }
        if (form.rating === 0) { toast.error('Please select a rating'); return; }
        if (!form.comment.trim()) { toast.error('Please write a review'); return; }

        setSubmitting(true);
        try {
            const res = await fetch(`${API_BASE}/reviews/${itemCode}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form)
            });
            const data = await res.json();
            if (data.success) {
                toast.success('Review submitted!');
                setForm({ reviewer_name: '', rating: 0, title: '', comment: '' });
                setShowForm(false);
                fetchReviews();
            } else {
                toast.error(data.error || 'Failed to submit');
            }
        } catch (err) {
            toast.error('Could not submit review');
        }
        setSubmitting(false);
    };

    // Calculate stats
    const totalReviews = reviews.length;
    const avgRating = totalReviews > 0
        ? (reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1)
        : 0;
    const ratingDist = [5, 4, 3, 2, 1].map(star => ({
        star,
        count: reviews.filter(r => r.rating === star).length,
        pct: totalReviews > 0 ? (reviews.filter(r => r.rating === star).length / totalReviews) * 100 : 0
    }));

    return (
        <div className="reviews-section">
            <div className="reviews-header">
                <h2 className="reviews-title">Ratings & Reviews</h2>
                <button className="btn-outline review-write-btn" onClick={() => setShowForm(!showForm)}>
                    {showForm ? 'Cancel' : 'Write a Review'}
                </button>
            </div>

            {/* Review Form */}
            {showForm && (
                <div className="review-form" style={{ animation: 'enter .3s ease both' }}>
                    <h3 style={{ fontSize: '.92rem', fontWeight: 600, marginBottom: 16 }}>Rate this Product</h3>

                    <div className="review-form-rating">
                        <span style={{ fontSize: '.82rem', color: 'var(--text-secondary)' }}>Your Rating:</span>
                        <StarRating rating={form.rating} onRate={(r) => setForm({ ...form, rating: r })} size="lg" interactive />
                        {form.rating > 0 && (
                            <span className="rating-label">
                                {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][form.rating]}
                            </span>
                        )}
                    </div>

                    <div className="form-group">
                        <label>Your Name *</label>
                        <input
                            type="text"
                            value={form.reviewer_name}
                            onChange={(e) => setForm({ ...form, reviewer_name: e.target.value })}
                            placeholder="Enter your name"
                        />
                    </div>

                    <div className="form-group">
                        <label>Review Title</label>
                        <input
                            type="text"
                            value={form.title}
                            onChange={(e) => setForm({ ...form, title: e.target.value })}
                            placeholder="Summarize your experience"
                        />
                    </div>

                    <div className="form-group">
                        <label>Your Review *</label>
                        <textarea
                            value={form.comment}
                            onChange={(e) => setForm({ ...form, comment: e.target.value })}
                            placeholder="What did you like or dislike about this product?"
                            rows="4"
                        />
                    </div>

                    <button
                        className={`btn-primary btn-accent ${submitting ? 'loading' : ''}`}
                        onClick={handleSubmit}
                        disabled={submitting}
                    >
                        {submitting ? 'Submitting...' : 'Submit Review'}
                    </button>
                </div>
            )}

            {/* Rating Summary */}
            {totalReviews > 0 && (
                <div className="rating-summary">
                    <div className="rating-summary-left">
                        <div className="rating-big-number">{avgRating}</div>
                        <StarRating rating={Math.round(avgRating)} size="sm" />
                        <div className="rating-total">{totalReviews} rating{totalReviews > 1 ? 's' : ''}</div>
                    </div>
                    <div className="rating-summary-right">
                        {ratingDist.map(({ star, count, pct }) => (
                            <div key={star} className="rating-bar-row">
                                <span className="rating-bar-label">{star} ★</span>
                                <div className="rating-bar-track">
                                    <div
                                        className="rating-bar-fill"
                                        style={{
                                            width: `${pct}%`,
                                            background: star >= 4 ? 'var(--green)' : star === 3 ? '#e6a817' : 'var(--red)'
                                        }}
                                    />
                                </div>
                                <span className="rating-bar-count">{count}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Sort */}
            {totalReviews > 1 && (
                <div className="reviews-sort">
                    <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="sort-select">
                        <option value="newest">Newest First</option>
                        <option value="oldest">Oldest First</option>
                        <option value="highest">Highest Rated</option>
                        <option value="lowest">Lowest Rated</option>
                    </select>
                </div>
            )}

            {/* Reviews List */}
            {loading ? (
                <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: '.88rem' }}>
                    Loading reviews...
                </div>
            ) : totalReviews === 0 ? (
                <div className="reviews-empty">
                    <p>No reviews yet. Be the first to review this product!</p>
                </div>
            ) : (
                <div className="reviews-list">
                    {reviews.map((review, idx) => (
                        <div key={review.id || idx} className="review-card" style={{ animationDelay: `${idx * .05}s` }}>
                            <div className="review-card-top">
                                <div className="review-rating-badge" style={{
                                    background: review.rating >= 4 ? 'var(--green)' : review.rating === 3 ? '#e6a817' : 'var(--red)'
                                }}>
                                    {review.rating} ★
                                </div>
                                {review.title && <span className="review-title">{review.title}</span>}
                            </div>

                            <p className="review-comment">{review.comment}</p>

                            <div className="review-meta">
                                <span className="review-author">{review.reviewer_name}</span>
                                <span className="review-date">
                                    {new Date(review.created_at).toLocaleDateString('en-IN', {
                                        day: 'numeric', month: 'short', year: 'numeric'
                                    })}
                                </span>
                            </div>

                            {review.helpful !== undefined && (
                                <div className="review-helpful">
                                    <span style={{ fontSize: '.75rem', color: 'var(--text-muted)' }}>
                                        {review.helpful} people found this helpful
                                    </span>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default ReviewSection;
