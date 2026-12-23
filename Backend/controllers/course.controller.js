import cloudinary from "../config/cloudinary.config.js";
import fs from "fs";
import Course from "../models/course.model.js";
import ErrorApp from "../utils/error.utils.js";
import path from "path";
import mongoose from "mongoose";


const getAllCourses= async (req, res,next) => {
    try{
           const courses = await Course.find({}).select("-lectures");
            res.status(200).json({
             success: true,
             message: "All courses fetched successfully",
             courses,
    });

    }catch(e){
        return next(new ErrorApp(e.message, 500));

    }
}
const getLecturesCourseById = async (req, res, next) => {
  try {
    const id = req.params.id;
    const course = await Course.findById(id);
    if (!course) {
      return next(new ErrorApp("Course not found", 404));
    }
    res.status(200).json({
      success: true,
      message: "All lectures fetched successfully",
      course,
    });
  } catch (e) {
    return next(new ErrorApp(e.message, 500));
  }
};

const uploadCourseDescriptionImage = async (req, res, next) => {
  if (!req.file) {
    return next(new ErrorApp("Please choose a JPG, PNG, WebP, or AVIF image", 400));
  }

  const filePath = path.join(req.file.destination, req.file.filename);
  try {
    const image = await cloudinary.uploader.upload(filePath, {
      folder: "course-descriptions",
      resource_type: "image",
    });
    return res.status(201).json({
      success: true,
      image: { public_id: image.public_id, secure_url: image.secure_url },
    });
  } catch (error) {
    return next(new ErrorApp(error.message || "Description image upload failed", 500));
  } finally {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }
};

const createCourse = async (req, res,next) => {
  const { title, description,createdBy, category, thumbnail } = req.body;
  const featured = req.body.featured === true || req.body.featured === "true";
  const price = Number(req.body.price);

  if (!title || !description || !category || !createdBy || !req.file || !Number.isFinite(price) || price < 0) {
    return res.status(400).json({
      success: false,
      message: "Please provide all required fields",
    });
  }
  try {
    const course = await Course.create({
      title,
      description,
      category,
      createdBy,
      price,
      featured,
      thumbnail:{
        public_id: "DummyId",
        secure_url: "DummyUrl",
      },
    });

    if (!course) {
      return res.status(400).json({
        success: false,
        message: "Course could not be created",
      });
    }

  if (req.file) {
      try {


        const filePath = path.join(req.file.destination, req.file.filename);
        const normalizedPath = filePath.replace(/\\/g, '/');



        const result = await cloudinary.uploader.upload(normalizedPath, {
          folder: "courses",
        });

        if (result) {
          course.thumbnail.public_id = result.public_id;
          course.thumbnail.secure_url = result.secure_url;

          fs.unlinkSync(normalizedPath);

        }
      } catch (uploadError) {
        console.error("Cloudinary Upload Error:", uploadError);
        return next(new ErrorApp(uploadError.message, 500));
      }
    }
  await course.save();
    res.status(200).json({
      success: true,
      message: "Course created successfully",
      course,
    });
  } catch (error) {
    return next(new ErrorApp(error.message, 500));
  }

}

