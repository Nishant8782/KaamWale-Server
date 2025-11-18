import WorkerInfo from "../models/WorkerInfo.js";
import User from "../models/userModel.js";

// Add or Update Worker Info
export const addAsWorker = async (req, res) => {
  try {
    const userId = req.user.id; // Token se user id aayegi
    const {
      documents,
      skills,
      experience,
      availability,
      location,
      TypeOfWork,
      WorkImage,
      workerProfileSteps,
    } = req.body;

    // Check if worker info already exists
    let worker = await WorkerInfo.findOne({ userId });

    if (worker) {
      // Update existing worker info
      if (documents) {
        worker.documents.aadharCard = documents.aadharCard || worker.documents.aadharCard;
        worker.documents.panCard = documents.panCard || worker.documents.panCard;
        worker.documents.resume = documents.resume || worker.documents.resume;
      }
      if (skills) worker.skills = skills;
      if (experience !== undefined) worker.experience = experience;
      if (availability !== undefined) worker.availability = availability;
      if (location) {
        worker.location.latitude = location.latitude || worker.location.latitude;
        worker.location.longitude = location.longitude || worker.location.longitude;
      }
      if (TypeOfWork) worker.TypeOfWork = TypeOfWork;
      if (WorkImage) worker.WorkImage = WorkImage;
      if (workerProfileSteps) worker.workerProfileSteps = workerProfileSteps;

      await worker.save();
      return res.status(200).json({ message: "Worker info updated successfully", worker });
    }

    // Create new worker info
    const newWorker = await WorkerInfo.create({
      userId,
      documents,
      skills,
      experience,
      availability,
      location,
      TypeOfWork,
      WorkImage,
      workerProfileSteps,
    });

    // Optional: Update user type → "worker"
    await User.findByIdAndUpdate(userId, { type: "worker" });

    res.status(201).json({
      message: "Worker info added successfully",
      worker: newWorker,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


export const getWorkerInfo = async (req, res) => {
  try {
    const userId = req.user.id;

    const worker = await WorkerInfo.findOne({ userId })
  .populate("userId", "-password -OTP -OTPExpires");


    if (!worker) {
      return res.status(404).json({ message: "Worker info not found" });
    }

    res.status(200).json({
      message: "Worker info fetched successfully",
      worker,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
