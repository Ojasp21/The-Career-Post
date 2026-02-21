const express = require("express");
const router = express.Router();
const Job = require("../models/Job");
const redisClient = require("../../redisClient")

router.get("/search", async (req, res) => {
  try {
    const { q, location, minSalary, maxSalary, minExp, maxExp, jobType} = req.query;
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 50;
    const skip = (page-1)* limit;
    const order = req.query.order === "asc" ? 1:-1;

    //redis 
    const cacheKey = "search:" + JSON.stringify(req.query);
    const cachedData = await redisClient.get(cacheKey);
    if(cachedData){
      console.log("redis hit");
      return res.json(JSON.parse(cachedData));
    }
    
    let filter = {};
    let sort = {};

    if(req.query.sort === "salary") sort.salary_min = order;
    if(req.query.sort === "salary") sort.salary_max = order;
    if(req.query.sort === "popularity") sort.popularity = order;
    if (!req.query.sort) sort.posted_date = -1;

    if (location) filter.location = new RegExp(location, "i");
    if (jobType) filter.job_type = new RegExp(jobType, "i");

    if (minSalary || maxSalary) {
      filter.salary_min = {};
      if (minSalary) filter.salary_min.$gte = Number(minSalary);
      if (maxSalary) filter.salary_min.$lte = Number(maxSalary);
    }

    if (minExp || maxExp) {
      filter.experience_min = {};
      if (minExp) filter.experience_min.$gte = Number(minExp);
      if (maxExp) filter.experience_min.$lte = Number(maxExp);
    }

    if (q) filter.$text = { $search: q };

    let jobs;
    if(!q){
         jobs = await Job.find(filter)
      .limit(limit)
      .skip(skip)
      .sort(sort);
    }else if (q){
      let match = {...filter};

      jobs = await Job.aggregate([
        {$match : match},
        {
      $project: {
        title: 1,
        role: 1,
        company: 1,
        location: 1,
        country: 1,
        experience_min: 1,
        experience_max: 1,
        salary_min: 1,
        salary_max: 1,
        job_type: 1,
        company_size: 1,
        posted_date: 1,
        skills: 1,
        description: 1,
        responsibilities: 1,
        benefits: 1,
        latitude: 1,
        longitude: 1,
        popularity: 1,
        textScore: { $meta: "textScore" }
      }
    },
        {
          $addFields:{
            freshnessScore:{
              $divide:[
                {$subtract: [new Date(), "$posted_date"]},
                1000 * 60 * 60 * 24
              ]
            }
          }
        },

        {
          $addFields:{
            finalScore:{
                 $add:[
              {$multiply: ["$textScore",5]},
              {$multiply: ["$popularity",0.01]},
              {$multiply: ["$freshnessScore",-0.001]},
            ]
            }
          }
        },
        { $sort: { finalScore: -1 } },
        { $skip: skip },
        { $limit: limit }
      ])
    }
    //cache clear
    await redisClient.setEx(
      cacheKey,
      120,
      JSON.stringify(jobs)
    );

    res.json(jobs);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router.get("/test", async (req,res)=>{
  const jobs = await Job.find();
  res.json(jobs);
});

router.get("/autocomplete", async (req,res)=>{
  try{
    const q = req.query.q;
    
    //redis
     const cacheKey = "auto:" + q;
     const cached = await redisClient.get(cacheKey);
     if(cached){
      console.log("redis hit");
      return res.json(JSON.parse(cached));
     }

    const suggestion = await Job.find({
      title: new RegExp(q,"i")
    })
    .select("title")
    .limit(10)
    
    //redis clear
    await redisClient.setEx(
    cacheKey,
    300,
    JSON.stringify(suggestion.map(j => j.title))
  );

    res.json(suggestion.map (j=>j.title));
  }catch(err){
     res.status(500).json({error: err.message});
  }
});

router.get("/:id", async (req,res)=>{
  const job = await Job.findById(req.params.id);
  res.json(job);
});

module.exports = router;