const updateCourse = async (req, res,next) => {
  const { title, description, category, createdBy, price } = req.body;
  const id = req.params.id;
  try {
    const updates = {};
    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (category !== undefined) updates.category = category;
    if (createdBy !== undefined) updates.createdBy = createdBy;
    if (price !== undefined) updates.price = Number(price);
    if (req.body.featured !== undefined) updates.featured = req.body.featured === true || req.body.featured === "true";
    if (req.file) {
      const filePath = path.join(req.file.destination, req.file.filename);
      try {
        const image = await cloudinary.uploader.upload(filePath, { folder: "courses" });
        updates.thumbnail = { public_id: image.public_id, secure_url: image.secure_url };
      } finally {
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      }
    }
    const course = await Course.findByIdAndUpdate(
      id,
      {
        $set: updates,
      },
      {
        new:true,
        runValidators: true,
      }
    );
    if (!course) {
     return next(new ErrorApp("Course with given id does not", 404));
    }
    res.status(200).json({
      success: true,
      message: "Course updated successfully",
      course,
    });
    } catch (error) {
      return next(new ErrorApp(error.message, 500));
    }
}
const removeCourse = async (req, res,next) => {
  const id = req.params.id;
  try {
    const course = await Course.findById(id);
    if (!course) {
      return next(new ErrorApp("Course with given id does not exist", 404));
    }
    await course.deleteOne();
    res.status(200).json({
      success: true,
      message: "Course deleted successfully",
      course,
    });
  } catch (error) {
    return next(new ErrorApp(error.message, 500));
  }
}
const parseTelegramLink = (link) => {
  if (!link || typeof link !== "string") return null;
  const trimmedLink = link.trim();

  const privateMatch = trimmedLink.match(/t\.me\/c\/(\d+)(?:\/\d+)?\/(\d+)/i);
  if (privateMatch) {
    return {
      channelId: `-100${privateMatch[1]}`,
      messageId: Number(privateMatch[2]),
    };
  }

  const publicMatch = trimmedLink.match(/t\.me\/([a-zA-Z0-9_]+)(?:\/\d+)?\/(\d+)/i);
  if (publicMatch) {
    return {
      channelId: publicMatch[1],
      messageId: Number(publicMatch[2]),
    };
  }

  return null;
};

const addLectureToCourseBYid = async (req, res, next) => {
  try {
    const { title, telegramLink, telegramChannelId, telegramMessageId, resourceTitle, resourceUrl } = req.body;
    const id = req.params.id;
    if (!title?.trim()) {
      return next(new ErrorApp("Lecture title is required", 400));
    }
    const course = await Course.findById(id);
    if (!course) {
      return next(new ErrorApp("Course with given id does not exist", 404));
    }

    const lectureData = {
      title,
      fileType: "video",
      file: {},
      resources: [],
    };

    if (resourceTitle?.trim() || resourceUrl?.trim()) {
      let isValidResourceUrl = false;
      try {
        const parsedResourceUrl = new URL(resourceUrl);
        isValidResourceUrl = ["http:", "https:"].includes(parsedResourceUrl.protocol);
      } catch {}
      if (!resourceTitle?.trim() || !isValidResourceUrl) {
        return next(new ErrorApp("Provide both a resource title and a valid web link", 400));
      }
      lectureData.resources.push({ title: resourceTitle.trim(), url: resourceUrl.trim() });
    }

    const parsedTg = parseTelegramLink(telegramLink) || (
      telegramChannelId && telegramMessageId
        ? { channelId: String(telegramChannelId).trim(), messageId: Number(telegramMessageId) }
        : null
    );

    if (parsedTg && parsedTg.channelId && !Number.isNaN(parsedTg.messageId)) {
      lectureData.fileType = "telegram";
      lectureData.telegram = {
        channelId: parsedTg.channelId,
        messageId: parsedTg.messageId,
      };
      lectureData.file = {
        public_id: `tg_${parsedTg.channelId}_${parsedTg.messageId}`,
        secure_url: `/api/v1/telegram/stream/${encodeURIComponent(parsedTg.channelId)}/${parsedTg.messageId}`,
      };
    } else if (req.file) {
      try {
        const filePath = path.join(req.file.destination, req.file.filename);
        const normalizedPath = filePath.replace(/\\/g, "/");
        const ext = path.extname(req.file.originalname).toLowerCase();
        const isPdf = ext === ".pdf";
        lectureData.fileType = isPdf ? "pdf" : "video";

        const result = await cloudinary.uploader.upload(normalizedPath, {
          folder: "lectures",
          resource_type: isPdf ? "raw" : "video",
        });

        if (result) {
          lectureData.file.public_id = result.public_id;
          lectureData.file.secure_url = result.secure_url;
        }
        if (fs.existsSync(normalizedPath)) {
          fs.unlinkSync(normalizedPath);
        }
      } catch (uploadError) {
        console.error("Cloudinary Upload Error:", uploadError);
        return next(new ErrorApp(uploadError.message, 500));
      }
    } else {
      return next(new ErrorApp("Please upload a video/PDF file or provide a Telegram link", 400));
    }

    course.lectures.push(lectureData);
    course.numberOfLectures = course.lectures.length;
    await course.save();
    res.status(200).json({
      success: true,
      message: "Lecture added successfully",
      course,
    });
  } catch (e) {
    return next(new ErrorApp(e.message, 500));
  }
};

