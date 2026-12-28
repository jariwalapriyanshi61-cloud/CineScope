const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("./User");

const demoUsers = [
  "Aarav Patel",
  "Diya Shah",
  "Krish Mehta",
  "Anaya Desai",
  "Vivaan Joshi",
  "Riya Parmar",
  "Aditya Trivedi",
  "Kiara Modi",
  "Reyansh Shah",
  "Myra Patel",
  "Arjun Mehta",
  "Saanvi Desai",
  "Dev Joshi",
  "Aadhya Parmar",
  "Ishaan Modi",
  "Navya Shah",
  "Kabir Patel",
  "Sara Mehta",
  "Dhruv Desai",
  "Avni Joshi",
  "Rudra Shah",
  "Mira Patel",
  "Yash Mehta",
  "Tara Desai",
  "Om Joshi",
  "Ira Parmar",
  "Neel Modi",
  "Pari Shah",
  "Atharv Patel",
  "Aanya Mehta"
];

async function seedUsers() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected!");

    const hashedPassword = await bcrypt.hash("123456", 12);

    // Get existing emails so no user is overwritten
    const existingUsers = await User.find({}, { email: 1 });
    const existingEmails = new Set(
      existingUsers.map(user => user.email.toLowerCase())
    );

    let added = 0;

    // Find next available demo email number
    let number = 1;

    for (const name of demoUsers) {
      let email;

      do {
        email = `demo${number}@cinescope.com`;
        number++;
      } while (existingEmails.has(email));

      await User.create({
        name,
        email,
        password: hashedPassword,
        role: "user",
        profileImage: "",
        bio: "Movie lover | CineScope community member",
        isActive: true
      });

      existingEmails.add(email);
      added++;

      console.log(`Added: ${name} - ${email}`);
    }

    console.log("--------------------------------");
    console.log(`${added} NEW USERS ADDED SUCCESSFULLY!`);
    console.log("Password for all new users: 123456");
    console.log("--------------------------------");

  } catch (error) {
    console.log("Seed Error:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("Database Disconnected.");
  }
}

seedUsers();