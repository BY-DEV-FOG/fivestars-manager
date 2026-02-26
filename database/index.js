const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

mongoose.set('strictQuery', false);

const ratingSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true,
    },
    username: {
        type: String,
        required: true,
    },
    ticketId: {
        type: String,
        required: true,
    },
    ticketType: {
        type: String,
        required: true,
    },
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5,
    },
    language: {
        type: String,
        enum: ['spanish', 'english'],
        required: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

const Rating = mongoose.model('Rating', ratingSchema);

const reviewSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true,
    },
    username: {
        type: String,
        required: true,
    },
    url: {
        type: String,
        required: true,
    },
    comment: {
        type: String,
        required: true,
    },
    extra: {
        type: String,
    },
    isAssigned: {
        type: Boolean,
        default: false,
    },
    assignedTo: {
        type: String,
        default: null,
    },
    assignedAt: {
        type: Date,
        default: null,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

const Review = mongoose.model('Review', reviewSchema);

async function connectDatabase() {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error('MONGODB_URI no está configurado en .env');
        }

        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Conectado a MongoDB');
    } catch (error) {
        console.error('❌ Error conectando a MongoDB:', error);
        process.exit(1);
    }
}

async function saveRating(userId, username, ticketId, ticketType, rating, language) {
    try {
        const newRating = new Rating({
            userId,
            username,
            ticketId,
            ticketType,
            rating,
            language,
        });

        await newRating.save();
        console.log(`✅ Calificación guardada: ${username} - ${rating}⭐`);
        return newRating;
    } catch (error) {
        console.error('Error guardando calificación:', error);
        throw error;
    }
}

async function getRatings(userId) {
    try {
        const ratings = await Rating.find({ userId });
        return ratings;
    } catch (error) {
        console.error('Error obteniendo calificaciones:', error);
        throw error;
    }
}

async function getAverageRating() {
    try {
        const result = await Rating.aggregate([
            {
                $group: {
                    _id: null,
                    averageRating: { $avg: '$rating' },
                    totalRatings: { $sum: 1 },
                },
            },
        ]);

        return result[0] || { averageRating: 0, totalRatings: 0 };
    } catch (error) {
        console.error('Error obteniendo promedio de calificaciones:', error);
        throw error;
    }
}

async function saveReview(userId, username, url, comment, extra) {
    try {
        const newReview = new Review({
            userId,
            username,
            url,
            comment,
            extra,
        });

        await newReview.save();
        console.log(`✅ Reseña guardada: ${username}`);
        return newReview;
    } catch (error) {
        console.error('Error guardando reseña:', error);
        throw error;
    }
}

async function getReviews() {
    try {
        const reviews = await Review.find().sort({ createdAt: -1 });
        return reviews;
    } catch (error) {
        console.error('Error obteniendo reseñas:', error);
        throw error;
    }
}

async function getUnassignedReview() {
    try {
        const review = await Review.findOne({ isAssigned: false });
        return review;
    } catch (error) {
        console.error('Error obteniendo reseña sin asignar:', error);
        throw error;
    }
}

async function assignReview(reviewId, userId) {
    try {
        const review = await Review.findByIdAndUpdate(
            reviewId,
            {
                isAssigned: true,
                assignedTo: userId,
                assignedAt: new Date(),
            },
            { new: true }
        );
        console.log(`✅ Reseña asignada a ${userId}`);
        return review;
    } catch (error) {
        console.error('Error asignando reseña:', error);
        throw error;
    }
}

async function releaseReview(reviewId) {
    try {
        const review = await Review.findByIdAndUpdate(
            reviewId,
            {
                isAssigned: false,
                assignedTo: null,
                assignedAt: null,
            },
            { new: true }
        );
        console.log(`✅ Reseña liberada`);
        return review;
    } catch (error) {
        console.error('Error liberando reseña:', error);
        throw error;
    }
}

async function deleteReview(reviewId) {
    try {
        const review = await Review.findByIdAndDelete(reviewId);
        if (!review) {
            throw new Error('Reseña no encontrada');
        }
        console.log(`✅ Reseña eliminada: ${reviewId}`);
        return review;
    } catch (error) {
        console.error('Error eliminando reseña:', error);
        throw error;
    }
}

module.exports = {
    connectDatabase,
    saveRating,
    getRatings,
    getAverageRating,
    Rating,
    saveReview,
    getReviews,
    getUnassignedReview,
    assignReview,
    releaseReview,
    deleteReview,
    Review,
};