const deleteLectureFromCourse = async (req, res, next) => {
  try {
    const { courseId, lectureId } = req.query;
    if (!courseId || !lectureId) {
      return next(new ErrorApp("courseId and lectureId are required", 400));
    }
    const course = await Course.findById(courseId);
    if (!course) {
      return next(new ErrorApp("Course with given id does not exist", 404));
    }
    const lectureIndex = course.lectures.findIndex(
      (lec) => lec._id.toString() === lectureId.toString()
    );
    if (lectureIndex === -1) {
      return next(new ErrorApp("Lecture does not exist", 404));
    }

    const lecture = course.lectures[lectureIndex];
    if (lecture.fileType !== "telegram" && lecture.file?.public_id) {
      try {
        await cloudinary.uploader.destroy(lecture.file.public_id, {
          resource_type: lecture.fileType === "pdf" ? "raw" : "video",
        });
      } catch (cloudErr) {
        console.warn("Cloudinary delete warning:", cloudErr.message);
      }
    }

    course.lectures.splice(lectureIndex, 1);
    course.numberOfLectures = course.lectures.length;
    await course.save();

    res.status(200).json({
      success: true,
      message: "Lecture deleted successfully",
      course,
    });
  } catch (e) {
    return next(new ErrorApp(e.message, 500));
  }
};

const updateLectureTitle = async (req, res, next) => {
  try {
    const { id: courseId, lectureId } = req.params;
    const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
    if (!mongoose.isValidObjectId(courseId) || !mongoose.isValidObjectId(lectureId)) {
      return next(new ErrorApp("Invalid course or lesson id", 400));
    }
    if (!title || title.length > 200) {
      return next(new ErrorApp("Lesson title must be between 1 and 200 characters", 400));
    }

    const course = await Course.findById(courseId);
    if (!course) return next(new ErrorApp("Course not found", 404));
    const lecture = course.lectures.id(lectureId);
    if (!lecture) return next(new ErrorApp("Lesson not found", 404));

    lecture.title = title;
    await course.save();
    return res.status(200).json({
      success: true,
      message: "Lesson title updated successfully",
      course,
    });
  } catch (error) {
    return next(new ErrorApp(error.message || "Could not update lesson title", 500));
  }
};

const updateLectureResource = async (req, res, next) => {
  try {
    const { id: courseId, lectureId, resourceId } = req.params;
    const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
    const url = typeof req.body.url === "string" ? req.body.url.trim() : "";
    if (![courseId, lectureId, resourceId].every(mongoose.isValidObjectId)) {
      return next(new ErrorApp("Invalid course, lesson, or resource id", 400));
    }
    let parsedUrl;
    try { parsedUrl = new URL(url); } catch {}
    if (!title || title.length > 200 || !parsedUrl || !["http:", "https:"].includes(parsedUrl.protocol)) {
      return next(new ErrorApp("Provide a resource title (up to 200 characters) and a valid HTTP or HTTPS link", 400));
    }

    const course = await Course.findById(courseId);
    if (!course) return next(new ErrorApp("Course not found", 404));
    const lecture = course.lectures.id(lectureId);
    if (!lecture) return next(new ErrorApp("Lesson not found", 404));
    const resource = lecture.resources.id(resourceId);
    if (!resource) return next(new ErrorApp("Resource not found", 404));

    resource.title = title;
    resource.url = url;
    await course.save();
    return res.status(200).json({ success: true, message: "Resource updated successfully", course });
  } catch (error) {
    return next(new ErrorApp(error.message || "Could not update resource", 500));
  }
};

export{
    getAllCourses,
    getLecturesCourseById,
    uploadCourseDescriptionImage,
    createCourse,
    updateCourse,
    removeCourse,
    addLectureToCourseBYid,
    deleteLectureFromCourse,
    updateLectureTitle,
    updateLectureResource,
}
