const mongoose = require("mongoose");
require("dotenv").config();

const movieSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    genre: String,
    releaseYear: Number,
    poster: String,
    rating: Number,
    director: String,
    language: String,
    cast: [String]
  },
  { timestamps: true }
);

const Movie = mongoose.models.Movie ||
  mongoose.model("Movie", movieSchema);

// 100 MOVIES
const movies = [
  // BOLLYWOOD - 50
  ["Gully Boy", "Drama", 2019, 7.9],
  ["Shershaah", "War", 2021, 8.3],
  ["Uri: The Surgical Strike", "Action", 2019, 8.2],
  ["Chhichhore", "Comedy", 2019, 8.3],
  ["Article 15", "Crime", 2019, 8.1],
  ["Bhaag Milkha Bhaag", "Sports", 2013, 8.2],
  ["Rang De Basanti", "Drama", 2006, 8.1],
  ["Dil Chahta Hai", "Comedy", 2001, 8.1],
  ["Rockstar", "Romance", 2011, 7.7],
  ["Yeh Jawaani Hai Deewani", "Romance", 2013, 7.2],
  ["Jab We Met", "Romance", 2007, 7.9],
  ["Kal Ho Naa Ho", "Romance", 2003, 7.9],
  ["Veer-Zaara", "Romance", 2004, 7.8],
  ["My Name Is Khan", "Drama", 2010, 7.9],
  ["Raanjhanaa", "Romance", 2013, 7.6],
  ["Kapoor & Sons", "Drama", 2016, 7.7],
  ["Badhaai Ho", "Comedy", 2018, 7.9],
  ["Stree", "Horror", 2018, 7.5],
  ["Tumbbad", "Horror", 2018, 8.2],
  ["Bhool Bhulaiyaa", "Horror", 2007, 7.4],
  ["Welcome", "Comedy", 2007, 7.0],
  ["Hera Pheri", "Comedy", 2000, 8.2],
  ["Phir Hera Pheri", "Comedy", 2006, 7.2],
  ["OMG: Oh My God!", "Comedy", 2012, 8.1],
  ["Special 26", "Thriller", 2013, 8.0],
  ["Baby", "Action", 2015, 7.9],
  ["A Wednesday!", "Thriller", 2008, 8.1],
  ["Neerja", "Drama", 2016, 7.6],
  ["Piku", "Comedy", 2015, 7.6],
  ["Hindi Medium", "Comedy", 2017, 7.8],
  ["English Vinglish", "Drama", 2012, 7.8],
  ["Secret Superstar", "Drama", 2017, 7.8],
  ["Super 30", "Drama", 2019, 7.9],
  ["Chakda Xpress", "Sports", 2023, 7.0],
  ["Sardar Udham", "History", 2021, 8.3],
  ["Sam Bahadur", "Biography", 2023, 7.7],
  ["12th Fail", "Drama", 2023, 8.8],
  ["Laapataa Ladies", "Comedy", 2024, 8.4],
  ["Jawan", "Action", 2023, 7.0],
  ["Pathaan", "Action", 2023, 5.9],
  ["Animal", "Action", 2023, 6.2],
  ["Brahmastra", "Fantasy", 2022, 5.6],
  ["Gangubai Kathiawadi", "Crime", 2022, 7.8],
  ["Rocky Aur Rani Kii Prem Kahaani", "Romance", 2023, 6.8],
  ["Dunki", "Comedy", 2023, 6.5],
  ["Fighter", "Action", 2024, 6.2],
  ["Drishyam 2", "Thriller", 2022, 8.2],
  ["Kantara", "Action", 2022, 8.2],
  ["Vikram", "Action", 2022, 8.3],
  ["Soorarai Pottru", "Drama", 2020, 8.7],

  // HOLLYWOOD - 50
  ["Pulp Fiction", "Crime", 1994, 8.9],
  ["Fight Club", "Drama", 1999, 8.8],
  ["The Prestige", "Mystery", 2006, 8.5],
  ["Whiplash", "Drama", 2014, 8.5],
  ["The Green Mile", "Drama", 1999, 8.6],
  ["Goodfellas", "Crime", 1990, 8.7],
  ["Se7en", "Thriller", 1995, 8.6],
  ["The Departed", "Crime", 2006, 8.5],
  ["The Silence of the Lambs", "Thriller", 1991, 8.6],
  ["Saving Private Ryan", "War", 1998, 8.6],
  ["The Wolf of Wall Street", "Drama", 2013, 8.2],
  ["Shutter Island", "Mystery", 2010, 8.2],
  ["The Truman Show", "Drama", 1998, 8.2],
  ["A Beautiful Mind", "Biography", 2001, 8.2],
  ["Catch Me If You Can", "Crime", 2002, 8.1],
  ["The Grand Budapest Hotel", "Comedy", 2014, 8.1],
  ["Django Unchained", "Western", 2012, 8.5],
  ["Inglourious Basterds", "War", 2009, 8.4],
  ["The Pianist", "Drama", 2002, 8.5],
  ["The Intouchables", "Comedy", 2011, 8.5],
  ["Mad Max: Fury Road", "Action", 2015, 8.1],
  ["John Wick", "Action", 2014, 7.4],
  ["Mission: Impossible - Fallout", "Action", 2018, 7.7],
  ["Edge of Tomorrow", "Sci-Fi", 2014, 7.9],
  ["The Martian", "Sci-Fi", 2015, 8.0],
  ["Gravity", "Sci-Fi", 2013, 7.7],
  ["Arrival", "Sci-Fi", 2016, 7.9],
  ["Blade Runner 2049", "Sci-Fi", 2017, 8.0],
  ["Tenet", "Sci-Fi", 2020, 7.3],
  ["Ready Player One", "Sci-Fi", 2018, 7.4],
  ["The Batman", "Action", 2022, 7.8],
  ["Logan", "Action", 2017, 8.1],
  ["Deadpool", "Action", 2016, 8.0],
  ["Guardians of the Galaxy", "Action", 2014, 8.0],
  ["Iron Man", "Action", 2008, 7.9],
  ["Black Panther", "Action", 2018, 7.3],
  ["Doctor Strange", "Fantasy", 2016, 7.5],
  ["Thor: Ragnarok", "Action", 2017, 7.9],
  ["The Incredibles", "Animation", 2004, 8.0],
  ["Inside Out", "Animation", 2015, 8.1],
  ["Up", "Animation", 2009, 8.3],
  ["WALL-E", "Animation", 2008, 8.4],
  ["Ratatouille", "Animation", 2007, 8.1],
  ["Shrek", "Animation", 2001, 7.9],
  ["How to Train Your Dragon", "Animation", 2010, 8.1],
  ["Kung Fu Panda", "Animation", 2008, 7.6],
  ["Frozen", "Animation", 2013, 7.4],
  ["The Notebook", "Romance", 2004, 7.8],
  ["La La Land", "Romance", 2016, 8.0],
  ["The Fault in Our Stars", "Romance", 2014, 7.7]
];

