import React, { useEffect } from "react";
import { useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import Layout from "../../Layout/Layout";

const CourseDescription = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const userData = useSelector((state) => state.auth.data);
  const enrolledCourseIds = userData?.enrolledCourses || [];
  const isEnrolled = enrolledCourseIds.some(
    (id) => String(id) === String(state?._id)
  );
  const canStartLearning = state?.isFree || isEnrolled;

  useEffect(() => {
    // scroll to the top on page render
    window.scrollTo(0, 0);
  }, []);

  return (
    <Layout>
      {/* wrapper for course description */}
      <div className="min-h-[90vh] pt-20 px-4 sm:px-8 lg:px-16 flex flex-col items-center justify-center text-white">
        {/* displaying the course details */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 py-10 relative w-full max-w-5xl">
          {/* creating the left side of description box */}
          <div className="space-y-5">
            <img
              className="w-full h-64 object-cover rounded-md"
              src={state?.thumbnail?.secure_url}
              alt="thumbnail"
            />

            {/* course details */}
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xl">
                <p className="font-semibold">
                  <span className="text-yellow-500 font-bold">
                    Total Lectures :{" "}
                  </span>
                  {state.numberOfLectures}
                </p>
                <p className="font-semibold">
                  <span className="text-yellow-500 font-bold">
                    Instructor :{" "}
                  </span>
                  {state.createdBy}
                </p>
              </div>

              {/* adding the subscribe button */}
              {canStartLearning ? (
                <button
                  onClick={() =>
                    navigate("/course/displaylectures", {
                      state: { ...state },
                    })
                  }
                  className="bg-green-600 text-xl rounded-md font-bold px-5 py-3 w-full hover:bg-green-500 transition-all ease-in-out duration-300"
                >
                  Start Learning
                </button>
              ) : (
                <button
                  onClick={() =>
                    navigate("/checkout", { state: { course: state } })
                  }
                  className="bg-yellow-600 text-xl rounded-md font-bold px-5 py-3 w-full hover:bg-yellow-500 transition-all ease-in-out duration-300"
                >
                  Buy Now
                </button>
              )}
            </div>
          </div>

          {/* creating the right section of description box */}
          <div className="space-y-2 text-base sm:text-lg lg:text-xl">
            <h1 className="text-2xl sm:text-3xl font-bold text-yellow-500 text-center mb-4">
              {state.title}
            </h1>
            <p className="text-yellow-500 font-bold">Course Description :</p>
            <p>{state.description}</p>
           <p className="text-2xl font-bold mt-4">
  {/* {!state.isFree && (
    <span className="text-yellow-500">₹ {state.price} only</span>
  )} */}
  {state.isFree && (
    <span className="text-yellow-500">Included in ₹4000 subscription</span>
  )}
</p>

          </div>
        </div>
      </div>
    </Layout>
  );
};

export default CourseDescription;
