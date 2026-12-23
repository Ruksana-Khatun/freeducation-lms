
import {Router} from 'express';
import { getAllCourses, getLecturesCourseById, uploadCourseDescriptionImage, createCourse,updateCourse,removeCourse,addLectureToCourseBYid, deleteLectureFromCourse, updateLectureTitle, updateLectureResource} from '../controllers/course.controller.js';
import { isLoggedIn,authorizedRoles } from '../middlewares/auth.middlewares.js';
import upload, { descriptionImageUpload } from "../middlewares/multer.middleware.js";
const router = Router();
router.post(
    '/description-image',
    isLoggedIn,
    authorizedRoles("admin"),
    descriptionImageUpload.single("image"),
    uploadCourseDescriptionImage
);
router.route('/')
.get(getAllCourses)
.post(
    upload.single("thumbnail"),
    isLoggedIn,
    authorizedRoles("admin"),
    createCourse
)
.delete(
    isLoggedIn,
    authorizedRoles("admin"),
    deleteLectureFromCourse
)


router.route('/:id')
.get(isLoggedIn,getLecturesCourseById)
.put(
    isLoggedIn,
   authorizedRoles("admin"),
    upload.single("thumbnail"),
    updateCourse
)
.delete(isLoggedIn,
    authorizedRoles("admin"), 
    removeCourse
).post(
    isLoggedIn,
    authorizedRoles("admin"),
    upload.single("lecture"),
    addLectureToCourseBYid
)

router.patch(
    '/:id/lectures/:lectureId',
    isLoggedIn,
    authorizedRoles("admin"),
    updateLectureTitle
)

router.patch(
    '/:id/lectures/:lectureId/resources/:resourceId',
    isLoggedIn,
    authorizedRoles("admin"),
    updateLectureResource
)


export default router