const delay = (ms) =>
  new Promise(resolve => setTimeout(resolve, ms));

function normalizeTitle(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

// Search the official TMDB movie database
async function getPoster(title, year) {
  try {
    const apiKey = process.env.TMDB_API_KEY;

    if (!apiKey) {
      throw new Error("TMDB_API_KEY missing in backend/.env");
    }

    const url = new URL(
      "https://api.themoviedb.org/3/search/movie"
    );

    url.searchParams.set("api_key", apiKey);
    url.searchParams.set("query", title);
    url.searchParams.set("year", String(year));
    url.searchParams.set("include_adult", "false");
    url.searchParams.set("language", "en-US");

    const response = await fetch(url);

    if (!response.ok) {
      console.log(
        "TMDB API Error:",
        response.status,
        title
      );
      return "";
    }

    const data = await response.json();

    const targetTitle = normalizeTitle(title);

    const matches = (data.results || []).filter(movie => {
      const movieTitle = normalizeTitle(movie.title || "");
      const originalTitle = normalizeTitle(
        movie.original_title || ""
      );

      return (
        movieTitle === targetTitle ||
        originalTitle === targetTitle
      );
    });

    const selected = matches.find(movie =>
      movie.poster_path &&
      movie.release_date &&
      Number(movie.release_date.slice(0, 4)) === Number(year)
    ) || matches.find(movie => movie.poster_path);

    if (!selected) {
      console.log("POSTER NOT FOUND:", title);
      return "";
    }

    const posterUrl =
      "https://image.tmdb.org/t/p/w500" +
      selected.poster_path;

    console.log("POSTER FOUND:", title);

    return posterUrl;

  } catch (error) {
    console.log("POSTER ERROR:", title, error.message);
    return "";
  }
}

async function seedMovies() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI missing in backend/.env");
    }

    if (!process.env.TMDB_API_KEY) {
      throw new Error("TMDB_API_KEY missing in backend/.env");
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected Successfully!");

    let added = 0;
    let skipped = 0;
    let postersUpdated = 0;
    let postersMissing = 0;

    // STEP 1: ADD ONLY MISSING MOVIES
    console.log("\nChecking 100 new movies...");

    for (const [title, genre, releaseYear, rating] of movies) {
      const escapedTitle = title.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      const exists = await Movie.findOne({
        title: {
          $regex: new RegExp("^" + escapedTitle + "$", "i")
        }
      });

      if (exists) {
        skipped++;
        console.log("Already exists:", title);
        continue;
      }

      await Movie.create({
        title,
        genre,
        releaseYear,
        rating,
        description:
          `${title} is a ${genre} movie released in ${releaseYear}.`,
        poster: "",
        language: "English"
      });

      added++;
      console.log("Added:", title);
    }

    // STEP 2: UPDATE POSTERS FOR ALL DATABASE MOVIES
    console.log("\nFetching TMDB posters for all movies...");

    const allMovies = await Movie.find();

    console.log("Total movies to check:", allMovies.length);

    for (const movie of allMovies) {
      console.log("\nSearching:", movie.title);

      const poster = await getPoster(
        movie.title,
        movie.releaseYear
      );

      if (poster) {
        movie.poster = poster;
        await movie.save();
        postersUpdated++;
      } else {
        postersMissing++;
      }

      // Keep requests within a reasonable rate
      await delay(300);
    }

    const total = await Movie.countDocuments();

    console.log("\n================================");
    console.log("NEW MOVIES ADDED:", added);
    console.log("DUPLICATES SKIPPED:", skipped);
    console.log("POSTERS UPDATED:", postersUpdated);
    console.log("POSTERS NOT FOUND:", postersMissing);
    console.log("TOTAL MOVIES IN DATABASE:", total);
    console.log("================================");

  } catch (error) {
    console.error("\nSEED ERROR:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB Disconnected.");
  }
}

seedMovies();