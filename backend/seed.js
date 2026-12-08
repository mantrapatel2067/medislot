require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

async function seed() {
  await connectDB();

  const doctorCount = await Doctor.countDocuments();
  if (doctorCount === 0) {
    await Doctor.insertMany([
      {
        name: 'Dr. Ananya Mehta',
        specialization: 'Cardiology',
        consultationFee: 800,
        isAvailable: true,
      },
      {
        name: 'Dr. Rohan Patel',
        specialization: 'Dermatology',
        consultationFee: 500,
        isAvailable: true,
      },
      {
        name: 'Dr. Kavita Shah',
        specialization: 'Orthopedics',
        consultationFee: 700,
        isAvailable: true,
      },
      {
        name: 'Dr. Vikram Desai',
        specialization: 'Neurology',
        consultationFee: 1000,
        isAvailable: false,
      },
    ]);
    console.log('Seeded 4 doctors (1 unavailable)');
  } else {
    console.log(`Doctors collection already has ${doctorCount} records`);
  }

  const doctorEmail = 'doctor@medislot.com';
  const existingDoctorUser = await User.findOne({ email: doctorEmail });
  if (!existingDoctorUser) {
    const hashedPassword = await bcrypt.hash('Doctor@123', 10);
    await User.create({
      name: 'Dr. Ananya Mehta',
      email: doctorEmail,
      password: hashedPassword,
      phone: '9876543210',
      role: 'doctor',
    });
    console.log('Seeded doctor account: doctor@medislot.com / Doctor@123');
  }

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
