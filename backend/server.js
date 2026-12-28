const express = require("express");
const cors = require("cors");
require("dotenv").config();

const mongoose = require("mongoose");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("./User");
const Review = require("./Review");
const { protect, adminOnly } = require("./middleware/authMiddleware");

const app = express();

// ===============================
// MIDDLEWARE
// ===============================

app.use(cors());
app.use(express.json({ limit: "2mb" }));

app.use((req, res, next) => {
  console.log("API REQUEST:", req.method, req.originalUrl);
  next();
});

// ===============================
// UPLOADS FOLDER
// ===============================

const uploadDir = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

app.use("/uploads", express.static(uploadDir));

// ===============================
// MULTER STORAGE
// ===============================

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    const uniqueName =
      Date.now() +
      "-" +
      Math.round(Math.random() * 1e9) +
      extension;

    cb(null, uniqueName);
  }
});

const allowedImageTypes = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp"
};

const fileFilter = (req, file, cb) => {
  const extension = path.extname(file.originalname).toLowerCase();
  const expectedMimeType = allowedImageTypes[extension];

  if (expectedMimeType && file.mimetype === expectedMimeType) {
    return cb(null, true);
  }

  cb(new Error("Only JPG, JPEG, PNG and WEBP images are allowed!"));
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 1
  }
});

// ===============================
// MOVIE SCHEMA
// ===============================

const movieSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      default: ""
    },

    genre: {
      type: String,
      default: "Other"
    },

    releaseYear: Number,

    poster: String,

    rating: {
      type: Number,
      default: 0
    },

    director: {
      type: String,
      default: ""
    },

    language: {
      type: String,
      default: "Hindi"
    },

    cast: {
      type: [String],
      default: []
    }
  },
  { timestamps: true }
);

const Movie = mongoose.model("Movie", movieSchema);

// ===============================
// USER REGISTRATION
// ===============================

app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "All fields are required!"
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters!"
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered!"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const newUser = new User({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword
    });

    await newUser.save();

    res.status(201).json({
      message: "Account created successfully!"
    });

  } catch (error) {
    res.status(500).json({
      message: "Registration failed!",
      error: error.message
    });
  }
});

// ===============================
// USER LOGIN
// ===============================

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "Email and password are required!"
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim()
    });

    if (!user || !user.isActive) {
      return res.status(401).json({
        message: "Invalid email or password!"
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password!"
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing in environment variables.");
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login successful!",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profileImage: user.profileImage,
        bio: user.bio
      }
    });

  } catch (error) {
    res.status(500).json({
      message: "Login failed!",
      error: error.message
    });
  }
});

// ===============================
// GET LOGGED-IN USER
// ===============================

app.get("/api/auth/me", protect, async (req, res) => {
  try {
    res.json({
      user: req.user
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// ===============================
// UPDATE USER PROFILE
// ===============================

app.put("/api/auth/profile", protect, async (req, res) => {
  try {
    const { name, bio, profileImage } = req.body;

    const updateData = {};

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          message: "Valid name is required."
        });
      }

      updateData.name = name.trim();
    }

    if (bio !== undefined) {
      if (typeof bio !== "string") {
        return res.status(400).json({
          message: "Invalid bio."
        });
      }

      updateData.bio = bio.trim();
    }

    if (profileImage !== undefined) {
      if (typeof profileImage !== "string") {
        return res.status(400).json({
          message: "Invalid profile image."
        });
      }

      updateData.profileImage = profileImage;
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updateData },
      {
        new: true,
        runValidators: true
      }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found."
      });
    }

    res.json({
      message: "Profile updated successfully!",
      user
    });

  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
});

// ===============================
// CHANGE ADMIN PASSWORD
// ===============================

app.put(
  "/api/auth/change-password",
  protect,
  adminOnly,
  async (req, res) => {
    try {
      const { currentPassword, newPassword } = req.body;

      if (
        typeof currentPassword !== "string" ||
        typeof newPassword !== "string" ||
        !currentPassword ||
        !newPassword
      ) {
        return res.status(400).json({
          message: "All fields are required!"
        });
      }

      if (newPassword.length < 6) {
        return res.status(400).json({
          message: "New password must be at least 6 characters!"
        });
      }

      const user = await User.findById(req.user._id);

      if (!user) {
        return res.status(404).json({
          message: "Admin account not found."
        });
      }

      const isMatch = await bcrypt.compare(
        currentPassword,
        user.password
      );

      if (!isMatch) {
        return res.status(400).json({
          message: "Current password is incorrect!"
        });
      }

      user.password = await bcrypt.hash(newPassword, 12);

      await user.save();

      res.json({
        message: "Password changed successfully!"
      });

    } catch (error) {
      res.status(500).json({
        message: error.message
      });
    }
  }
);

