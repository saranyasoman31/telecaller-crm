// SAVE TOKEN
export const setToken = (token) => {
  localStorage.setItem("token", token);
};

// GET TOKEN
export const getToken = () => {
  return localStorage.getItem("token");
};

// REMOVE TOKEN
export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

// SAVE USER
export const setUser = (user) => {
  localStorage.setItem(
    "user",
    JSON.stringify(user)
  );
};

// GET USER
export const getUser = () => {

  const user = localStorage.getItem("user");

  return user
    ? JSON.parse(user)
    : null;

};