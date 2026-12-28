const mongoose = require("mongoose");
require("dotenv").config();

const User = require("./User");
const Review = require("./Review");

const movieSchema = new mongoose.Schema({
  title: String,
  description: String,
  genre: String,
  releaseYear: Number,
  poster: String,
  rating: Number
});

const Movie =
  mongoose.models.Movie ||
  mongoose.model("Movie", movieSchema);

const comments = [
  "Amazing movie! I enjoyed every moment.",
  "Great story and wonderful performances.",
  "One of my favourite movies. Highly recommended!",
  "Excellent direction and beautiful cinematography.",
  "The story was interesting and entertaining.",
  "A must-watch movie for everyone.",
  "Loved the acting and background music.",
  "Very emotional and inspiring movie.",
  "The movie kept me entertained throughout.",
  "Brilliant experience. I would watch it again.",
  "Fantastic screenplay and excellent characters.",
  "Really enjoyed the movie with my family.",
  "A beautiful story with a meaningful message.",
  "The visuals and music were outstanding.",
  "One of the best movies I have watched.",
  "Good movie with a memorable ending.",
  "The performances made this movie special.",
  "Interesting concept and great execution.",
  "Totally worth watching!",
  "A wonderful cinematic experience.",
  "I loved the story and the characters.",
  "Very entertaining from beginning to end.",
  "Excellent movie. Highly recommended!",
  "The direction was impressive.",
  "A memorable movie with great performances.",
  "Great entertainment and an engaging story.",
  "The movie exceeded my expectations.",
  "Amazing visuals and powerful storytelling.",
  "Really good movie. Definitely worth watching.",
  "A fantastic movie experience!"
];

async function seedReviews() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected!");

    const users = await User.find({
      email: { $regex: /@cinescope\.com$/i },
      role: "user"
    }).sort({ createdAt: 1 });

    const movies = await Movie.find().sort({ title: 1 });

    if (users.length === 0) {
      throw new Error("No demo users found. Run node seedUsers.js first.");
    }

    if (movies.length === 0) {
      throw new Error("No movies found in database.");
    }

    let added = 0;
    let skipped = 0;
    let commentIndex = 0;

    // Add 30 reviews using different user/movie combinations
    for (let i = 0; i < comments.length; i++) {
      let reviewAdded = false;

      for (let attempt = 0; attempt < users.length * movies.length; attempt++) {
        const userIndex = (i + attempt) % users.length;
        const movieIndex = (i + attempt) % movies.length;

        const user = users[userIndex];
        const movie = movies[movieIndex];

        const exists = await Review.findOne({
          user: user._id,
          movie: movie._id
        });

        if (exists) {
          continue;
        }

        await Review.create({
          movie: movie._id,
          user: user._id,
          userName: user.name,
          rating: 7 + (commentIndex % 4),
          comment: comments[commentIndex]
        });

        console.log(`Review added: ${user.name} - ${movie.title}`);

        added++;
        commentIndex++;
        reviewAdded = true;
        break;
      }

      if (!reviewAdded) {
        skipped++;
      }
    }

    console.log("--------------------------------");
    console.log(`New reviews added: ${added}`);
    console.log(`Reviews skipped: ${skipped}`);
    console.log("--------------------------------");

  } catch (error) {
    console.log("Seed Error:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("Database Disconnected.");
  }
}

seedReviews();