// ===============================
// ADMIN PROFILE PHOTO UPLOAD
// ===============================

app.post(
  "/api/auth/profile-image",
  protect,
  adminOnly,
  upload.single("profileImage"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          message: "Please select a profile image."
        });
      }

      const imagePath = `/uploads/${req.file.filename}`;

      const user = await User.findByIdAndUpdate(
        req.user._id,
        {
          profileImage: imagePath
        },
        {
          new: true
        }
      ).select("-password");

      if (!user) {
        return res.status(404).json({
          message: "Admin account not found."
        });
      }

      res.json({
        message: "Profile photo uploaded successfully!",
        user
      });

    } catch (error) {
      res.status(500).json({
        message: error.message
      });
    }
  }
);

// ===============================
// ADMIN DASHBOARD
// ===============================

app.get(
  "/api/admin/dashboard",
  protect,
  adminOnly,
  async (req, res) => {
    try {
      const totalUsers = await User.countDocuments();

      const activeUsers = await User.countDocuments({
        isActive: true
      });

      const totalMovies = await Movie.countDocuments();
      const totalReviews = await Review.countDocuments();

      res.json({
        message: "Admin Dashboard Data",
        totalUsers,
        activeUsers,
        totalMovies,
        totalReviews
      });

    } catch (error) {
      res.status(500).json({
        message: error.message
      });
    }
  }
);

// ===============================
// ADMIN - GET ALL USERS
// ===============================

app.get(
  "/api/admin/users",
  protect,
  adminOnly,
  async (req, res) => {
    try {
      const users = await User.find()
        .select("-password")
        .sort({ createdAt: -1 });

      res.json(users);

    } catch (error) {
      res.status(500).json({
        message: error.message
      });
    }
  }
);

// ===============================
// ADMIN - UPDATE USER STATUS
// ===============================

app.patch(
  "/api/admin/users/:id/status",
  protect,
  adminOnly,
  async (req, res) => {
    try {
      const { isActive } = req.body;

      if (typeof isActive !== "boolean") {
        return res.status(400).json({
          message: "Valid user status is required."
        });
      }

      const user = await User.findByIdAndUpdate(
        req.params.id,
        { isActive },
        {
          new: true,
          runValidators: true
        }
      ).select("-password");

      if (!user) {
        return res.status(404).json({
          message: "User not found."
        });
      }

      res.json({
        message: isActive
          ? "User activated successfully!"
          : "User blocked successfully!",
        user
      });

    } catch (error) {
      res.status(400).json({
        message: error.message
      });
    }
  }
);

// ===============================
// TEST ROUTE
// ===============================

app.get("/", (req, res) => {
  res.send("Welcome to CineScope API!");
});

// ===============================
// UPLOAD POSTER
// ===============================

app.post(
  "/api/upload-poster",
  protect,
  adminOnly,
  upload.single("poster"),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        message: "Please select an image."
      });
    }

    res.status(201).json({
      message: "Poster uploaded successfully!",
      poster: `/uploads/${req.file.filename}`
    });
  }
);

// ===============================
// GET ALL MOVIES
// ===============================

