import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import CourseCard from "../../Components/CourseCard";
import Layout from "../../Layout/Layout";
import { getAllCourses } from "../../Redux/courseSlice";
import { useSearchParams } from "react-router-dom";

const Courses = () => {
  const dispatch = useDispatch();
  const { coursesData } = useSelector((state) => state.course);
  const [searchParams] = useSearchParams();
  const selectedCategory = searchParams.get("category")?.trim().toLowerCase();

  useEffect(() => {
    (async () => {
      await dispatch(getAllCourses());
    })();
  }, [dispatch]);

  const filteredCourses = selectedCategory
    ? coursesData.filter(
        (course) => course.category?.trim().toLowerCase() === selectedCategory
      )
    : coursesData;

  return (
    <Layout>
      {/* courses container for displaying the cards */}
      <div className="min-h-[90vh] pt-20 px-4 sm:px-8 lg:px-16 flex flex-col gap-10 text-white">
        <h1 className="text-center text-2xl sm:text-3xl font-semibold">
          Explore the All courses {" "}
          <span className="font-bold text-yellow-500"></span>
        </h1>

        {/* wrapper for courses card */}
        <div className="mb-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 justify-items-center">
          {filteredCourses?.map((element) => {
            return <CourseCard key={element._id} data={element} />;
          })}
        </div>
        {selectedCategory && filteredCourses.length === 0 && (
          <p className="mb-10 text-center text-gray-300">
            No courses found in this category.
          </p>
        )}
      </div>
    </Layout>
  );
};

export default Courses;
