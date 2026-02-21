const mongoose = require("mongoose");
const fs = require("fs");
const Job = require("../src/models/Job");
require("dotenv").config();

mongoose.connect(process.env.MONGO_URI);

const jobs = JSON.parse(
    fs.readFileSync("/Users/ojaspatil/Desktop/job-search-backend/jobs_clean.json","utf-8")
);

async function loadData(){
    await Job.deleteMany({});
    await Job.insertMany(jobs);
    console.log("Jobs inserted succesfully");
    process.exit();
}

loadData();