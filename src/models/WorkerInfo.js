import mongoose from "mongoose";
const workerInfoSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    documents : {
        aadharCard : { type: String, default: "" },
        panCard : { type: String, default: "" },
        resume : { type: String, default: "" }
    },
    skills: { type: [String], default: [],
    },
    experience: { type: Number, default: 0
    },
    availability: { type: Boolean, default: true},
    ratings: { type: [Number], default: [] },
    totalJobsCompleted: { type: Number, default: 0 },
    location: {
        latitude: { type: Number, default: 0 },
        longitude: { type: Number, default: 0 }
    },
    workerProfileSteps: { type:String, enum: ["notStarted", "inProgress", "completed"], default: "notStarted" },    
    TypeOfWork: { type: [String], default: [] },
    WorkImage: { type: [String], default: [] },
    
},{timestamps:true}
)

const workerInfo = mongoose.model("WorkerInfo", workerInfoSchema)
export default workerInfo