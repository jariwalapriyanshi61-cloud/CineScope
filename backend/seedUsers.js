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

    let added = 0;
    let updated = 0;
    let skipped = 0;

    for (const name of demoUsers) {

      const firstName = name.split(" ")[0].toLowerCase();
      const email = `${firstName}@gmail.com`;

      const existingUser = await User.findOne({
        name: name
      });

      if (existingUser) {

        const duplicate = await User.findOne({
          email: email,
          _id: { $ne: existingUser._id }
        });

        if (duplicate) {
          console.log(`Email already used: ${email}`);
          skipped++;
          continue;
        }

        existingUser.email = email;
        await existingUser.save();

        console.log(`Updated: ${name} -> ${email}`);
        updated++;

      } else {

        const emailExists = await User.findOne({ email });

        if (emailExists) {
          console.log(`Already Exists: ${email}`);
          skipped++;
          continue;
        }

        await User.create({
          name,
          email,
          password: hashedPassword,
          role: "user",
          profileImage: "",
          bio: "Movie lover | CineScope community member",
          isActive: true
        });

        console.log(`Added: ${name} -> ${email}`);
        added++;
      }
    }

    console.log("--------------------------------");
    console.log(`${added} NEW USERS ADDED`);
    console.log(`${updated} USER EMAILS UPDATED`);
    console.log(`${skipped} USERS SKIPPED`);
    console.log("--------------------------------");

  } catch (error) {
    console.log("Seed Error:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("Database Disconnected.");
  }
}

seedUsers();