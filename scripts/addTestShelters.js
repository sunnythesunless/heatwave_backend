const mongoose = require('mongoose');
const Shelter = require('../models/Shelter');
require('dotenv').config();

const uttarakhandShelters = [
  {
    name: "Dehradun Multi-Hazard Shelter",
    address: {
      street: "Near Uttarakhand Secretariat, Rajpur Road",
      city: "Dehradun",
      state: "Uttarakhand",
      zipCode: "248001"
    },
    location: {
      type: "Point",
      coordinates: [78.0339, 30.3165]
    },
    contact: {
      phone: "+91-135-2710334",
      email: "dusdma@uttarakhand.gov.in"
    },
    facilities: ["Emergency Beds", "Food", "Water", "Medical Aid", "Sanitation"],
    capacity: { total: 500, current: 200 },
    operatingHours: { open: "24 hours", close: "24 hours", is24Hours: true },
    status: "Open",
    createdBy: new mongoose.Types.ObjectId(),
    notes: "Multi-hazard shelter for natural disasters including floods, landslides, and heatwaves. Priority given to vulnerable groups including women, children, and elderly. Basic medical and sanitation facilities available."
  },
  {
    name: "Haridwar Flood Relief Center",
    address: {
      street: "Near Har ki Pauri, Haridwar",
      city: "Haridwar",
      state: "Uttarakhand",
      zipCode: "249401"
    },
    location: {
      type: "Point",
      coordinates: [78.1635, 29.9457]
    },
    contact: {
      phone: "+91-1334-223999",
      email: "relief.haridwar@uttarakhand.gov.in"
    },
    facilities: ["Shelter", "Food", "Water", "Emergency Health Services"],
    capacity: { total: 400, current: 350 },
    operatingHours: { open: "06:00", close: "22:00" },
    status: "Open",
    createdBy: new mongoose.Types.ObjectId(),
    notes: "Temporary relief center operating especially during monsoon for flood victims. Registration on site is mandatory. COVID protocols enforced."
  },
  {
    name: "Rishikesh Pilgrim Relief Shelter",
    address: {
      street: "Near Triveni Ghat, Rishikesh",
      city: "Rishikesh",
      state: "Uttarakhand",
      zipCode: "249201"
    },
    location: {
      type: "Point",
      coordinates: [78.2676, 30.0869]
    },
    contact: {
      phone: "+91-135-2440111",
      email: "shelter.rishikesh@uttarakhand.gov.in"
    },
    facilities: ["Beds", "Food", "Drinking Water", "Medical Assistance"],
    capacity: { total: 300, current: 275 },
    operatingHours: { open: "24 hours", close: "24 hours", is24Hours: true },
    status: "Open",
    createdBy: new mongoose.Types.ObjectId(),
    notes: "Shelter for stranded pilgrims during disasters and adverse weather. Essential medical facilities and sanitation maintained."
  },
  {
    name: "Tehri Garhwal Emergency Shelter",
    address: {
      street: "Municipal Ground, Tehri",
      city: "Tehri Garhwal",
      state: "Uttarakhand",
      zipCode: "249001"
    },
    location: {
      type: "Point",
      coordinates: [78.4453, 30.3838]
    },
    contact: {
      phone: "+91-135-26233433",
      email: "emergency.tehri@uttarakhand.gov.in"
    },
    facilities: ["Food", "Water", "Beds", "Medical Aid", "Sanitation"],
    capacity: { total: 400, current: 150 },
    operatingHours: { open: "06:00", close: "22:00" },
    status: "Open",
    createdBy: new mongoose.Types.ObjectId(),
    notes: "Used for flood and landslide relief. Admission requires registration with local authorities."
  },
  {
    name: "Chamoli Hills Disaster Shelter",
    address: {
      street: "Near District Headquarters",
      city: "Chamoli",
      state: "Uttarakhand",
      zipCode: "246401"
    },
    location: {
      type: "Point",
      coordinates: [79.4344, 30.6941]
    },
    contact: {
      phone: "+91-135-22251437",
      email: "relief.chamoli@uttarakhand.gov.in"
    },
    facilities: ["Emergency Shelter", "Medical Aid", "Food", "Water"],
    capacity: { total: 350, current: 300 },
    operatingHours: { open: "24 hours", close: "24 hours", is24Hours: true },
    status: "Open",
    createdBy: new mongoose.Types.ObjectId(),
    notes: "Shelter for use during cloudbursts and landslides. Evacuation assistance available."
  },
  {
    name: "Nainital Flood Relief Camp",
    address: {
      street: "Near Nainital Lake",
      city: "Nainital",
      state: "Uttarakhand",
      zipCode: "263001"
    },
    location: {
      type: "Point",
      coordinates: [79.4636, 29.3919]
    },
    contact: {
      phone: "+91-5942-231179",
      email: "relief.nainital@uttarakhand.gov.in"
    },
    facilities: ["Shelter", "Food", "Water", "Medical Aid"],
    capacity: { total: 250, current: 200 },
    operatingHours: { open: "06:00", close: "22:00" },
    status: "Open",
    createdBy: new mongoose.Types.ObjectId(),
    notes: "Shelter mainly activated during floods and landslides."
  },
  {
    name: "Pithoragarh Disaster Relief Shelter",
    address: {
      street: "Near District Collector Office",
      city: "Pithoragarh",
      state: "Uttarakhand",
      zipCode: "262501"
    },
    location: {
      type: "Point",
      coordinates: [80.1338, 29.5848]
    },
    contact: {
      phone: "+91-5964-228050",
      email: "relief.pithoragarh@uttarakhand.gov.in"
    },
    facilities: ["Food", "Beds", "Medical Facilities", "Water"],
    capacity: { total: 300, current: 180 },
    operatingHours: { open: "06:00", close: "22:00" },
    status: "Open",
    createdBy: new mongoose.Types.ObjectId(),
    notes: "For victims of natural disasters including flash floods."
  },
  {
    name: "Almora Emergency Shelter",
    address: {
      street: "Near Almora Bus Station",
      city: "Almora",
      state: "Uttarakhand",
      zipCode: "263601"
    },
    location: {
      type: "Point",
      coordinates: [79.5975, 29.5970]
    },
    contact: {
      phone: "+91-5962-237874",
      email: "shelter.almora@uttarakhand.gov.in"
    },
    facilities: ["Beds", "Food", "Medical Aid", "Water"],
    capacity: { total: 220, current: 110 },
    operatingHours: { open: "24 hours", close: "24 hours", is24Hours: true },
    status: "Open",
    createdBy: new mongoose.Types.ObjectId(),
    notes: "24-hour shelter for emergency evacuation during disasters."
  },
  {
    name: "Uttarkashi Disaster Relief Camp",
    address: {
      street: "Near Uttarkashi Municipal Office",
      city: "Uttarkashi",
      state: "Uttarakhand",
      zipCode: "249193"
    },
    location: {
      type: "Point",
      coordinates: [78.4542, 30.7265]
    },
    contact: {
      phone: "+91-1342-262497",
      email: "relief.uttarkashi@uttarakhand.gov.in"
    },
    facilities: ["Shelter", "Food", "Water", "Medical Aid", "Sanitation"],
    capacity: { total: 350, current: 275 },
    operatingHours: { open: "24 hours", close: "24 hours", is24Hours: true },
    status: "Open",
    createdBy: new mongoose.Types.ObjectId(),
    notes: "Primarily for landslide and flood victims, with available medical facilities."
  }
];

const addUttarakhandShelters = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    await Shelter.deleteMany({}); // Clear existing data
    await Shelter.insertMany(uttarakhandShelters);
    console.log('🏠 Added 10 Uttarakhand shelters successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

addUttarakhandShelters();