app.get("/api/movies", async (req, res) => {
  try {
    const movies = await Movie.find().sort({
      createdAt: -1
    });

    res.json(movies);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// ===============================
// ADD MOVIE - ADMIN ONLY
// ===============================

app.post(
  "/api/movies",
  protect,
  adminOnly,
  async (req, res) => {
    try {
      const movie = new Movie(req.body);
      const savedMovie = await movie.save();

      res.status(201).json(savedMovie);

    } catch (error) {
      res.status(400).json({
        message: error.message
      });
    }
  }
);

// ===============================
// GET SINGLE MOVIE
// ===============================

app.get("/api/movies/:id", async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);

    if (!movie) {
      return res.status(404).json({
        message: "Movie not found"
      });
    }

    res.json(movie);

  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
});

// ===============================
// UPDATE MOVIE - ADMIN ONLY
// ===============================

app.put(
  "/api/movies/:id",
  protect,
  adminOnly,
  async (req, res) => {
    try {
      const movie = await Movie.findByIdAndUpdate(
        req.params.id,
        req.body,
        {
          new: true,
          runValidators: true
        }
      );

      if (!movie) {
        return res.status(404).json({
          message: "Movie not found"
        });
      }

      res.json(movie);

    } catch (error) {
      res.status(400).json({
        message: error.message
      });
    }
  }
);

// ===============================
// DELETE MOVIE + RELATED REVIEWS - ADMIN ONLY
// ===============================

app.delete(
  "/api/movies/:id",
  protect,
  adminOnly,
  async (req, res) => {
    try {
      const movie = await Movie.findById(req.params.id);

      if (!movie) {
        return res.status(404).json({
          message: "Movie not found"
        });
      }

      const deletedReviews = await Review.deleteMany({
        movie: movie._id
      });

      await Movie.findByIdAndDelete(movie._id);

      res.json({
        message: "Movie and related reviews deleted successfully!",
        deletedReviews: deletedReviews.deletedCount
      });

    } catch (error) {
      res.status(400).json({
        message: error.message
      });
    }
  }
);

// ===============================
// ADD MOVIE REVIEW
// ===============================

app.post("/api/reviews/:movieId", protect, async (req, res) => {
  try {
    const { rating, comment } = req.body;

    const movie = await Movie.findById(req.params.movieId);

    if (!movie) {
      return res.status(404).json({
        message: "Movie not found"
      });
    }

    const numericRating = Number(rating);

    if (
      rating === undefined ||
      rating === null ||
      rating === "" ||
      !Number.isFinite(numericRating) ||
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 10 ||
      typeof comment !== "string" ||
      !comment.trim()
    ) {
      return res.status(400).json({
        message: "Valid rating (1-10) and comment are required"
      });
    }

    const review = await Review.create({
      movie: movie._id,
      user: req.user._id,
      userName: req.user.name,
      rating: numericRating,
      comment: comment.trim()
    });

    res.status(201).json({
      message: "Review added successfully",
      review
    });

  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
});

// ===============================
// GET MOVIE REVIEWS
// ===============================

app.get("/api/reviews/:movieId", async (req, res) => {
  try {
    const reviews = await Review.find({
      movie: req.params.movieId
    }).sort({ createdAt: -1 });

    res.json(reviews);

  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
});

// ===============================
// GET LOGGED-IN USER REVIEWS
// ===============================

app.get("/api/user/reviews", protect, async (req, res) => {
  try {
    const reviews = await Review.find({
      user: req.user._id
    })
      .populate("movie", "title poster genre releaseYear")
      .sort({ createdAt: -1 });

    res.json(reviews);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// ===============================
// ADMIN - GET ALL REVIEWS
// ===============================

app.get(
  "/api/admin/reviews",
  protect,
  adminOnly,
  async (req, res) => {
    try {
      const reviews = await Review.find()
        .populate("movie", "title poster")
        .populate("user", "name email")
        .sort({ createdAt: -1 });

      res.json(reviews);

    } catch (error) {
      res.status(500).json({
        message: error.message
      });
    }
  }
);

// ===============================
// DELETE REVIEW - ADMIN ONLY
// ===============================

app.delete(
  "/api/reviews/:id",
  protect,
  adminOnly,
  async (req, res) => {
    try {
      const review = await Review.findByIdAndDelete(
        req.params.id
      );

      if (!review) {
        return res.status(404).json({
          message: "Review not found"
        });
      }

      res.json({
        message: "Review deleted successfully"
      });

    } catch (error) {
      res.status(400).json({
        message: error.message
      });
    }
  }
);

// ===============================
// ERROR HANDLER
// ===============================

app.use((error, req, res, next) => {
  console.error("SERVER ERROR:", error.message);

  if (res.headersSent) {
    return next(error);
  }

  res.status(error instanceof multer.MulterError ? 400 : 400).json({
    message: error.message || "Something went wrong!"
  });
});

// ===============================
// CONNECT DATABASE
// ===============================

const PORT = process.env.PORT || 5000;

if (!process.env.MONGO_URI) {
  console.error("MONGO_URI is missing in environment variables.");
  process.exit(1);
}

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully!");

    app.listen(PORT, () => {
      console.log(`CineScope Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.log(
      "MongoDB Connection Error:",
      error.message
    );
  });