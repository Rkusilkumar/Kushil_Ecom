const express = require('express');
const router = express.Router();

// In-memory reviews store (replace with DB in production)
let reviews = {};
let reviewIdCounter = 1;

// Seed some mock reviews
function seedReviews() {
    // Will be populated when products are first reviewed
}

seedReviews();

// GET /api/reviews/:itemCode — get reviews for a product
router.get('/reviews/:itemCode', (req, res) => {
    const { itemCode } = req.params;
    const { sort } = req.query;

    let productReviews = reviews[itemCode] || [];

    // Sort
    switch (sort) {
        case 'oldest':
            productReviews.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
            break;
        case 'highest':
            productReviews.sort((a, b) => b.rating - a.rating);
            break;
        case 'lowest':
            productReviews.sort((a, b) => a.rating - b.rating);
            break;
        case 'newest':
        default:
            productReviews.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
            break;
    }

    // Calculate summary
    const total = productReviews.length;
    const avgRating = total > 0
        ? (productReviews.reduce((sum, r) => sum + r.rating, 0) / total).toFixed(1)
        : 0;

    res.json({
        success: true,
        data: productReviews,
        summary: {
            total,
            average_rating: parseFloat(avgRating),
            distribution: [5, 4, 3, 2, 1].map(star => ({
                star,
                count: productReviews.filter(r => r.rating === star).length
            }))
        }
    });
});

// POST /api/reviews/:itemCode — submit a review
router.post('/reviews/:itemCode', (req, res) => {
    const { itemCode } = req.params;
    const { reviewer_name, rating, title, comment } = req.body;

    if (!reviewer_name || !rating || !comment) {
        return res.status(400).json({
            success: false,
            error: 'Name, rating, and comment are required'
        });
    }

    if (rating < 1 || rating > 5) {
        return res.status(400).json({
            success: false,
            error: 'Rating must be between 1 and 5'
        });
    }

    const review = {
        id: `REV-${reviewIdCounter++}`,
        item_code: itemCode,
        reviewer_name: reviewer_name.trim(),
        rating: parseInt(rating),
        title: (title || '').trim(),
        comment: comment.trim(),
        helpful: 0,
        created_at: new Date().toISOString()
    };

    if (!reviews[itemCode]) reviews[itemCode] = [];
    reviews[itemCode].push(review);

    console.log(`  Review: ${review.id} | ${itemCode} | ${rating}★ by ${reviewer_name}`);

    res.json({
        success: true,
        data: review,
        message: 'Review submitted successfully'
    });
});

// POST /api/reviews/:itemCode/:reviewId/helpful — mark review as helpful
router.post('/reviews/:itemCode/:reviewId/helpful', (req, res) => {
    const { itemCode, reviewId } = req.params;
    const productReviews = reviews[itemCode] || [];
    const review = productReviews.find(r => r.id === reviewId);

    if (!review) {
        return res.status(404).json({ success: false, error: 'Review not found' });
    }

    review.helpful = (review.helpful || 0) + 1;
    res.json({ success: true, helpful: review.helpful });
});

module.exports = router;
