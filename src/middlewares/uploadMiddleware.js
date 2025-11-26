// import multer from "multer";
// import { CloudinaryStorage } from "multer-storage-cloudinary";
// import cloudinary from "../config/cloudinary.js";

// const storage = new CloudinaryStorage({
//   cloudinary,
//   params: async (req, file) => {
//   try {
//     return {
//       folder: "posts",
//       resource_type: file.mimetype.startsWith("video") ? "video" : "image",
//       allowed_formats: ["jpg", "jpeg", "png", "webp", "mp4", "mov"],
//     };
//   } catch (err) {
//     console.log("Cloudinary Error ---->", err);
//   }
// },

// });

// export const uploadPostMedia = multer({ storage });
