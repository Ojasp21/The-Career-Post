const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema({
  id: Number,
  title: String,
  role: String,
  company: String,
  location: String,
  country: String,
  experience_min: Number,
  experience_max: Number,
  salary_min: Number,
  salary_max: Number,
  job_type: String,
  company_size: Number,
  posted_date: Date,
  skills: [String],
  description: String,
  responsibilities: String,
  benefits: String,
  latitude: Number,
  longitude: Number,
  popularity: Number
});

jobSchema.index({ title: "text", description: "text", skills: "text" });
jobSchema.index({ location: 1 });
jobSchema.index({ salary_min: 1 });
jobSchema.index({ posted_date: -1 });
jobSchema.index({ title: 1 });

module.exports = mongoose.model("Job", jobSchema);