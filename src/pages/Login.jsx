const login = async () => {
  try {
    const response = await fetch(
      "http://127.0.0.1:8000/auth/login",
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/x-www-form-urlencoded",
        },
        body:
          `username=${encodeURIComponent(email)}` +
          `&password=${encodeURIComponent(password)}`
      }
    );

    const data = await response.json();

    console.log(data);

    if (response.ok) {
      localStorage.setItem(
        "token",
        data.access_token
      );

      setMessage("Login Successful ✅");
    } else {
      setMessage("Login Failed ❌");
    }

  } catch (error) {
    console.log(error);
    setMessage("Server Error ❌");
  }
};