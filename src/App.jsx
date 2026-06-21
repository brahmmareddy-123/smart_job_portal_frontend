import { useEffect, useState } from "react";
import axios from "axios";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from "recharts";

function App() {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const API_URL = "http://127.0.0.1:8000";

  const [token, setToken] = useState(
    localStorage.getItem("token")
  );

  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const isAdmin =
    localStorage.getItem("is_admin") === "true";
  const loggedInUser =
    localStorage.getItem("username");
  const [allApplications, setAllApplications] = useState([]);
  const [stats, setStats] = useState({});
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] =
    useState("");
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [logo, setLogo] = useState(null);
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [editingJobId, setEditingJobId] = useState(null);
  const [profile, setProfile] = useState({});
  const [category, setCategory] = useState("");
  const [jobAnalytics, setJobAnalytics] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [allInterviews, setAllInterviews] = useState([]);

  const chartData = [
    {
      name: "Accepted",
      value: stats.accepted || 0,
    },
    {
      name: "Rejected",
      value: stats.rejected || 0,
    },
    {
      name: "Pending",
      value: stats.pending || 0,
    },
  ];
  // ================= LOGIN =================

  const login = async () => {

    try {

      const formData = new URLSearchParams();

      formData.append("username", email);
      formData.append("password", password);

      const response = await fetch(
        `${API_URL}/auth/login`,
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/x-www-form-urlencoded",
          },

          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert("Login Failed");
        return;
      }

      localStorage.setItem(
        "token",
        data.access_token
      );

      localStorage.setItem(
        "is_admin",
        data.is_admin
      );

      localStorage.setItem(
        "username",
        data.username
      );

      setToken(data.access_token);

      alert("Login Successful ✅");

    } catch (error) {

      console.log(error);

      alert("Login Error");
    }
  };

  // ================= REGISTER =================

  const register = async () => {

    try {

      const response = await fetch(
        `${API_URL}/auth/register`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            username: username,
            email: email,
            password: password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.detail || "Registration Failed");
        return;
      }

      alert("Registration Successful ✅");

      setIsRegister(false);

    } catch (error) {

      console.log(error);

      alert("Registration Error");
    }
  };

  // ================= LOGOUT =================

  const logout = () => {

    localStorage.removeItem("token");

    setToken(null);

    setApplications([]);
  };

  // ================= FETCH JOBS =================

  const fetchJobs = async () => {

    const jobResponse = await fetch(
      `${API_URL}/jobs/`
    );

    const jobData = await jobResponse.json();

    setJobs(Array.isArray(jobData) ? jobData : []);
  };

  // ================= FETCH APPLICATIONS =================

  const fetchApplications = async () => {

    try {

      const token = localStorage.getItem("token");

      if (!token) return;

      const appResponse = await fetch(
        `${API_URL}/applications/my-applications`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const appData = await appResponse.json();

      setApplications(
        Array.isArray(appData) ? appData : []
      );

    } catch (error) {

      console.log(error);

    }
  };

  // ================= FETCH ALL APPLICATIONS =================

  const fetchAllApplications = async () => {

    try {

      const response = await fetch(
        `${API_URL}/applications/all`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      setAllApplications(
        Array.isArray(data) ? data : []
      );

    } catch (error) {

      console.log(error);

    }
  };

  // ================= UPDATE APPLICATION STATUS =================

  const updateStatus = async (
    applicationId,
    status
  ) => {

    try {

      const response = await fetch(
        `${API_URL}/applications/status/${applicationId}?status=${status}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      alert(data.message);

      fetchAllApplications();
      fetchApplications();

    } catch (error) {

      console.log(error);

      alert("Failed to update");

    }
  };

  // ================= APPLY JOB =================

  const applyJob = async (jobId) => {

    if (!token) {
      alert("Please login first");
      return;
    }

    const fileInput =
      document.createElement("input");

    fileInput.type = "file";

    fileInput.onchange = async () => {

      const file = fileInput.files[0];

      const formData = new FormData();

      formData.append("resume", file);

      try {

        const response = await fetch(
          `${API_URL}/applications/apply/${jobId}`,
          {
            method: "POST",

            headers: {
              Authorization: `Bearer ${token}`,
            },

            body: formData,
          }
        );

        const data = await response.json();

        alert(data.message || data.detail);

        fetchApplications();

      } catch (error) {

        console.log(error);

        alert("Application Failed");
      }
    };

    fileInput.click();
  };

  // ================= EDIT JOB =================
  const editJob = (job) => {

    setEditingJobId(job.id);

    setTitle(job.title);

    setCompany(job.company);

    setLocation(job.location);

    setDescription(job.description);

    setCategory(job.category);
  };
  // ================= DELETE JOB =================
  const deleteJob = async (jobId) => {

    try {

      const response = await fetch(
        `${API_URL}/jobs/${jobId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      alert(data.message);

      fetchJobs();

    } catch (error) {

      console.log(error);

      alert("Delete failed");
    }
  };

  //================== UPDATE JOB =================
  const updateJob = async () => {

    try {

      const formData = new FormData();

      formData.append("title", title);
      formData.append("company", company);
      formData.append("location", location);
      formData.append("description", description);
      formData.append("category", category);

      if (logo) {
        formData.append("logo", logo);
      }

      const response = await fetch(
        `${API_URL}/jobs/${editingJobId}`,
        {
          method: "PUT",

          headers: {
            Authorization: `Bearer ${token}`,
          },

          body: formData,
        }
      );

      const data = await response.json();

      alert(data.message);

      fetchJobs();

      setEditingJobId(null);

      setTitle("");
      setCompany("");
      setLocation("");
      setDescription("");
      setCategory("");
      setLogo(null);

    } catch (error) {

      console.log(error);

      alert("Update failed");
    }
  };
  const fetchStats = async () => {
    try {
      const response = await fetch(
        `${API_URL}/jobs/stats`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      setStats(data);

    } catch (error) {
      console.log(error);
    }
  };
  // ================= FETCH JOB ANALYTICS =================
  const fetchJobAnalytics = async () => {

    try {

      const response = await fetch(
        `${API_URL}/jobs/job-analytics`
      );

      const data = await response.json();

      setJobAnalytics(data);

    } catch (error) {

      console.log(error);

    }
  };
  // ================= FETCH PROFILE =================

  const fetchProfile = async () => {

    try {

      const response = await fetch(
        `${API_URL}/auth/profile`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      setProfile(data);

    } catch (error) {

      console.log(error);

    }
  };

  // ================= USE EFFECT =================
  const addJob = async () => {

    try {

      const formData = new FormData();

      formData.append("title", title);
      formData.append("company", company);
      formData.append("location", location);
      formData.append("description", description);
      formData.append("category", category);
      formData.append("logo", logo);

      const response = await fetch(
        `${API_URL}/jobs/create`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      alert(data.message || "Job Added");

      fetchJobs();

      setTitle("");
      setCompany("");
      setLocation("");
      setDescription("");
      setCategory("");
      setLogo(null);

    } catch (error) {

      console.log(error);

      alert("Failed to add job");
    }
  };
  useEffect(() => {

  fetchJobs();
  fetchStats();
  fetchJobAnalytics();

  if (token) {

    fetchProfile();
    fetchApplications();

    if (isAdmin) {
      fetchAllApplications();
      fetchAllInterviews();
    } else {
      fetchInterviews();
    }

  }

}, [token, isAdmin]);
  // ================= FETCH INTERVIEWS =================
  const fetchInterviews = async () => {
  try {

    const response = await axios.get(
      `${API_URL}/interviews/my-interviews`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    setInterviews(response.data);

  } catch (error) {
    console.log(error);
  }
};
  // ================= FETCH ALL INTERVIEWS (ADMIN) =================//
  const fetchAllInterviews = async () => {
  try {

    const response = await axios.get(
      `${API_URL}/interviews/all`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    setAllInterviews(response.data);

  } catch (error) {
    console.log(error);
  }
};
  // ================= LOGIN PAGE =================

  if (!token) {

    return (

      <div className="min-h-screen bg-gray-100 flex items-center justify-center">

        <div className="bg-white p-10 rounded-2xl shadow-lg w-[400px]">

          <h1 className="text-3xl font-bold text-center mb-8">

            {isRegister
              ? "Create Account 🚀"
              : "Smart Job Portal 🔐"}

          </h1>

          {isRegister && (

            <input
              type="text"
              placeholder="Enter Username"
              value={username}
              onChange={(e) =>
                setUsername(e.target.value)
              }
              className="w-full border p-3 rounded-lg mb-4"
            />
          )}

          <input
            type="email"
            placeholder="Enter Email"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
            className="w-full border p-3 rounded-lg mb-4"
          />

          <input
            type="password"
            placeholder="Enter Password"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
            className="w-full border p-3 rounded-lg mb-6"
          />

          <button
            onClick={
              isRegister
                ? register
                : login
            }
            className="w-full bg-black text-white p-3 rounded-lg hover:bg-gray-800"
          >

            {isRegister
              ? "Register"
              : "Login"}

          </button>

          <button
            onClick={() =>
              setIsRegister(!isRegister)
            }
            className="mt-4 text-blue-600 w-full"
          >

            {isRegister
              ? "Already have account? Login"
              : "Create New Account"}

          </button>

        </div>

      </div>
    );
  }

  //========Interview Scheduling Functionality========//
  const scheduleInterview = async (applicationId) => {

    const interview_date = prompt(
      "Interview Date (YYYY-MM-DD)"
    );

    const interview_time = prompt(
      "Interview Time"
    );

    const meeting_link = prompt(
      "Meeting Link"
    );

    try {

      await axios.post(
        `${API_URL}/interviews/schedule`,
        {
          application_id: applicationId,
          interview_date,
          interview_time,
          meeting_link
        },
        {
          headers: {
            Authorization:
              `Bearer ${token}`
          }
        }
      );

      alert("Interview Scheduled");

    } catch (err) {

      alert("Failed");

    }
  };

  // ================= DASHBOARD =================

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 text-white px-6 py-6">
      <div className="flex justify-between items-center mb-8">

        <div>
          <h1 className="text-5xl font-extrabold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
            Smart Job Portal 🚀
          </h1>

          <p className="text-slate-300 mt-2 text-lg">
            Welcome back, {loggedInUser}
          </p>

          <p className="text-cyan-400 text-sm font-semibold">
            {isAdmin ? "Administrator Panel" : "Job Seeker Dashboard"}
          </p>
        </div>
        <button
          onClick={logout}
          className="bg-gradient-to-r from-red-600 to-rose-500 hover:bg-red-700 text-white px-5 py-2 rounded-lg transition duration-300 shadow-md">
          Logout
        </button>

      </div>

      <div className="bg-slate-900 border border-slate-700 p-6 rounded-3xl shadow-xl mb-8">

        <div className="flex items-center gap-5">

          <div className="w-20 h-20 rounded-full bg-blue-500 text-white flex items-center justify-center text-3xl font-bold">

            {profile.username
              ? profile.username[0].toUpperCase()
              : "U"}

          </div>



          <div>

            <h2 className="text-3xl font-bold text-white">
              {profile.username}
            </h2>

            <p className="text-slate-300">
              {profile.email}
            </p>

            <p className="text-slate-300 mt-2">
              Applications Submitted:
              <b> {profile.total_applications || 0}</b>
            </p>

            <span
              className={
                profile.is_admin
                  ? "bg-red-100 text-red-600 px-3 py-1 rounded-full text-sm"
                  : "bg-green-100 text-green-600 px-3 py-1 rounded-full text-sm"
              }
            >
              {profile.is_admin ? "Admin" : "User"}
            </span>

          </div>

        </div>

      </div>

      {/* Dashboard Stats */}
      {console.log("CURRENT STATS FULL:", JSON.stringify(stats, null, 2))};
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">

        <div className="bg-white p-6 rounded-2xl shadow-md text-center">
          <h2 className="text-4xl font-bold text-blue-600">
            {stats.total_jobs}
          </h2>

          <p className="text-gray-600 mt-2 font-medium">
            Total Jobs
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-md text-center">
          <h2 className="text-4xl font-bold text-purple-600">
            {stats.total_applications || 0}
          </h2>

          <p className="text-gray-600 mt-2 font-medium">
            Applications
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-md text-center">
          <h2 className="text-4xl font-bold text-green-600">
            {stats.accepted || 0}
          </h2>

          <p className="text-gray-600 mt-2 font-medium">
            Accepted
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-md text-center">
          <h2 className="text-4xl font-bold text-red-600">
            {stats.rejected || 0}
          </h2>

          <p className="text-gray-600 mt-2 font-medium">
            Rejected
          </p>
        </div>

      </div>

      {isAdmin && (
        <div className="bg-slate-900 border border-slate-700 p-6 rounded-2xl shadow-xl mb-8">
          <h2 className="text-3xl font-bold text-white mb-4">
            Add New Job
          </h2>

          <input
            type="text"
            placeholder="Job Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="border p-3 rounded-lg w-full mb-4"
          />

          <input
            type="text"
            placeholder="Company"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="border p-3 rounded-lg w-full mb-4"
          />

          <input
            type="text"
            placeholder="Location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="border p-3 rounded-lg w-full mb-4"
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="border p-3 rounded-lg w-full mb-4 bg-black text-white"
          >
            <option value="">Select Category</option>

            <option value="AI/ML">AI/ML</option>

            <option value="Data Science">
              Data Science
            </option>

            <option value="Web Development">
              Web Development
            </option>

            <option value="Cyber Security">
              Cyber Security
            </option>

            <option value="Cloud Computing">
              Cloud Computing
            </option>

            <option value="Software Development">
              Software Development
            </option>

          </select>

          <input
            type="file"
            accept="image/*"
            onChange={(e) => setLogo(e.target.files[0])}
            className="border p-3 rounded-lg w-full mb-4"
          />

          <textarea
            placeholder="Job Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="border p-3 rounded-lg w-full mb-4"
          />

          <button
            onClick={
              editingJobId
                ? updateJob
                : addJob
            }
            className="bg-gradient-to-r from-green-600 to-emerald-500 text-white px-5 py-2 rounded-lg"
          >
            {editingJobId
              ? "Update Job"
              : "Add Job"}
          </button>

        </div>
      )}

      {isAdmin && (
        <>
          <div className="bg-slate-900 border border-slate-700 p-6 rounded-2xl shadow-xl mb-8">
            <h2 className="text-3xl font-bold text-white mb-4">
              Application Analytics
            </h2>

            <div className="flex justify-center">

              <PieChart width={500} height={300}>

                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={100}
                  label
                >
                  <Cell fill="#22c55e" />
                  <Cell fill="#ef4444" />
                  <Cell fill="#eab308" />
                </Pie>

                <Tooltip />
                <Legend />

              </PieChart>

            </div>

          </div>
          <div className="bg-slate-900 border border-slate-700 p-6 rounded-2xl shadow-xl mb-8">

            <h2 className="text-3xl font-bold text-white mb-4">
              Applications Per Job
            </h2>

            <div className="flex justify-center">

              <BarChart
                width={700}
                height={350}
                data={jobAnalytics}
              >

                <CartesianGrid strokeDasharray="3 3" />

                <XAxis dataKey="job" />

                <YAxis />

                <Tooltip />

                <Legend />

                <Bar
                  dataKey="applications"
                  fill="#3b82f6"
                />

              </BarChart>

            </div>

          </div>

        </>
      )}

      <div className="mb-6">
        <label className="block text-gray-700 font-semibold mb-2">
          Filter by Category
        </label>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="border p-3 rounded-lg w-full mb-4 bg-black text-white"
        >
          <option value="">All Categories</option>

          <option value="AI/ML">AI/ML</option>

          <option value="Data Science">
            Data Science
          </option>

          <option value="Web Development">
            Web Development
          </option>

          <option value="Cyber Security">
            Cyber Security
          </option>

          <option value="Cloud Computing">
            Cloud Computing
          </option>

          <option value="Software Development">
            Software Development
          </option>

        </select>
        <h2 className="text-2xl font-bold mb-4">
          Available Jobs
        </h2>
        <input
          type="text"
          placeholder="Search jobs..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-gray-300 p-3 rounded-xl w-full mb-6 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {jobs
            .filter((job) =>
              job.title
                .toLowerCase()
                .includes(search.toLowerCase())
            )
            .filter(
              (job) =>
                categoryFilter === "" ||
                job.category === categoryFilter
            )
            .map((job) => (

              <div
                key={job.id}
                className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
              >
                <div className="flex items-center gap-4 mb-4">

                  {job.logo && (
                    <img
                      src={`http://127.0.0.1:8000/uploads/${job.logo}`}
                      alt={job.company}
                      className="w-20 h-20 object-contain rounded-xl border p-2 bg-white"
                    />
                  )}

                  <div>
                    <h3 className="text-2xl font-bold text-gray-800">
                      {job.title}
                    </h3>

                    <p className="text-gray-500 font-medium">
                      {job.company}
                    </p>
                  </div>

                </div>

                <div className="mb-3">

                  <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm">

                    📍 {job.location}

                  </span>

                </div>

                <div className="flex gap-2 mb-4 flex-wrap">

                  <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">
                    🏷️ {job.category}
                  </span>



                </div>
                <p className="mb-4 text-gray-600">
                  {job.description}
                </p>

                <div className="flex flex-wrap gap-3 mt-4">

                  <button
                    onClick={() => applyJob(job.id)}
                    className="bg-gradient-to-r from-blue-600 to-cyan-500 hover:bg-blue-700 text-white px-5 py-2 rounded-lg transition-all duration-300"
                  >
                    Apply
                  </button>

                  {isAdmin && (
                    <>
                      <button
                        onClick={() => editJob(job)}
                        className="bg-yellow-500 hover:bg-yellow-600 text-white px-5 py-2 rounded-lg transition-all duration-300"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => deleteJob(job.id)}
                        className="bg-red-500 hover:bg-gradient-to-r from-red-600 to-pink-500 text-white px-5 py-2 rounded-lg transition-all duration-300"
                      >
                        Delete
                      </button>
                    </>
                  )}

                </div>
              </div>
            ))}

        </div>
        {!isAdmin && (
          <>
            <h2 className="text-2xl font-bold mt-10 mb-4">
              My Applications
            </h2>

            {applications.length === 0 ? (
              <p>No applications yet.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {applications.map((app) => (
                  <div
                    key={app.application_id}
                    className="bg-slate-800 border border-slate-600 p-6 rounded-2xl shadow-xl hover:shadow-2xl transition duration-300 border-l-4 border-green-500"
                  >
                    <h3 className="text-2xl font-bold text-blue-400 mb-2">
                      {app.job_title}
                    </h3>

                    {app.recommended && (
                      <div className="mb-3">
                        <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full font-semibold">
                          ⭐ Recommended Candidate
                        </span>
                      </div>
                    )}

                    <p className="mb-2 text-white">
                      🏢 <b>Company:</b> {app.company}
                    </p>

                    <div className="mb-4">
                      <p className="font-semibold text-white mb-2">
                        ATS Match Score
                      </p>

                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className="bg-green-500 h-3 rounded-full"
                          style={{
                            width: `${app.ats_score}%`,
                          }}
                        ></div>
                      </div>

                      <p className="mt-2 font-bold text-green-600">
                        {app.ats_score}/100
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-3">
                      {app.skills_found?.split(",").map((skill, index) => (
                        <span
                          key={index}
                          className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>

                    <p className="mb-3">
                      <b>Status:</b>{" "}
                      <span
                        className={
                          app.status === "Accepted"
                            ? "text-green-600 font-bold"
                            : app.status === "Rejected"
                              ? "text-red-600 font-bold"
                              : "text-yellow-600 font-bold"
                        }
                      >
                        {app.status}
                      </span>
                    </p>

                    <a
                      href={`http://127.0.0.1:8000/applications/download-resume/${app.resume}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-block mt-3 bg-gradient-to-r from-blue-600 to-cyan-500 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition duration-300"
                    >
                      Download Resume
                    </a>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
        {!isAdmin && (
  <>
    {console.log("INTERVIEWS STATE:", interviews)}

    <h2 className="text-3xl font-bold mt-10 mb-6">
      🎤 Scheduled Interviews
    </h2>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

      <div className="grid md:grid-cols-2 gap-6">
        {interviews.map((interview) => (

          <div
            key={interview.id}
            className="bg-white border border-gray-200 rounded-2xl shadow-md p-6 hover:shadow-xl transition"
          >

            <h3 className="text-xl font-bold text-blue-700 mb-3">
              {interview.job_title}
            </h3>

            <p className="text-gray-600 mb-2">
              🏢 <b>Company:</b> {interview.company}
            </p>

            <p className="text-gray-600 mb-2">
              📅 <b>Date:</b> {interview.interview_date}
            </p>

            <p className="text-gray-600 mb-2">
              ⏰ <b>Time:</b> {interview.interview_time}
            </p>

            <p className="mb-4">
              📌{" "}
              <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold">
                {interview.status}
              </span>
            </p>

            <a
              href={interview.meeting_link}
              target="_blank"
              rel="noreferrer"
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
            >
              Join Meeting
            </a>

          </div>

        ))}
      </div>

    </div>
  </>
)}
        <div className="bg-slate-900 border border-slate-700 p-5 rounded-2xl mb-6">
          <h3 className="text-xl font-bold text-cyan-400">
            Total Interviews
          </h3>

          <p className="text-4xl font-bold mt-2">
            {interviews.length}
          </p>
        </div>
        {isAdmin && (
          <>
            <div className="bg-slate-900 border border-slate-700 p-6 rounded-3xl mb-6">
              <h2 className="text-3xl font-bold text-white">
                📋 Recruiter Dashboard
              </h2>

              <p className="text-slate-300 mt-2">
                Manage applications and update candidate status.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {allApplications.map((app) => (

                <div
                  key={app.application_id}
                  className="bg-white p-6 rounded-2xl shadow-md"
                >

                
                  <h3 className="text-xl font-bold text-black mb-2">
                    {app.job_title}
                  </h3>
                  {app.recommended && (
                    <div className="mb-3">
                      <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full font-semibold">
                        ⭐ Recommended Candidate
                      </span>
                    </div>
                  )}

                  <p className="mb-2 text-gray-700">
                    👤 <b>Applicant:</b> {app.applicant}
                  </p>

                  <p className="mb-2 text-gray-700">
                    📧 <b>Email:</b> {app.email}
                  </p>
                  {app.ats_score >= 80 && (
                    <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm">
                      ⭐ Top Candidate
                    </span>
                  )}

                  <div className="mt-3 mb-3">

                    <div className="flex justify-between mb-1">
                      <span className="font-semibold text-black">
                        ATS Score
                      </span>

                      <span className="font-bold text-blue-600">
                        {app.ats_score}/100
                      </span>
                    </div>

                    <div className="w-full bg-gray-200 rounded-full h-3">

                      <div
                        className={`h-3 rounded-full ${app.ats_score >= 80
                          ? "bg-green-500"
                          : app.ats_score >= 60
                            ? "bg-yellow-500"
                            : "bg-red-500"
                          }`}
                        style={{
                          width: `${app.ats_score}%`
                        }}
                      ></div>

                    </div>

                  </div>
                  <div className="mb-4">

                    <p className="font-semibold text-black mb-2">
                      Skills Matched
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {app.skills_found &&
                        app.skills_found.split(",").map((skill, index) => (
                          <span
                            key={index}
                            className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-medium"
                          >
                            {skill}
                          </span>
                        ))}
                    </div>
                    </div>



                  <div className="mt-3">
                    <p className="bg-red-50 border border-red-200 text-red-700 px-3 py-1 rounded-full text-sm">
                      Missing Skills:
                    </p>

                    <div className="flex flex-wrap gap-2 mt-2">
                      {app.missing_skills &&
                        app.missing_skills.split(",").map((skill, index) => (
                          <span
                            key={index}
                            className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm"
                          >
                            {skill}
                          </span>
                        ))}
                    </div>
                  </div>
                  <div className="mt-3">
                    <p className="font-semibold text-yellow-600 mb-2">
                      Suggestions:
                    </p>

                    <ul className="list-disc ml-5 text-gray-700">
                      {app.suggestions &&
                        app.suggestions.split("|").map((item, index) => (
                          <li key={index}>{item}</li>
                        ))}
                    </ul>
                  </div>
                  <div className="mt-4">

                    <span
                      className={
                        app.status === "Accepted"
                          ? "bg-green-100 text-green-700 px-4 py-2 rounded-full font-semibold"
                          : app.status === "Rejected"
                            ? "bg-red-100 text-red-700 px-4 py-2 rounded-full font-semibold"
                            : "bg-yellow-100 text-yellow-700 px-4 py-2 rounded-full font-semibold"
                      }
                    >
                      {app.status}
                    </span>

                  </div>

                  <div className="mt-4 flex gap-2">

                    <button
                      onClick={() =>
                        updateStatus(
                          app.application_id,
                          "Accepted"
                        )
                      }
                      className="bg-gradient-to-r from-green-600 to-emerald-500 hover:bg-green-700 text-white px-4 py-2 rounded-lg"
                    >
                      Accept
                    </button>

                    <button
                      onClick={() =>
                        updateStatus(
                          app.application_id,
                          "Rejected"
                        )
                      }
                      className="bg-gradient-to-r from-red-600 to-rose-500 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
                    >
                      Reject
                    </button>

                    <button
                      onClick={() =>
                        scheduleInterview(app.application_id)
                      }
                      className="bg-gradient-to-r from-blue-600 to-cyan-500 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
                    >
                      Schedule Interview
                    </button>

                  </div>
                </div>

              ))}

            </div>
          </>
        )}

      </div>

   {console.log("INTERVIEWS STATE:", interviews)}
{isAdmin && (
  <div className="mt-16">

    <div className="flex items-center justify-between mb-8">
      <h2 className="text-4xl font-bold text-white">
        📅 Scheduled Interviews
      </h2>

      <div className="bg-blue-600 text-white px-5 py-2 rounded-full font-semibold shadow-lg">
        Total: {allInterviews.length}
      </div>
    </div>

    {allInterviews.length === 0 ? (

      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-8 text-center">
        <h3 className="text-xl font-semibold text-slate-300">
          No Interviews Scheduled Yet
        </h3>
      </div>

    ) : (

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

        {allInterviews.map((interview) => (

          <div
  key={interview.id}
  className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-3xl p-6 shadow-xl hover:shadow-2xl hover:-translate-y-1 transition duration-300"
>

  <div className="flex justify-between items-center mb-4">

    <h3 className="text-xl font-bold text-cyan-400">
      {interview.job_title}
    </h3>

    <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-sm font-semibold">
      {interview.status}
    </span>

  </div>

  <div className="space-y-3 text-slate-300">

    <p>
      👤 <span className="font-semibold text-white">Candidate:</span>{" "}
      {interview.candidate}
    </p>

    <p>
      📧 <span className="font-semibold text-white">Email:</span>{" "}
      {interview.email}
    </p>

    <p>
      🏢 <span className="font-semibold text-white">Company:</span>{" "}
      {interview.company}
    </p>

    <p>
      📅 <span className="font-semibold text-white">Date:</span>{" "}
      {interview.interview_date}
    </p>

    <p>
      ⏰ <span className="font-semibold text-white">Time:</span>{" "}
      {interview.interview_time}
    </p>

  </div>

  <div className="mt-6">

    <a
      href={interview.meeting_link}
      target="_blank"
      rel="noreferrer"
      className="w-full block text-center bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white py-3 rounded-xl font-semibold transition duration-300"
    >
      🎥 Open Meeting
    </a>

  </div>

</div>

        ))}

      </div>

    )}

  </div>
)}

</div>

  );
}

export default App;