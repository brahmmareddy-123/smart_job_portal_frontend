import { useEffect, useState } from "react";

function App() {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [isRegister, setIsRegister] = useState(false);

  const [token, setToken] = useState(
    localStorage.getItem("token")
  );

  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [allApplications, setAllApplications] = useState([]);
  const [stats, setStats] = useState({});
  const [search, setSearch] = useState("");
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");

  // ================= LOGIN =================

  const login = async () => {

    try {

      const formData = new URLSearchParams();

      formData.append("username", email);
      formData.append("password", password);

      const response = await fetch(
        "http://127.0.0.1:8000/auth/login",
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
        "http://127.0.0.1:8000/auth/register",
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
    "http://127.0.0.1:8000/jobs/"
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
      "http://127.0.0.1:8000/applications/my-applications",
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
      "http://127.0.0.1:8000/applications/all",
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
      `http://127.0.0.1:8000/applications/status/${applicationId}?status=${status}`,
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
          `http://127.0.0.1:8000/applications/apply/${jobId}`,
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
const editJob = async (job) => {

  const newTitle = prompt(
    "Enter new title",
    job.title
  );

  if (!newTitle) return;

  try {

    const response = await fetch(
      `http://127.0.0.1:8000/jobs/${job.id}`,
      {
        method: "PUT",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },

        body: JSON.stringify({
          title: newTitle,
          company: job.company,
          location: job.location,
          description: job.description,
        }),
      }
    );

    const data = await response.json();

    alert(data.message);

    fetchJobs();

  } catch (error) {

    console.log(error);

    alert("Update failed");
  }
};
// ================= DELETE JOB =================
  const deleteJob = async (jobId) => {

  try {

    const response = await fetch(
      `http://127.0.0.1:8000/jobs/${jobId}`,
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
// ================= FETCH STATS =================
const fetchStats = async () => {

  try {

    const response = await fetch(
      "http://127.0.0.1:8000/jobs/stats"
    );

    const data = await response.json();

    setStats(data);

  } catch (error) {

    console.log(error);
  }
};
  // ================= USE EFFECT =================
  const addJob = async () => {

  try {

    const response = await fetch(
      "http://127.0.0.1:8000/jobs/create",
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },

        body: JSON.stringify({
          title,
          company,
          location,
          description,
        }),
      }
    );

    const data = await response.json();

    alert(data.message || "Job Added");

    fetchJobs();

    setTitle("");
    setCompany("");
    setLocation("");
    setDescription("");

  } catch (error) {

    console.log(error);

    alert("Failed to add job");
  }
};
 useEffect(() => {

  fetchJobs();

  fetchStats();

  if (token) {
    fetchApplications();
    fetchAllApplications();
  }

}, [token]);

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

  // ================= DASHBOARD =================

  return (

    <div className="min-h-screen bg-gray-100 p-8">

      <div className="flex justify-between items-center mb-8">

        <h1 className="text-4xl font-bold">
          Smart Job Portal 🚀
        </h1>

        <button
          onClick={logout}
          className="bg-red-500 text-white px-5 py-2 rounded-lg"
        >
          Logout
        </button>
    <div className="grid grid-cols-3 gap-6 mb-8">

  <div className="bg-white p-6 rounded-2xl shadow-md text-center">
    <h2 className="text-3xl font-bold">
      {stats.total_jobs || 0}
    </h2>
    <p>Total Jobs</p>
  </div>

  <div className="bg-white p-6 rounded-2xl shadow-md text-center">
    <h2 className="text-3xl font-bold">
      {stats.total_applications || 0}
    </h2>
    <p>Total Applications</p>
  </div>

  <div className="bg-white p-6 rounded-2xl shadow-md text-center">
    <h2 className="text-3xl font-bold">
      {stats.total_users || 0}
    </h2>
    <p>Total Users</p>
  </div>

</div>

      </div>
      <div className="bg-white p-6 rounded-2xl shadow-md mb-8">

  <h2 className="text-2xl font-bold mb-4">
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

<textarea
  placeholder="Job Description"
  value={description}
  onChange={(e) => setDescription(e.target.value)}
  className="border p-3 rounded-lg w-full mb-4"
/>

  <button
  onClick={addJob}
  className="bg-green-600 text-white px-5 py-2 rounded-lg"
>
  Add Job
</button>

</div>

      <h2 className="text-2xl font-bold mb-4">
        Available Jobs
      </h2>
      <input
        type="text"
        placeholder="Search jobs..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="border p-3 rounded-lg w-full mb-6"
/>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {jobs
  .filter((job) =>
    job.title
      .toLowerCase()
      .includes(search.toLowerCase())
  )
  .map((job) => (

          <div
            key={job.id}
            className="bg-white p-6 rounded-2xl shadow-md"
          >

            <h3 className="text-2xl font-bold mb-2">
              {job.title}
            </h3>

            <p className="mb-2">
              <b>Company:</b> {job.company}
            </p>

            <p className="mb-2">
              <b>Location:</b> {job.location}
            </p>

            <p className="mb-4">
              <b>Description:</b> {job.description}
            </p>

            <button
              onClick={() => applyJob(job.id)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg"
            >
              Apply
            </button>
            <button
  onClick={() => deleteJob(job.id)}
  className="bg-red-500 text-white px-4 py-2 rounded-lg ml-3"
>
  Delete
</button>
<button
  onClick={() => editJob(job)}
  className="bg-yellow-500 text-white px-4 py-2 rounded-lg ml-3"
>
  Edit
</button>


          </div>
        ))}

      </div>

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
              className="bg-white p-6 rounded-2xl shadow-md border-l-4 border-green-500"
            >

              <h3 className="text-2xl font-bold mb-2">
                {app.job_title}
              </h3>

              <p className="mb-2">
                <b>Company:</b> {app.company}
              </p>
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
                  className="text-blue-600 underline"
>
  Download Resume
</a>
            </div>
          ))}

        </div>

      )}

      <h2 className="text-2xl font-bold mt-10 mb-4">
        Admin Applications
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {allApplications.map((app) => (

          <div
            key={app.application_id}
            className="bg-white p-6 rounded-2xl shadow-md"
          >

            <h3 className="text-xl font-bold mb-2">
              {app.job_title}
            </h3>

            <p>
              <b>Applicant:</b> {app.applicant}
            </p>

            <p>
              <b>Email:</b> {app.email}
            </p>

            <p>
              <b>Status:</b> {app.status}
            </p>
            <div className="mt-4">

  <button
    onClick={() =>
      updateStatus(
        app.application_id,
        "Accepted"
      )
    }
    className="bg-green-600 text-white px-4 py-2 rounded-lg mr-2"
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
    className="bg-red-600 text-white px-4 py-2 rounded-lg"
  >
    Reject
  </button>

</div>

          </div>

        ))}

      </div>

    </div>
  );
}
export default App;