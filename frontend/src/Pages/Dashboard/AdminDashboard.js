import React, { useEffect } from "react";
import Layout from "../../Layout/Layout";
import AdminLearningProgress from "./AdminLearningProgress";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
} from "chart.js";
import { Pie, Bar } from "react-chartjs-2";
import { FaUsers } from "react-icons/fa";
import { GiMoneyStack } from "react-icons/gi";
import { FcSalesPerformance } from "react-icons/fc";
import { BsCollectionPlayFill, BsTrash } from "react-icons/bs";
import { MdOutlineModeEdit } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { deleteCourse, getAllCourses } from "../../Redux/courseSlice";
import { getStatsData } from "../../Redux/statSlice";
import { getPaymentRecord } from "../../Redux/razorpaySlice";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
);

const AdminDashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { allUsersCount, subscribedUsersCount } = useSelector(
    (state) => state.stat
  );
  const { allPayments, finalMonths, monthlySalesRecord } = useSelector(
    (state) => state.razorpay
  );
  const paymentRecords = Array.isArray(allPayments) ? allPayments : [];
  const totalRevenue = paymentRecords.reduce((total, record) => total + (Number(record.amount) || 0), 0) / 100;

  const userData = {
    labels: ["Registered User", "Enrolled User"],
    datasets: [
      {
        label: "User Details",
        data: [allUsersCount, subscribedUsersCount],
        backgroundColor: ["#3b82f6", "#22c55e"],
        borderColor: ["#60a5fa", "#4ade80"],
        borderWidth: 1,
      },
    ],
  };

  const salesData = {
    labels: [
      "January",
      "Febraury",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ],
    color: "#cbd5e1",
    datasets: [
      {
        label: "Sales / Month",
        data: monthlySalesRecord,
        backgroundColor: ["rgba(59, 130, 246, 0.75)"],
        borderColor: ["#60a5fa"],
        borderWidth: 2,
      },
    ],
  };

  // getting the courses data from redux toolkit store
  const myCourses = useSelector((state) => state.course.coursesData);

  // function to handle the course delete
  const handleCourseDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete the course?")) {
      const res = await dispatch(deleteCourse(id));

      // fetching the new updated data for the course
      if (res.payload.success) {
        await dispatch(getAllCourses());
      }
    }
  };

  useEffect(() => {
    (async () => {
      await dispatch(getAllCourses());
      await dispatch(getStatsData());
      await dispatch(getPaymentRecord());
    })();
  }, []);

  return (
    <Layout>
      <div className="min-h-screen bg-[#080b12] pt-8 pb-12 flex flex-col flex-wrap gap-10 text-white px-4 sm:px-8 lg:px-16">
        <h1 className="text-center text-2xl sm:text-3xl font-semibold text-blue-400">
          Admin Dashboard
        </h1>

        {/* creating the records card and chart for sales and user details */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 m-auto w-full max-w-6xl">
          {/* displaying the users chart and data */}
          <div className="flex flex-col items-center gap-10 rounded-xl border border-slate-800 bg-[#0d1119] p-5 shadow-lg shadow-black/20">
            {/* for displaying the pie chart */}
            <div className="w-full max-w-xs sm:max-w-sm md:max-w-md h-80">
              <Pie data={userData} />
            </div>

            {/* card for user data */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 w-full">
              {/* card for registered users */}
                <div className="flex items-center justify-between py-5 px-5 gap-5 rounded-md border border-slate-800 bg-[#111720] shadow-md">
                <div className="flex flex-col items-center">
                  <p className="font-semibold">Registered Users</p>
                  <h3 className="text-4xl font-bold">{allUsersCount}</h3>
                </div>
                <FaUsers className="text-blue-400 text-5xl" />
              </div>

              {/* card for enrolled users */}
                <div className="flex items-center justify-between py-5 px-5 gap-5 rounded-md border border-slate-800 bg-[#111720] shadow-md">
                <div className="flex flex-col items-center">
                  <p className="font-semibold">Subscribed Users</p>
                  <h3 className="text-4xl font-bold">{subscribedUsersCount}</h3>
                </div>
                <FaUsers className="text-green-500 text-5xl" />
              </div>
            </div>
          </div>

          {/* displaying the sales chart and data */}
          <div className="flex flex-col items-center gap-10 rounded-xl border border-slate-800 bg-[#0d1119] p-5 shadow-lg shadow-black/20">
            {/* for displaying the bar chart */}
            <div className="h-80 relative w-full">
              <Bar className="absolute bottom-0 h-80 w-full" data={salesData} />
            </div>

            {/* card for user data */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 w-full">
              {/* card for registered users */}
                <div className="flex items-center justify-between py-5 px-5 gap-5 rounded-md border border-slate-800 bg-[#111720] shadow-md">
                <div className="flex flex-col items-center">
                  <p className="font-semibold">Subscriptions Count</p>
                  <h3 className="text-4xl font-bold">{allPayments?.count}</h3>
                </div>
                <FcSalesPerformance className="text-yellow-500 text-5xl" />
              </div>

              {/* card for enrolled users */}
                <div className="flex items-center justify-between py-5 px-5 gap-5 rounded-md border border-slate-800 bg-[#111720] shadow-md">
                <div className="flex flex-col items-center">
                  <p className="font-semibold">Total Revenue</p>
                  <h3 className="text-4xl font-bold">
                    ₹{totalRevenue.toLocaleString("en-IN")}
                  </h3>
                </div>
                <GiMoneyStack className="text-green-500 text-5xl" />
              </div>
            </div>
          </div>
        </div>

        <AdminLearningProgress />
        {/* CRUD courses section */}
        <div className="mx-[10%] w-[80%] self-center flex flex-col items-center justify-center gap-10 mb-10">
          <div className="flex w-full items-center justify-between">
            <h1 className="text-center text-3xl font-semibold">
              Courses Overview
            </h1>

            {/* add course card */}
            <button
              onClick={() => {
                navigate("/course/create", {
                  state: {
                    initialCourseData: {
                      newCourse: true,
                      title: "",
                      category: "",
                      price: "",
                      createdBy: "",
                      description: "",
                      thumbnail: undefined,
                      previewImage: "",
                    },
                  },
                });
              }}
              className="w-fit cursor-pointer rounded-md bg-gradient-to-r from-blue-500 to-blue-700 px-4 py-2 font-semibold text-lg transition hover:brightness-110"
            >
              Create New Course
            </button>
          </div>

          <div className="w-full overflow-x-auto rounded-xl border border-slate-800 bg-[#0d1119]">
            <table className="w-full min-w-[900px] admin-table">
              <thead className="bg-[#111720]">
                <tr>
                  <th className="text-white border-b border-gray-700 p-3 text-left">S No.</th>
                  <th className="text-white border-b border-gray-700 p-3 text-left">Course Title</th>
                  <th className="text-white border-b border-gray-700 p-3 text-left">Course Category</th>
                  <th className="text-white border-b border-gray-700 p-3 text-left">Instructor</th>
                  <th className="text-white border-b border-gray-700 p-3 text-left">Total Lectures</th>
                  <th className="text-white border-b border-gray-700 p-3 text-left">Course Description</th>
                  <th className="text-white border-b border-gray-700 p-3 text-left">Actions</th>
                </tr>
              </thead>

        <tbody className="bg-black">
  {myCourses?.map((element, index) => {
    return (
      <tr key={element?._id} className="border-b border-slate-800 hover:bg-[#111720] bg-[#0d1119]">
        <td className="text-white p-3 bg-[#0d1119]">{index + 1}</td>
        <td className="text-white p-3 bg-[#0d1119]">
          <textarea
            readOnly
            className="w-40 h-auto bg-transparent resize-none text-white border-none outline-none"
            value={element?.title}
          ></textarea>
        </td>
        <td className="text-white p-3 bg-[#0d1119]">{element?.category}</td>
        <td className="text-white p-3 bg-[#0d1119]">{element?.createdBy}</td>
        <td className="text-white p-3 bg-[#0d1119]">{element?.numberOfLectures}</td>
        <td className="max-w-28 overflow-hidden text-ellipsis whitespace-nowrap text-white p-3 bg-[#0d1119]">
          <textarea
            readOnly
            className="w-80 h-auto bg-transparent resize-none text-white border-none outline-none"
            value={element?.description}
          ></textarea>
        </td>

        <td className="flex items-center gap-4 p-3 bg-[#0d1119]">
          <button
            onClick={() =>
              navigate("/course/create", {
                state: {
                  initialCourseData: {
                    newCourse: false,
                    ...element,
                  },
                },
              })
            }
            className="bg-blue-600 hover:bg-blue-500 transition text-xl py-2 px-4 rounded-md font-bold"
          >
            <MdOutlineModeEdit />
          </button>

          <button
            onClick={() => handleCourseDelete(element._id)}
            className="bg-red-500 hover:bg-red-600 transition-all ease-in-out duration-30 text-xl py-2 px-4 rounded-md font-bold"
          >
            <BsTrash />
          </button>

          <button
            onClick={() =>
              navigate("/course/displaylectures", {
                state: { ...element },
              })
            }
            className="bg-green-500 hover:bg-green-600 transition-all ease-in-out duration-30 text-xl py-2 px-4 rounded-md font-bold"
          >
            <BsCollectionPlayFill />
          </button>
        </td>
      </tr>
    );
  })}
</tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}


export default AdminDashboard;
